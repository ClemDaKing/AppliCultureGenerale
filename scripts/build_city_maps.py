"""Construit les cartes muettes des villes à partir de Natural Earth (domaine public).

Entrées (à télécharger depuis github.com/nvkelso/natural-earth-vector, dossier geojson/) :
  ne_10m_admin_1_states_provinces.geojson   unités administratives (départements, provinces…)
  ne_50m_admin_1_states_provinces.geojson   États américains (même projection que us-states.json)
Les villes (lat, lon) sont lues dans src/data/themes/villes-<pays>.json.

Usage : python -I scripts/build_city_maps.py <dossier des geojson>
Sortie : src/data/geo/villes-<pays>.json : {w, h, paths: {région: d}, points: {ville: [x, y]}} ;
         pour les États-Unis, seulement {points} : le fond reste us-states.json.

Les régions sont reconstituées sans bibliothèque : les arêtes communes à deux unités d'une
même région s'annulent, les arêtes restantes sont rechaînées en contours.
"""
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # python -I n'ajoute pas le dossier du script
from build_us_map import albers, area, layout, path_d, rings_of, simplify  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
WIDTH = 1000.0
MARGIN = 10.0
RIGHT_GAP = 60.0  # bande libre à droite, sous les boutons de zoom
TOLERANCE = 0.6
MIN_RING_AREA = 4.0


def by_iso(fs):
    return lambda f: fs[f['properties']['iso_3166_2']]


def by_region(fs):
    return lambda f: fs.get(f['properties']['region'])


UK = {
    'Greater London': 'Grand Londres', 'North West': 'Nord-Ouest de l\'Angleterre', 'North East': 'Nord-Est de l\'Angleterre',
    'Yorkshire and the Humber': 'Yorkshire-et-Humber', 'East Midlands': 'Midlands de l\'Est', 'West Midlands': 'Midlands de l\'Ouest',
    'East': 'Est de l\'Angleterre', 'South East': 'Sud-Est de l\'Angleterre', 'South West': 'Sud-Ouest de l\'Angleterre',
    'Northern Ireland': 'Irlande du Nord',
}


def uk_region(f):
    p = f['properties']
    return {'Scotland': 'Écosse', 'Wales': 'Pays de Galles'}.get(p['geonunit']) or UK[p['region']]


COUNTRIES = {
    'fr': {
        'a3': 'FRA', 'proj': (2.5, 46.5, 44, 49),
        'region': by_region({
            'Auvergne-Rhône-Alpes': 'Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté': 'Bourgogne-Franche-Comté',
            'Bretagne': 'Bretagne', 'Centre-Val de Loire': 'Centre-Val de Loire', 'Corse': 'Corse', 'Grand Est': 'Grand Est',
            'Hauts-de-France': 'Hauts-de-France', 'Île-de-France': 'Île-de-France', 'Normandie': 'Normandie',
            'Nouvelle-Aquitaine': 'Nouvelle-Aquitaine', 'Occitanie': 'Occitanie', 'Pays de la Loire': 'Pays de la Loire',
            "Provence-Alpes-Côte-d'Azur": "Provence-Alpes-Côte d'Azur",
        }),
    },
    'es': {
        'a3': 'ESP', 'proj': (-3.5, 40, 37, 43), 'inset': ('Îles Canaries', (-15.7, 28.3, 27.5, 29.5)),
        'region': by_region({
            'Andalucía': 'Andalousie', 'Aragón': 'Aragon', 'Asturias': 'Asturies', 'Cantabria': 'Cantabrie',
            'Castilla y León': 'Castille-et-León', 'Castilla-La Mancha': 'Castille-La Manche', 'Cataluña': 'Catalogne',
            'Madrid': 'Communauté de Madrid', 'Valenciana': 'Communauté valencienne', 'Extremadura': 'Estrémadure',
            'Galicia': 'Galice', 'Islas Baleares': 'Îles Baléares', 'Canary Is.': 'Îles Canaries', 'La Rioja': 'La Rioja',
            'Foral de Navarra': 'Navarre', 'País Vasco': 'Pays basque', 'Murcia': 'Région de Murcie',
        }),
    },
    'de': {
        'a3': 'DEU', 'proj': (10.4, 51.2, 48.5, 53.5),
        'region': by_iso({
            'DE-BW': 'Bade-Wurtemberg', 'DE-NI': 'Basse-Saxe', 'DE-BY': 'Bavière', 'DE-BE': 'Berlin', 'DE-BB': 'Brandebourg',
            'DE-HB': 'Brême', 'DE-HH': 'Hambourg', 'DE-HE': 'Hesse', 'DE-MV': 'Mecklembourg-Poméranie-Occidentale',
            'DE-NW': 'Rhénanie-du-Nord-Westphalie', 'DE-RP': 'Rhénanie-Palatinat', 'DE-SL': 'Sarre', 'DE-SN': 'Saxe',
            'DE-ST': 'Saxe-Anhalt', 'DE-SH': 'Schleswig-Holstein', 'DE-TH': 'Thuringe',
        }),
    },
    'it': {
        'a3': 'ITA', 'proj': (12.5, 42, 38.5, 45.5), 'min_lat': 36.3,  # sans Lampedusa, qui étirerait la carte
        'region': by_region({
            'Abruzzo': 'Abruzzes', 'Basilicata': 'Basilicate', 'Calabria': 'Calabre', 'Campania': 'Campanie',
            'Emilia-Romagna': 'Émilie-Romagne', 'Friuli-Venezia Giulia': 'Frioul-Vénétie Julienne', 'Lazio': 'Latium',
            'Liguria': 'Ligurie', 'Lombardia': 'Lombardie', 'Marche': 'Marches', 'Molise': 'Molise', 'Umbria': 'Ombrie',
            'Piemonte': 'Piémont', 'Apulia': 'Pouilles', 'Sardegna': 'Sardaigne', 'Sicily': 'Sicile', 'Toscana': 'Toscane',
            'Trentino-Alto Adige': 'Trentin-Haut-Adige', "Valle d'Aosta": "Vallée d'Aoste", 'Veneto': 'Vénétie',
        }),
    },
    'uk': {'a3': 'GBR', 'proj': (-3, 54.5, 51, 58), 'region': uk_region},
}


def key(pt):
    return (round(pt[0], 7), round(pt[1], 7))


def dissolve(rings_list):
    """Contours d'une région : les arêtes présentes deux fois (frontière interne) disparaissent."""
    count = defaultdict(int)
    for ring in rings_list:
        pts = [key(p) for p in ring]
        if pts[0] != pts[-1]:
            pts.append(pts[0])
        for a, b in zip(pts, pts[1:]):
            if a != b:
                count[frozenset((a, b))] += 1
    edges = [tuple(e) for e, n in count.items() if n % 2 == 1 and len(e) == 2]
    nbr = defaultdict(list)
    for a, b in edges:
        nbr[a].append(b)
        nbr[b].append(a)
    used = set()
    out = []
    for a, b in edges:
        if frozenset((a, b)) in used:
            continue
        used.add(frozenset((a, b)))
        ring, start, cur = [a, b], a, b
        while cur != start:
            nxt = next((n for n in nbr[cur] if frozenset((cur, n)) not in used), None)
            if nxt is None:
                break
            used.add(frozenset((cur, nxt)))
            ring.append(nxt)
            cur = nxt
        out.append(ring)
    return out


def bbox(rings):
    xs = [x for r in rings for x, _ in r]
    ys = [y for r in rings for _, y in r]
    return min(xs), min(ys), max(xs), max(ys)


def write(name, data):
    dest = ROOT / 'src' / 'data' / 'geo' / f'villes-{name}.json'
    dest.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(dest.name, data.get('w', ''), data.get('h', ''), f'{dest.stat().st_size // 1024} Ko')


def build(src_feats, name, cfg):
    villes = json.loads((ROOT / 'src' / 'data' / 'themes' / f'villes-{name}.json').read_text(encoding='utf-8'))
    feats = [f for f in src_feats if f['properties'].get('adm0_a3') == cfg['a3']]
    units = defaultdict(list)
    for f in feats:
        region = cfg['region'](f)
        if region is None:  # outre-mer, Ceuta, Melilla
            continue
        rings = rings_of(f['geometry'])
        if 'min_lat' in cfg:
            rings = [r for r in rings if min(y for _, y in r) >= cfg['min_lat']]
        units[region].extend(rings)
    assert set(units) == set(villes['regions']), set(units) ^ set(villes['regions'])

    main = albers(*cfg['proj'])
    inset_region, inset_proj = cfg.get('inset', (None, None))
    proj_of = lambda region: albers(*inset_proj) if region == inset_region else main  # noqa: E731
    regions = {r: [[proj_of(r)(x, y) for x, y in ring] for ring in dissolve(rings)] for r, rings in units.items()}

    x0, y0, x1, y1 = bbox([p for r, rings in regions.items() if r != inset_region for p in rings])
    k = (WIDTH - 2 * MARGIN - RIGHT_GAP) / (x1 - x0)
    height = (y1 - y0) * k + 2 * MARGIN
    frames = {None: (MARGIN, MARGIN, x0, y0)}
    if inset_region:  # médaillon sous le pays, à gauche, à la même échelle
        ix0, iy0, _, iy1 = bbox(regions[inset_region])
        frames[inset_region] = (MARGIN, height + 10, ix0, iy0)
        height += (iy1 - iy0) * k + 10 + MARGIN

    def place(region, x, y):
        ox, oy, bx0, by0 = frames[region if region == inset_region else None]
        return ox + (x - bx0) * k, oy + (y - by0) * k

    paths = {}
    for r in sorted(regions):
        rings = [simplify([place(r, x, y) for x, y in ring], TOLERANCE) for ring in regions[r]]
        rings = [ring for ring in rings if len(ring) >= 3 and area(ring) >= MIN_RING_AREA]
        paths[r] = path_d(rings, closed=True)
    points = {}
    for v in villes['villes']:
        x, y = place(v['region'], *proj_of(v['region'])(v['lon'], v['lat']))
        points[v['id']] = [round(x, 1), round(y, 1)]
    write(name, {'w': int(WIDTH), 'h': math.ceil(height), 'paths': paths, 'points': points})


def build_us(src):
    _, _, to_map, _ = layout(src)
    codes = {s['nom']: s['code'] for s in json.loads((ROOT / 'src' / 'data' / 'themes' / 'etats.json').read_text(encoding='utf-8'))}
    codes['District de Columbia'] = 'DC'
    villes = json.loads((ROOT / 'src' / 'data' / 'themes' / 'villes-us.json').read_text(encoding='utf-8'))
    points = {}
    for v in villes['villes']:
        x, y = to_map(codes[v['region']], v['lon'], v['lat'])
        points[v['id']] = [round(x, 1), round(y, 1)]
    write('us', {'points': points})


def main():
    src = Path(sys.argv[1])
    feats = json.loads((src / 'ne_10m_admin_1_states_provinces.geojson').read_text(encoding='utf-8'))['features']
    for name, cfg in COUNTRIES.items():
        build(feats, name, cfg)
    build_us(src)


if __name__ == '__main__':
    main()

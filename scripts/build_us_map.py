"""Construit les tracés de la carte des États-Unis à partir de Natural Earth (domaine public).

Entrées (à télécharger depuis github.com/nvkelso/natural-earth-vector, dossier geojson/) :
  ne_50m_admin_1_states_provinces.geojson   limites des États
  ne_50m_rivers_lake_centerlines.geojson    cours d'eau (option --rivers)

Usage : python -I scripts/build_us_map.py <dossier des geojson> [--rivers]
Sortie : src/data/geo/us-states.json ({w, h, paths}) et, avec --rivers, src/data/geo/us-rivers.json.

Projection : conique équivalente d'Albers, comme les cartes américaines usuelles,
avec l'Alaska et Hawaï en médaillons en bas à gauche. Tracés simplifiés (Douglas-Peucker).
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIDTH = 1000.0
MARGIN = 10.0
RIGHT_GAP = 110.0  # bande libre à droite, sous les boutons de zoom (sinon ils cachent la Nouvelle-Angleterre)
TOLERANCE = 0.6  # unités de la carte : en dessous, un point n'est pas visible
MIN_RING_AREA = 4.0  # îlots plus petits que 2 x 2 unités : ignorés

# Cours d'eau retenus (nom Natural Earth → clé de src/data/themes/fleuves-us.json).
# Les tronçons « Lake Centerline » (traversée des lacs de barrage) sont gardés pour la continuité.
RIVERS: dict[str, str] = {
    'Mississippi': 'mississippi', 'Missouri': 'missouri', 'Ohio': 'ohio', 'Arkansas': 'arkansas',
    'Tennessee': 'tennessee', 'Wabash': 'wabash', 'Rio Grande': 'rio-grande', 'Brazos': 'brazos',
    'Colorado': 'colorado', 'Gila': 'gila', 'Columbia': 'columbia', 'Snake': 'snake',
    'Willamette': 'willamette', 'Sacramento': 'sacramento', 'Klamath': 'klamath', 'Hudson': 'hudson',
    'Potomac': 'potomac', 'Savannah': 'savannah',
}


def albers(lon0, lat0, phi1, phi2):
    """Projection conique équivalente d'Albers (sphère unité), en radians."""
    r = math.radians
    p1, p2 = r(phi1), r(phi2)
    n = (math.sin(p1) + math.sin(p2)) / 2
    c = math.cos(p1) ** 2 + 2 * n * math.sin(p1)
    rho0 = math.sqrt(c - 2 * n * math.sin(r(lat0))) / n

    def project(lon, lat):
        rho = math.sqrt(c - 2 * n * math.sin(r(lat))) / n
        theta = n * (r(lon) - r(lon0))
        return rho * math.sin(theta), -(rho0 - rho * math.cos(theta))

    return project


LOWER48 = albers(-96, 37.5, 29.5, 45.5)
ALASKA = albers(-154, 50, 55, 65)
HAWAII = albers(-157, 3, 8, 18)


def rings_of(geom):
    if geom['type'] == 'Polygon':
        return [r for r in geom['coordinates']]
    if geom['type'] == 'MultiPolygon':
        return [r for poly in geom['coordinates'] for r in poly]
    if geom['type'] == 'LineString':
        return [geom['coordinates']]
    if geom['type'] == 'MultiLineString':
        return list(geom['coordinates'])
    raise ValueError(geom['type'])


def simplify(points, tol):
    """Douglas-Peucker itératif. Un contour fermé (premier point = dernier) est coupé
    en deux au point le plus éloigné du départ, sinon tout serait réduit à un segment nul."""
    if len(points) < 3:
        return points
    if points[0] == points[-1]:
        ax, ay = points[0]
        far = max(range(len(points)), key=lambda i: math.hypot(points[i][0] - ax, points[i][1] - ay))
        if 0 < far < len(points) - 1:
            return simplify(points[: far + 1], tol)[:-1] + simplify(points[far:], tol)
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = points[a], points[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy) or 1e-9
        best, idx = 0.0, -1
        for i in range(a + 1, b):
            px, py = points[i]
            d = abs(dy * (px - ax) - dx * (py - ay)) / norm
            if d > best:
                best, idx = d, i
        if best > tol and idx > 0:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(points, keep) if k]


def area(ring):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]))) / 2


def path_d(rings, closed):
    parts = []
    for ring in rings:
        pts = ' '.join(f'{x:.1f} {y:.1f}' for x, y in ring)
        parts.append(f'M{pts}{"Z" if closed else ""}')
    return ''.join(parts).replace('M', 'M', 1)


def layout(src):
    """Projette les 50 États ; renvoie leurs contours placés, la hauteur de la carte et la
    fonction qui place un point (lon, lat) de l'État `code` dans le même repère."""
    states = json.loads((src / 'ne_50m_admin_1_states_provinces.geojson').read_text(encoding='utf-8'))
    feats = [f for f in states['features'] if f['properties'].get('adm0_a3') == 'USA' and f['properties']['postal'] != 'DC']
    assert len(feats) == 50, len(feats)

    def proj_for(code):
        return {'AK': ALASKA, 'HI': HAWAII}.get(code, LOWER48)

    def fix_lon(code, lon):
        return lon - 360 if code == 'AK' and lon > 0 else lon

    raw = {}
    for f in feats:
        code = f['properties']['postal']
        p = proj_for(code)
        rings = rings_of(f['geometry'])
        if code == 'HI':  # seulement les grandes îles : les îlots du nord-ouest étireraient le médaillon
            rings = [r for r in rings if min(x for x, _ in r) > -161]
        raw[code] = [[p(fix_lon(code, x), y) for x, y in ring] for ring in rings]

    def bbox(rings_list):
        xs = [x for rings in rings_list for r in rings for x, _ in r]
        ys = [y for rings in rings_list for r in rings for _, y in r]
        return min(xs), min(ys), max(xs), max(ys)

    # Échelle : les 48 États contigus occupent toute la largeur, moins la bande des boutons.
    x0, y0, x1, y1 = bbox([v for k, v in raw.items() if k not in ('AK', 'HI')])
    k = (WIDTH - 2 * MARGIN - RIGHT_GAP) / (x1 - x0)

    def place(rings, scale, ox, oy, bx0, by0):
        return [[(ox + (x - bx0) * scale, oy + (y - by0) * scale) for x, y in r] for r in rings]

    out = {}
    for code, rings in raw.items():
        if code not in ('AK', 'HI'):
            out[code] = place(rings, k, MARGIN, MARGIN, x0, y0)
    height48 = (y1 - y0) * k + 2 * MARGIN

    # Médaillons : l'Alaska à 35 % de l'échelle, Hawaï à l'échelle, en bas à gauche.
    ax0, ay0, ax1, ay1 = bbox([raw['AK']])
    ak = k * 0.35
    out['AK'] = place(raw['AK'], ak, MARGIN, height48 - (ay1 - ay0) * ak - MARGIN, ax0, ay0)
    hx0, hy0, hx1, hy1 = bbox([raw['HI']])
    hx = MARGIN + (ax1 - ax0) * ak + 20
    out['HI'] = place(raw['HI'], k, hx, height48 - (hy1 - hy0) * k - MARGIN, hx0, hy0)

    frames = {
        'AK': (ak, MARGIN, height48 - (ay1 - ay0) * ak - MARGIN, ax0, ay0),
        'HI': (k, hx, height48 - (hy1 - hy0) * k - MARGIN, hx0, hy0),
    }

    def to_map(code, lon, lat):
        x, y = proj_for(code)(fix_lon(code, lon), lat)
        scale, ox, oy, bx0, by0 = frames.get(code, (k, MARGIN, MARGIN, x0, y0))
        return ox + (x - bx0) * scale, oy + (y - by0) * scale

    return out, height48, to_map, (k, x0, y0)


def main():
    src = Path(sys.argv[1])
    out, height48, _, (k, x0, y0) = layout(src)
    paths = {}
    for code in sorted(out):
        rings = [simplify(r, TOLERANCE) for r in out[code]]
        rings = [r for r in rings if len(r) >= 3 and area(r) >= MIN_RING_AREA]
        paths[code] = path_d(rings, closed=True)
    data = {'w': int(WIDTH), 'h': round(height48), 'paths': paths}
    dest = ROOT / 'src' / 'data' / 'geo' / 'us-states.json'
    dest.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(dest.name, data['w'], data['h'], f'{dest.stat().st_size // 1024} Ko')

    if '--rivers' in sys.argv:
        rivers = json.loads((src / 'ne_50m_rivers_lake_centerlines.geojson').read_text(encoding='utf-8'))
        lines = {}
        for f in rivers['features']:
            key = RIVERS.get(f['properties'].get('name') or '')
            if not key:
                continue
            for line in rings_of(f['geometry']):
                pts = [LOWER48(x, y) for x, y in line]
                pts = [(MARGIN + (x - x0) * k, MARGIN + (y - y0) * k) for x, y in pts]
                lines.setdefault(key, []).append(simplify(pts, TOLERANCE))
        dest = ROOT / 'src' / 'data' / 'geo' / 'us-rivers.json'
        out_lines = {key: path_d(ls, closed=False) for key, ls in sorted(lines.items())}
        dest.write_text(json.dumps(out_lines, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(dest.name, len(out_lines), f'{dest.stat().st_size // 1024} Ko')


if __name__ == '__main__':
    main()

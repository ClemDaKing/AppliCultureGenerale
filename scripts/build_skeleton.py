"""Construit les tracés du squelette (thème « Os du corps ») à partir d'un dessin de Wikimedia Commons.

Source (domaine public) : « Human skeleton front - no labels.svg », par Mariana Ruiz Villarreal
(LadyofHats), étiquettes retirées par Mikael Häggström.
https://commons.wikimedia.org/wiki/File:Human_skeleton_front_-_no_labels.svg

Usage : python -I scripts/build_skeleton.py <chemin du SVG téléchargé>
Sortie : src/data/geo/squelette.json ({w, h, paths, decor}).

Le dessin est découpé en groupes nommés (Femur, Tibia…), à gauche et à droite : chaque os du quiz
réunit ses groupes en un seul tracé. Les cartilages des articulations restent en décor, non cliquables.
Les tracés n'utilisent que M, C et z en coordonnées absolues : on peut les mettre à l'échelle nombre par nombre.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = '{http://www.w3.org/2000/svg}'
WIDTH = 1000  # même repère que les cartes : les seuils de zoom restent valables

# Os du quiz → groupes du dessin (identifiants du SVG source).
BONES = {
    'crane': ['Cranium', 'g1297'],
    'mandibule': ['Mandible'],
    'cervicales': ['CervicalVertebrae'],
    'thoraciques': ['ThoracicVertebrae'],
    'lombaires': ['LumbarVertebrae'],
    'sacrum': ['Sacrum'],
    'coccyx': ['Coccyx'],
    'clavicule': ['ClavicleRight', 'ClavicleLeft'],
    'omoplate': ['Scapula'],
    'sternum': ['Manubrium', 'Sternum', 'g801'],
    'cotes': ['g845', 'g1609'],
    'humerus': ['HumerusLeft', 'HumerusRight'],
    'radius': ['RadiusLeft', 'RadiusRight'],
    'cubitus': ['UlnaLeft', 'UlnaRight'],
    'carpes': ['CarpalsLeft', 'CarpalsRight'],
    'metacarpes': ['MetacarpalsLeft', 'MetacarpalsRight'],
    'phalanges-main': ['PhalangesLeft', 'PhalangesRight'],
    'bassin': ['PelvicGirdle', 'g447'],
    'femur': ['FemurLeft', 'g3760'],
    'rotule': ['PatellaLeft', 'PatellaRight'],
    'tibia': ['TibiaLeft', 'TibiaRight'],
    'perone': ['FibulaLeft', 'FibulaRight'],
    'tarses': ['TarsalsLeft', 'TarsalsRight'],
    'metatarses': ['MetatarsalsLeft', 'MetatarsalsRight'],
    'phalanges-pied': ['PhalangesFootLeft', 'PhalangesFootRight'],
}

# Pièces isolées (sans groupe) le long du sternum et de la colonne : rattachées selon leur hauteur.
CARTILAGE_FILL = 'rgb(225, 226, 227)'  # gris : cartilages des articulations → décor

def fill_of(p) -> str:
    m = re.search(r'fill:\s*([^;]+)', p.get('style') or '')
    return m.group(1).strip() if m else (p.get('fill') or '')


def loose_owner(y: float) -> str:
    if y < 260:
        return 'sternum'
    return 'thoraciques' if y < 284 else 'lombaires'


NUM = re.compile(r'-?\d*\.?\d+(?:e-?\d+)?')


def scaled(d: str, k: float) -> str:
    assert not re.search(r'[^MCzZ\d\s,.\-e]', d), 'commande de tracé inattendue'
    # Coordonnées entières : une unité vaut environ un tiers de pixel à l'écran.
    out = NUM.sub(lambda m: str(round(float(m.group()) * k)), d)
    out = re.sub(r'\s*,\s*|\s+', ' ', out).strip()
    return re.sub(r' ?([MCz]) ?', r'\1', out).replace(' -', '-')


def oriented(d: str) -> str:
    """Oriente chaque contour dans le même sens (aire signée positive). Réunis dans un seul tracé,
    des contours de sens opposés s'annuleraient (règle « nonzero ») et laisseraient des trous."""
    out = []
    for sub in re.findall(r'M[^M]*', d):
        closed = sub.rstrip().endswith('z')
        nums = [int(n) for n in NUM.findall(sub)]
        start, segs = (nums[0], nums[1]), [nums[i:i + 6] for i in range(2, len(nums) - 5, 6)]
        pts = [start] + [(s[4], s[5]) for s in segs]
        area = sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))
        if area < 0 and segs:
            # Parcours inverse : chaque courbe repart de son point d'arrivée, poignées échangées.
            rev = [f'M{pts[-1][0]} {pts[-1][1]}']
            for i in range(len(segs) - 1, -1, -1):
                c1x, c1y, c2x, c2y = segs[i][:4]
                px, py = pts[i]
                rev.append(f'C{c2x} {c2y} {c1x} {c1y} {px} {py}')
            sub = ''.join(rev) + ('z' if closed else '')
        out.append(sub)
    return re.sub(r' -', '-', ''.join(out))


def relative(d: str) -> str:
    """Réécrit les courbes en coordonnées relatives (« c ») : moins de chiffres, fichier plus léger."""
    out = []
    for sub in re.findall(r'M[^M]*', d):
        nums = [int(n) for n in NUM.findall(sub)]
        x, y = nums[0], nums[1]
        parts = [f'M{x} {y}c']
        for i in range(2, len(nums) - 5, 6):
            a = nums[i:i + 6]
            parts.append(' '.join(str(v - (x if j % 2 == 0 else y)) for j, v in enumerate(a)) + ' ')
            x, y = a[4], a[5]
        out.append(''.join(parts).rstrip().rstrip('c') + ('z' if sub.rstrip().endswith('z') else ''))
    return re.sub(r' -', '-', ''.join(out))


def first_point(d: str) -> tuple[float, float]:
    x, y = NUM.findall(d)[:2]
    return float(x), float(y)


def main():
    root = ET.parse(sys.argv[1]).getroot()
    layer = next(g for g in root.iter(NS + 'g') if g.get('id') == 'layer3')
    by_id = {e.get('id'): e for e in layer.iter()}
    w0, h0 = (float(v) for v in root.get('viewBox').split()[2:])
    k = WIDTH / w0

    owner = {}
    for bone, ids in BONES.items():
        for gid in ids:
            for p in by_id[gid].iter(NS + 'path'):
                owner[p] = bone

    parts: dict[str, list[str]] = {}  # ordre d'insertion = ordre de tracé du dessin
    decor: list[str] = []
    for p in layer.iter(NS + 'path'):
        d = p.get('d') or ''
        bone = owner.get(p)
        if bone is None:
            if fill_of(p) == CARTILAGE_FILL:
                decor.append(relative(scaled(d, k)))
                continue
            bone = loose_owner(first_point(d)[1])
        if fill_of(p) not in ('', 'none'):
            # Toutes les teintes sont gardées : le corps des os longs est dessiné dans la teinte claire.
            parts.setdefault(bone, []).append(relative(oriented(scaled(d, k))))

    assert set(parts) == set(BONES), set(BONES) - set(parts)
    data = {
        'w': WIDTH,
        'h': round(h0 * k),
        'paths': {bone: ''.join(ds) for bone, ds in parts.items()},
        'decor': ''.join(decor),
    }
    dest = ROOT / 'src' / 'data' / 'geo' / 'squelette.json'
    dest.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(dest.name, data['w'], data['h'], len(data['paths']), 'os,', f'{dest.stat().st_size // 1024} Ko')


if __name__ == '__main__':
    main()

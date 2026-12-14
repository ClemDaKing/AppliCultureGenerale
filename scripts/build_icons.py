"""Dessine les icônes de l'appli installable (PWA) dans public/icons/.

Usage : python -I scripts/build_icons.py
Couleurs reprises des tokens (src/styles/tokens.css, thème clair) : fond --accent, point d'interrogation
--accent-ink, soulignement --yellow. Police : Segoe UI Bold (Windows), seulement pour dessiner l'icône.
Le test src/pwa/manifest.test.ts vérifie que les couleurs du manifeste suivent les tokens.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'icons'
FONT = 'C:/Windows/Fonts/segoeuib.ttf'


def token(name: str) -> str:
    css = (ROOT / 'src' / 'styles' / 'tokens.css').read_text(encoding='utf-8')
    return re.search(rf'--{name}:\s*(#[0-9A-Fa-f]{{6}})', css).group(1)


def draw(size: int, *, bleed: bool, glyph: float) -> Image.Image:
    """bleed : fond plein cadre (icône « maskable », Apple) ; sinon carré arrondi sur fond transparent.
    glyph : hauteur du dessin, en fraction de l'icône (zone sûre des icônes maskable : 80 % au centre)."""
    k = 4  # dessin en grand puis réduction, pour des bords lisses
    s = size * k
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if bleed:
        d.rectangle((0, 0, s, s), fill=token('accent'))
    else:
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=round(s * 0.22), fill=token('accent'))
    font = ImageFont.truetype(FONT, round(s * glyph))
    box = d.textbbox((0, 0), '?', font=font, anchor='lt')
    w, h = box[2] - box[0], box[3] - box[1]
    bar_h, gap = round(s * glyph * 0.09), round(s * glyph * 0.08)
    top = (s - (h + gap + bar_h)) / 2
    d.text(((s - w) / 2 - box[0], top - box[1]), '?', font=font, fill=token('accent-ink'), anchor='lt')
    bar_w = w * 1.25
    y = top + h + gap
    d.rounded_rectangle(((s - bar_w) / 2, y, (s + bar_w) / 2, y + bar_h), radius=bar_h // 2, fill=token('yellow'))
    return img.resize((size, size), Image.Resampling.LANCZOS)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    icons = {
        'icon-192.png': draw(192, bleed=False, glyph=0.62),
        'icon-512.png': draw(512, bleed=False, glyph=0.62),
        'icon-maskable-512.png': draw(512, bleed=True, glyph=0.46),
        'apple-touch-icon.png': draw(180, bleed=True, glyph=0.56),
        'favicon-32.png': draw(32, bleed=False, glyph=0.7),
    }
    for name, img in icons.items():
        img.save(OUT / name, optimize=True)
        print(name, img.size, (OUT / name).stat().st_size, 'octets')


if __name__ == '__main__':
    main()

"""Extrait les données brutes de legacy/index.html vers src/data/ (JSON).

Usage : python -I scripts/extract_legacy_data.py
Le script est idempotent : il régénère les 4 fichiers à chaque exécution.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "legacy" / "index.html"
OUT = ROOT / "src" / "data"

# Copié tel quel du prototype (objet JS non JSON, donc recopié à la main).
SEAS = {
    "atl": {"label": "l'océan Atlantique", "alt": ["atlantique", "ocean"]},
    "man": {"label": "la Manche", "alt": []},
    "med": {"label": "la mer Méditerranée", "alt": ["mediterranee"]},
    "nord": {"label": "la mer du Nord", "alt": ["nord"]},
    "maine": {"label": "la Maine", "alt": [], "river": True},
}


def js_value(html: str, name: str) -> object:
    """Lit `const NAME = <littéral JSON>;` dans le script."""
    m = re.search(r"const " + name + r" = (.*?);\n(?:const|/\*|\n)", html, re.S)
    if not m:
        sys.exit(f"Constante {name} introuvable")
    return json.loads(m.group(1))


def write(rel: str, data: object) -> None:
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{rel} : {path.stat().st_size // 1024} Ko")


def main() -> None:
    html = SRC.read_text(encoding="utf-8")
    geo = js_value(html, "MAP")
    rivmap = js_value(html, "RIVMAP")
    data = js_value(html, "DATA")
    rdata = js_value(html, "RDATA")
    grands = js_value(html, "GRANDS")

    write("geo/france-deps.json", {"w": geo["w"], "h": geo["h"], "paths": geo["p"]})
    write("geo/rivers.json", rivmap)
    write("themes/departements.json", [
        {"num": d[0], "nom": d[1], "pref": d[2], "alt": d[3] if len(d) > 3 else []}
        for d in data
    ])
    write("themes/rivieres.json", {
        "seas": SEAS,
        "grands": grands,
        "rivers": [
            {"key": r[0], "nom": r[1], "art": r[2], "dest": r[3], "note": r[4] if len(r) > 4 else ""}
            for r in rdata
        ],
    })

    # Contrôle d'intégrité (doublé plus tard par un test Vitest).
    keys = {r[0] for r in rdata}
    assert len(geo["p"]) == 96, len(geo["p"])
    assert len(rivmap) == 49, len(rivmap)
    assert len(data) == 101, len(data)
    assert len(rdata) == 49, len(rdata)
    assert keys == set(rivmap), "rivières sans tracé ou tracés orphelins"
    assert all(r[3] in SEAS or r[3] in keys for r in rdata), "destination inconnue"
    metro = {d[0] for d in data if len(d[0]) == 2}
    assert metro == set(geo["p"]), "départements métropolitains sans tracé"
    print("Intégrité OK : 96 tracés, 49 tracés de rivières, 101 départements, 49 cours d'eau")


if __name__ == "__main__":
    main()

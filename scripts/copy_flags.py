"""Copie dans public/flags/ les drapeaux des pays de src/data/themes/pays.json.

Source : le paquet npm flag-icons (licence MIT, dépendance de développement).
Seuls les drapeaux utilisés sont copiés : le navigateur ne charge que ceux qu'il affiche.
À relancer après une modification de pays.json :  python scripts/copy_flags.py
"""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules" / "flag-icons"
DEST = ROOT / "public" / "flags"


def main() -> None:
    pays = json.loads((ROOT / "src" / "data" / "themes" / "pays.json").read_text(encoding="utf-8"))
    codes = {p["code"] for p in pays}
    DEST.mkdir(parents=True, exist_ok=True)
    for old in DEST.glob("*.svg"):
        if old.stem not in codes:
            old.unlink()
    for code in sorted(codes):
        shutil.copyfile(SRC / "flags" / "4x3" / f"{code}.svg", DEST / f"{code}.svg")
    shutil.copyfile(SRC / "LICENSE", DEST / "LICENSE-flag-icons.txt")
    version = json.loads((SRC / "package.json").read_text(encoding="utf-8"))["version"]
    print(f"{len(codes)} drapeaux copiés depuis flag-icons {version}")


if __name__ == "__main__":
    main()

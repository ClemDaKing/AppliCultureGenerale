# Couverture du thème Cinéma par rapport aux classements de référence (scripts/refs/*.json).
#
#   python scripts/coverage_films.py          rapport : taux de couverture et films manquants
#   python scripts/coverage_films.py --prix   met aussi à jour le champ « prix » de films.json
#
# Aucun téléchargement : les listes de référence sont enregistrées dans scripts/refs/.
# Un film de référence est trouvé si son titre (ou un titre « alt ») correspond, ou, à défaut,
# si le nom du réalisateur correspond avec une année d'écart au plus (titres traduits).
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILMS = ROOT / "src" / "data" / "themes" / "films.json"
REFS = ROOT / "scripts" / "refs"

# Listes qui donnent un prix au film, dans l'ordre d'affichage sur la fiche.
PRIX = {"oscars": "Oscar du meilleur film", "palmes": "Palme d’or", "cesar": "César du meilleur film"}
GRAND_PRIX = "Grand Prix du Festival de Cannes"  # nom de la récompense suprême de 1964 à 1974


def prize(liste: str, ref: dict) -> str:
    return GRAND_PRIX if liste == "palmes" and 1964 <= ref["annee"] <= 1974 else PRIX[liste]


def canon(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"^(les|le|la|l'|l’|the|a|an) ?", "", s)
    return re.sub(r"[^a-z0-9]", "", s)


def surnames(names: str) -> set[str]:
    """Noms de famille d'une liste de réalisateurs (« Joel et Ethan Coen », « A, B »)."""
    out = set()
    for part in re.split(r",| et | and |&", names):
        words = part.split()
        if words:
            out.add(canon(words[-1]))
    return out - {""}


def is_french(film: dict) -> bool:
    return film["pays"].split(",")[0].strip() == "France"


def title_match(film: dict, ref: dict) -> bool:
    titles = {canon(film["titre"]), *(canon(a) for a in film["alt"])}
    return canon(ref["titre"]) in titles and (ref["annee"] is None or abs(film["annee"] - ref["annee"]) <= 2)


def find(films: list[dict], ref: dict) -> dict | None:
    """Par le titre ; sinon par le réalisateur, s'il n'a qu'un film à un an près (titre traduit)."""
    by_title = next((f for f in films if title_match(f, ref)), None)
    if by_title or ref["annee"] is None:
        return by_title
    names = surnames(ref["realisateur"])
    near = [f for f in films if surnames(f["auteur"]) & names and abs(f["annee"] - ref["annee"]) <= 1]
    return near[0] if len(near) == 1 else None


def main() -> None:
    films = json.loads(FILMS.read_text(encoding="utf-8"))
    fr = sum(is_french(f) for f in films)
    print(f"{len(films)} films : {fr} français, {len(films) - fr} étrangers\n")
    prix: dict[str, list[str]] = {f["id"]: [] for f in films}
    for path in sorted(REFS.glob("*.json")):
        ref = json.loads(path.read_text(encoding="utf-8"))
        rows = ref["films"]
        found = [find(films, r) for r in rows]
        if path.stem in PRIX:
            for r, f in zip(rows, found):
                if f and prize(path.stem, r) not in prix[f["id"]]:
                    prix[f["id"]].append(prize(path.stem, r))
        top = lambda n: sum(1 for f in found[:n] if f) * 100 // min(n, len(rows))
        print(f"{path.stem} ({len(rows)}) : top 50 {top(50)} %, top 100 {top(100)} %, en tout {sum(1 for f in found if f)}/{len(rows)}")
        missing = [f"{r['titre']} ({r['annee']})" for r, f in zip(rows, found) if not f]
        if missing:
            print("  manquants : " + ", ".join(missing))
    if "--prix" in sys.argv:
        for f in films:
            order = [PRIX["oscars"], PRIX["palmes"], GRAND_PRIX, PRIX["cesar"]]
            f["prix"] = sorted(prix[f["id"]], key=order.index)
            if not f["prix"]:
                del f["prix"]
        lines = [" " + json.dumps(f, ensure_ascii=False) for f in films]
        FILMS.write_text("[\n" + ",\n".join(lines) + "\n]\n", encoding="utf-8", newline="\n")
        print("\nChamp « prix » mis à jour dans films.json.")


if __name__ == "__main__":
    main()

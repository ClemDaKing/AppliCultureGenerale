// Pseudo gardé sur l'appareil, pour l'afficher sans attendre le serveur (et hors ligne).
const key = (uid: string) => `ecolier:pseudo:${uid}`;

export function cachedPseudo(uid: string): string | null {
  try {
    return localStorage.getItem(key(uid));
  } catch {
    return null;
  }
}

export function rememberPseudo(uid: string, pseudo: string | null): void {
  try {
    if (pseudo === null) localStorage.removeItem(key(uid));
    else localStorage.setItem(key(uid), pseudo);
  } catch {
    // Stockage indisponible : le pseudo sera relu sur le serveur.
  }
}

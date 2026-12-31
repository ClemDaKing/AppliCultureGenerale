// Écrans et historique du navigateur : le bouton « retour » d'Android (ou le geste de retour de l'iPhone)
// ramène à l'écran précédent au lieu de quitter l'appli.
import { useCallback, useEffect, useRef, useState } from 'react';

/** `first` : écran demandé par l'adresse, à l'ouverture ou au retour sur une page rechargée ; `root` : l'accueil. */
export function useScreenHistory<S>(root: S, first: () => S) {
  const [screen, setScreen] = useState<S>(first);
  /** Écrans quittés par `open`, du plus ancien au plus récent : une entrée d'historique chacun. */
  const stack = useRef<S[]>([]);
  /** `home` en cours : l'accueil s'affiche, même si l'adresse retrouvée en nomme un autre. */
  const goingHome = useRef(false);
  const current = useRef(screen);
  current.current = screen;

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onPop = () => {
      setScreen(goingHome.current ? root : stack.current.pop() ?? first());
      goingHome.current = false;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [root, first]);

  /** Ouvre un écran par-dessus le courant : « retour » y ramènera. */
  const open = useCallback((next: S) => {
    stack.current.push(current.current);
    window.history.pushState(null, '');
    setScreen(next);
  }, []);

  /** Revient à l'écran précédent. */
  const back = useCallback(() => {
    if (stack.current.length > 0) window.history.back();
    else setScreen(root);
  }, [root]);

  /** Revient à l'écran de départ, en remontant tout l'historique ouvert. */
  const home = useCallback(() => {
    const n = stack.current.length;
    stack.current = [];
    goingHome.current = n > 0;
    if (n > 0) window.history.go(-n);
    else setScreen(root);
  }, [root]);

  /** `setScreen` remplace l'écran courant sans toucher à l'historique (partie en cours, fin de partie). */
  return { screen, setScreen, open, back, home };
}

// Drapeau d'un pays : SVG copié depuis flag-icons (MIT) dans public/flags/.

/**
 * `label` vide : image décorative ou à deviner (le nom du pays ne doit pas être lu
 * par un lecteur d'écran pendant la question).
 */
export function Flag({ code, label = '' }: { readonly code: string; readonly label?: string }) {
  return (
    <img
      className="flag"
      src={`${import.meta.env.BASE_URL}flags/${code}.svg`}
      alt={label}
      draggable={false}
      loading="lazy"
    />
  );
}

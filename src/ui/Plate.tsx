/** Plaque d'immatriculation : le numéro du département, tel qu'on le voit sur les voitures. */
export function Plate({ num }: { readonly num: string }) {
  return (
    <span className="plate"><b>F</b><span>{num}</span></span>
  );
}

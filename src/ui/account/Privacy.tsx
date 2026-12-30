// Confidentialité et mentions légales.
const REPO = 'https://github.com/ClemDaKing/AppliCultureGenerale';

interface Props {
  readonly onBack: () => void;
}

export function Privacy({ onBack }: Props) {
  return (
    <section className="account privacy">
      <button type="button" className="btn back" onClick={onBack}>← Retour</button>
      <h1>Confidentialité</h1>
      <div className="card">
        <h2>Sans compte</h2>
        <p>
          Le jeu fonctionne sans compte et sans rien envoyer : vos records et le dernier thème ouvert sont gardés sur votre appareil
          uniquement. Il n’y a ni publicité, ni mesure d’audience, ni traceur, d’où l’absence de bandeau « cookies ».
        </p>
      </div>
      <div className="card">
        <h2>Avec un compte</h2>
        <p>Un compte sert uniquement aux classements en ligne. Sont conservés :</p>
        <ul>
          <li>votre adresse e-mail (ou votre compte Google), pour vous connecter. Elle n’est jamais affichée ;</li>
          <li>votre pseudo, visible de tous dans les classements ;</li>
          <li>vos résultats classés : score, nombre de questions, durée et date.</li>
        </ul>
        <p>
          Ces données sont hébergées par Google (Firebase) : les résultats en France (Paris), les comptes de connexion chez Google, ce qui
          peut impliquer un transfert hors de l’Union européenne encadré par Google. Elles servent seulement à afficher les classements,
          service que vous demandez en créant un compte, et ne sont ni vendues ni partagées.
        </p>
        <p>
          Elles sont gardées jusqu’à la suppression de votre compte, que vous pouvez faire à tout moment depuis la page « Compte » : tout est
          alors effacé aussitôt. Le pseudo peut être changé tant que vous n’avez aucun résultat classé ; ensuite, il est définitif et ne
          disparaît qu’avec le compte. Les comptes sont réservés aux personnes de 15 ans et plus.
        </p>
        <p>
          Pour exercer vos droits (accès, rectification, effacement, opposition) ou poser une question, écrivez via la page du projet. Vous
          pouvez aussi saisir la CNIL (cnil.fr).
        </p>
      </div>
      <div className="card">
        <h2>Mentions légales</h2>
        <p>
          Site personnel, non commercial. Code source et contact :{' '}
          <a href={REPO} target="_blank" rel="noreferrer">
            page du projet sur GitHub
          </a>
          .
        </p>
        <p>Hébergement du site : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
        <p>Données du compte : Firebase, Google.</p>
      </div>
    </section>
  );
}

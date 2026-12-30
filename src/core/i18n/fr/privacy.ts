// Confidentialité et mentions légales, en français.
import type { RichText } from '../rich';

export type PrivacyBlock = { readonly text: RichText } | { readonly list: readonly string[] };
export interface PrivacyTexts {
  readonly back: string;
  readonly title: string;
  /** Le lien, s'il y en a un, mène à la page du projet. */
  readonly sections: readonly { readonly title: string; readonly blocks: readonly PrivacyBlock[] }[];
}

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const privacy: PrivacyTexts = {
  back: '← Retour',
  title: 'Confidentialité',
  sections: [
    {
      title: 'Sans compte',
      blocks: [
        p('Le jeu fonctionne sans compte et sans rien envoyer : vos records, vos questions acquises ou à revoir, la partie en cours, le dernier thème ouvert et votre langue sont gardés sur votre appareil uniquement. Il n’y a ni publicité, ni mesure d’audience, ni traceur, d’où l’absence de bandeau « cookies ».'),
      ],
    },
    {
      title: 'Avec un compte',
      blocks: [
        p('Un compte sert uniquement aux classements en ligne. Sont conservés :'),
        {
          list: [
            'votre adresse e-mail (ou votre compte Google), pour vous connecter. Elle n’est jamais affichée ;',
            'votre pseudo, visible de tous dans les classements ;',
            'vos résultats classés : score, nombre de questions, durée et date.',
          ],
        },
        p('Ces données sont hébergées par Google (Firebase) : les résultats en France (Paris), les comptes de connexion chez Google, ce qui peut impliquer un transfert hors de l’Union européenne encadré par Google. Elles servent seulement à afficher les classements, service que vous demandez en créant un compte, et ne sont ni vendues ni partagées.'),
        p('Elles sont gardées jusqu’à la suppression de votre compte, que vous pouvez faire à tout moment depuis la page « Compte » : tout est alors effacé aussitôt. Le pseudo peut être changé tant que vous n’avez aucun résultat classé ; ensuite, il est définitif et ne disparaît qu’avec le compte. Les comptes sont réservés aux personnes de 15 ans et plus.'),
        p('Pour exercer vos droits (accès, rectification, effacement, opposition) ou poser une question, écrivez via la page du projet. Vous pouvez aussi saisir la CNIL (cnil.fr).'),
      ],
    },
    {
      title: 'Mentions légales',
      blocks: [
        { text: ['Site personnel, non commercial. Code source et contact : ', { link: 'page du projet sur GitHub' }, '.'] },
        p('Hébergement du site : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.'),
        p('Données du compte : Firebase, Google.'),
      ],
    },
  ],
};

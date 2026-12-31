// Confidentialité et mentions légales, en français.
import { CONTACT_EMAIL } from '../../contact';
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
        p('Le jeu fonctionne sans compte : vos records, vos questions acquises ou à revoir, la partie en cours, le dernier thème ouvert et votre langue sont gardés sur votre appareil uniquement. Il n’y a ni publicité, ni mesure d’audience, ni traceur, d’où l’absence de bandeau « cookies ».'),
        p('Les polices de caractères viennent de Google Fonts et les classements de Firebase, deux services de Google : Google reçoit votre adresse IP quand ils se chargent.'),
      ],
    },
    {
      title: 'Avec un compte',
      blocks: [
        p('Un compte sert uniquement aux classements en ligne. Sont conservés :'),
        {
          list: [
            'votre adresse e-mail, ou l’adresse, le nom et la photo de votre compte Google, pour vous connecter. Rien de cela n’est affiché aux autres joueurs ;',
            'votre pseudo, visible de tous dans les classements ;',
            'vos résultats classés : score, nombre de questions, durée et date ;',
            'la date de création de votre pseudo et le départ de la partie classée en cours.',
          ],
        },
        p('Ces données sont hébergées par Google (Firebase) : les résultats en France (Paris), les comptes de connexion chez Google, ce qui peut impliquer un transfert hors de l’Union européenne encadré par Google. Elles servent seulement à afficher les classements, service que vous demandez en créant un compte, et ne sont ni vendues ni partagées.'),
        p('Elles sont gardées jusqu’à la suppression de votre compte, que vous pouvez faire à tout moment depuis la page « Compte » : tout disparaît aussitôt de l’appli et des classements. Chez Google, l’effacement du compte de connexion peut prendre jusqu’à 180 jours, sauvegardes comprises, et les adresses IP de connexion sont gardées quelques semaines. Le pseudo peut être changé tant que vous n’avez aucun résultat classé ; ensuite, il est définitif et ne disparaît qu’avec le compte. Les comptes sont réservés aux personnes de 15 ans et plus.'),
        { text: ['Pour exercer vos droits (accès, rectification, effacement, opposition) ou poser une question, écrivez à ', { email: CONTACT_EMAIL }, '. Vous pouvez aussi saisir la CNIL (cnil.fr).'] },
      ],
    },
    {
      title: 'Mentions légales',
      blocks: [
        { text: ['Curioquiz, site et appli : projet personnel, non commercial. Contact : ', { email: CONTACT_EMAIL }, '. Code source : ', { link: 'page du projet sur GitHub' }, '.'] },
        p('Hébergement du site : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.'),
        p('Données du compte : Firebase, Google.'),
      ],
    },
  ],
};

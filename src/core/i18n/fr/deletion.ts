// Page « Supprimer mon compte », lisible sans être connecté : Google Play demande son adresse.
import { CONTACT_EMAIL } from '../../contact';
import type { PrivacyBlock, PrivacyTexts } from './privacy';

export interface DeletionTexts extends PrivacyTexts {
  /** Bouton vers la page « Compte ». */
  readonly open: string;
}

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const deletion: DeletionTexts = {
  back: '← Retour',
  title: 'Supprimer mon compte',
  open: 'Ouvrir la page « Compte »',
  sections: [
    {
      title: 'Comment faire',
      blocks: [
        p('Vous pouvez supprimer vous-même votre compte Curioquiz, ici ou dans l’appli :'),
        {
          list: [
            'ouvrez la page « Compte » et connectez-vous ;',
            'touchez « Supprimer mon compte… », puis « Oui, tout supprimer ».',
          ],
        },
        p('Si votre connexion date de plus de quelques minutes, l’appli vous demande de vous reconnecter avant de tout effacer.'),
        { text: ['Mot de passe perdu : choisissez « Mot de passe oublié ? » sur la page de connexion. Si vous ne pouvez plus vous connecter du tout, écrivez à ', { email: CONTACT_EMAIL }, ' depuis l’adresse e-mail de votre compte, en indiquant votre pseudo.'] },
      ],
    },
    {
      title: 'Ce qui est effacé',
      blocks: [
        {
          list: [
            'votre compte de connexion : adresse e-mail et mot de passe, ou lien avec votre compte Google ;',
            'votre pseudo, qui redevient libre ;',
            'tous vos résultats dans les classements.',
          ],
        },
        p('Tout disparaît aussitôt et définitivement de l’appli et des classements. Chez Google, qui héberge les données, l’effacement du compte de connexion peut prendre jusqu’à 180 jours, sauvegardes comprises, et les adresses IP de connexion sont gardées quelques semaines.'),
      ],
    },
    {
      title: 'Ce qui reste',
      blocks: [
        p('Vos records et vos questions acquises restent sur votre appareil : ils ne sont pas liés à votre compte. Pour les retirer, effacez les données du site ou de l’appli dans les réglages de votre appareil.'),
      ],
    },
  ],
};

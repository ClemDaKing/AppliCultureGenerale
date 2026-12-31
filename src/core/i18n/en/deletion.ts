// Page « Supprimer mon compte », en anglais. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { DeletionTexts } from '../fr/deletion';
import type { PrivacyBlock } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const deletion: DeletionTexts = {
  back: '← Back',
  title: 'Delete my account',
  open: 'Open the “Account” page',
  sections: [
    {
      title: 'How to do it',
      blocks: [
        p('You can delete your Curioquiz account yourself, here or in the app:'),
        {
          list: [
            'open the “Account” page and sign in;',
            'press “Delete my account…”, then “Yes, delete everything”.',
          ],
        },
        p('If you signed in more than a few minutes ago, the app asks you to sign in again before erasing everything.'),
        { text: ['Lost password: choose “Forgotten your password?” on the sign-in page. If you can no longer sign in at all, write to ', { email: CONTACT_EMAIL }, ' from your account’s email address and give your username.'] },
      ],
    },
    {
      title: 'What is erased',
      blocks: [
        {
          list: [
            'your sign-in account: email address and password, or the link with your Google account;',
            'your username, which becomes available again;',
            'all your results on the leaderboards.',
          ],
        },
        p('Everything disappears immediately and permanently from the app and the leaderboards. At Google, which hosts the data, erasing the sign-in account can take up to 180 days, backups included, and sign-in IP addresses are kept for a few weeks.'),
      ],
    },
    {
      title: 'What remains',
      blocks: [
        p('Your best scores and mastered questions stay on your device: they are not linked to your account. To remove them, clear the data of the website or app in your device settings.'),
      ],
    },
  ],
};

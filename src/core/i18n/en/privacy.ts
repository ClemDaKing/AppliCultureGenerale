// Confidentialité et mentions légales, en anglais. À tenir à jour avec la version française, qui fait référence.
import type { PrivacyBlock, PrivacyTexts } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const privacy: PrivacyTexts = {
  back: '← Back',
  title: 'Privacy',
  sections: [
    {
      title: 'Without an account',
      blocks: [
        p('The game works without an account and without sending anything: your best scores, the questions you have mastered or need to review, the game in progress, the last topic you opened and your language are kept on your device only. There are no ads, no analytics and no trackers, which is why there is no cookie banner.'),
      ],
    },
    {
      title: 'With an account',
      blocks: [
        p('An account is only used for the online leaderboards. We keep:'),
        {
          list: [
            'your email address (or your Google account), so that you can sign in. It is never shown;',
            'your username, visible to everyone on the leaderboards;',
            'your ranked results: score, number of questions, time and date.',
          ],
        },
        p('This data is hosted by Google (Firebase): results in France (Paris), and sign-in accounts by Google, which may involve a transfer outside the European Union under Google’s safeguards. It is only used to display the leaderboards, a service you ask for when you create an account, and it is neither sold nor shared.'),
        p('It is kept until you delete your account, which you can do at any time from the “Account” page: everything is then erased immediately. You can change your username as long as you have no ranked result; after that, it is permanent and only disappears with the account. Accounts are for people aged 15 and over.'),
        p('To exercise your rights (access, correction, erasure, objection) or to ask a question, write to us through the project page. You can also contact the CNIL, the French data protection authority (cnil.fr).'),
      ],
    },
    {
      title: 'Legal notice',
      blocks: [
        { text: ['Personal, non-commercial website. Source code and contact: ', { link: 'project page on GitHub' }, '.'] },
        p('Website hosting: GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States.'),
        p('Account data: Firebase, Google.'),
      ],
    },
  ],
};

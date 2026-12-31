// Page « Supprimer mon compte », en allemand. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { DeletionTexts } from '../fr/deletion';
import type { PrivacyBlock } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const deletion: DeletionTexts = {
  back: '← Zurück',
  title: 'Mein Konto löschen',
  open: 'Seite „Konto“ öffnen',
  sections: [
    {
      title: 'So geht es',
      blocks: [
        p('Du kannst dein Curioquiz-Konto selbst löschen, hier oder in der App:'),
        {
          list: [
            'Öffne die Seite „Konto“ und melde dich an.',
            'Tippe auf „Mein Konto löschen…“ und dann auf „Ja, alles löschen“.',
          ],
        },
        p('Liegt deine Anmeldung mehr als ein paar Minuten zurück, bittet dich die App, dich noch einmal anzumelden, bevor alles gelöscht wird.'),
        { text: ['Passwort verloren: Wähle „Passwort vergessen?“ auf der Anmeldeseite. Wenn du dich gar nicht mehr anmelden kannst, schreib von der E-Mail-Adresse deines Kontos an ', { email: CONTACT_EMAIL }, ' und gib deinen Spitznamen an.'] },
      ],
    },
    {
      title: 'Was gelöscht wird',
      blocks: [
        {
          list: [
            'dein Anmeldekonto: E-Mail-Adresse und Passwort oder die Verknüpfung mit deinem Google-Konto;',
            'dein Spitzname, der wieder frei wird;',
            'alle deine Ergebnisse in den Ranglisten.',
          ],
        },
        p('Alles verschwindet sofort und endgültig aus der App und aus den Ranglisten. Bei Google, wo die Daten liegen, kann das Löschen des Anmeldekontos bis zu 180 Tage dauern, Sicherungskopien eingeschlossen, und die IP-Adressen der Anmeldungen werden einige Wochen aufbewahrt.'),
      ],
    },
    {
      title: 'Was bleibt',
      blocks: [
        p('Deine Rekorde und deine gemeisterten Fragen bleiben auf deinem Gerät: Sie sind nicht mit deinem Konto verknüpft. Um sie zu entfernen, lösche die Daten der Website oder der App in den Einstellungen deines Geräts.'),
      ],
    },
  ],
};

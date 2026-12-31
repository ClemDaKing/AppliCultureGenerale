// Confidentialité et mentions légales, en allemand. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { PrivacyBlock, PrivacyTexts } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const privacy: PrivacyTexts = {
  back: '← Zurück',
  title: 'Datenschutz',
  sections: [
    {
      title: 'Ohne Konto',
      blocks: [
        p('Das Spiel funktioniert ohne Konto: Deine Rekorde, deine gemeisterten oder zu wiederholenden Fragen, die laufende Runde, das zuletzt geöffnete Thema und deine Sprache werden nur auf deinem Gerät gespeichert. Es gibt weder Werbung noch Reichweitenmessung noch Tracker, deshalb auch keinen Cookie-Hinweis.'),
        p('Die Schriftarten kommen von Google Fonts und die Ranglisten von Firebase, zwei Diensten von Google: Beim Laden erhält Google deine IP-Adresse.'),
      ],
    },
    {
      title: 'Mit einem Konto',
      blocks: [
        p('Ein Konto dient nur den Online-Ranglisten. Gespeichert werden:'),
        {
          list: [
            'deine E-Mail-Adresse oder Adresse, Name und Foto deines Google-Kontos, damit du dich anmelden kannst. Nichts davon wird anderen angezeigt;',
            'dein Spitzname, in den Ranglisten für alle sichtbar;',
            'deine gewerteten Ergebnisse: Punktzahl, Anzahl der Fragen, Dauer und Datum;',
            'das Erstellungsdatum deines Spitznamens und der Beginn der laufenden gewerteten Runde.',
          ],
        },
        p('Diese Daten liegen bei Google (Firebase): die Ergebnisse in Frankreich (Paris), die Anmeldekonten bei Google, was eine Übermittlung in Länder außerhalb der Europäischen Union mit den Garantien von Google bedeuten kann. Sie dienen nur dazu, die Ranglisten anzuzeigen, einen Dienst, den du mit dem Erstellen eines Kontos anforderst, und werden weder verkauft noch weitergegeben.'),
        p('Sie werden aufbewahrt, bis du dein Konto löschst. Das kannst du jederzeit auf der Seite „Konto“ tun: Alles verschwindet sofort aus der App und aus den Ranglisten. Bei Google kann das Löschen des Anmeldekontos bis zu 180 Tage dauern, Sicherungskopien eingeschlossen, und die IP-Adressen der Anmeldungen werden einige Wochen aufbewahrt. Den Spitznamen kannst du ändern, solange du kein gewertetes Ergebnis hast; danach ist er endgültig und verschwindet nur mit dem Konto. Konten sind Personen ab 15 Jahren vorbehalten.'),
        { text: ['Um deine Rechte auszuüben (Auskunft, Berichtigung, Löschung, Widerspruch) oder eine Frage zu stellen, schreib an ', { email: CONTACT_EMAIL }, '. Du kannst dich auch bei der CNIL beschweren, der französischen Datenschutzbehörde (cnil.fr).'] },
      ],
    },
    {
      title: 'Impressum',
      blocks: [
        { text: ['Curioquiz, Website und App: persönliches, nicht kommerzielles Projekt. Kontakt: ', { email: CONTACT_EMAIL }, '. Quellcode: ', { link: 'Projektseite auf GitHub' }, '.'] },
        p('Hosting der Website: GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.'),
        p('Kontodaten: Firebase, Google.'),
      ],
    },
  ],
};

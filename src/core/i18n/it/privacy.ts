// Confidentialité et mentions légales, en italien. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { PrivacyBlock, PrivacyTexts } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const privacy: PrivacyTexts = {
  back: '← Indietro',
  title: 'Privacy',
  sections: [
    {
      title: 'Senza account',
      blocks: [
        p("Il gioco funziona senza account: i tuoi record, le tue domande acquisite o da ripassare, la partita in corso, l'ultimo tema aperto e la tua lingua sono salvati solo sul tuo dispositivo. Non ci sono pubblicità, né misurazione dell'audience, né tracciatori; per questo non c'è nessun avviso sui cookie."),
        p('I caratteri provengono da Google Fonts e le classifiche da Firebase, due servizi di Google: Google riceve il tuo indirizzo IP quando vengono caricati.'),
      ],
    },
    {
      title: 'Con un account',
      blocks: [
        p("L'account serve solo per le classifiche online. Vengono conservati:"),
        {
          list: [
            "il tuo indirizzo e-mail, oppure l'indirizzo, il nome e la foto del tuo account Google, per permetterti di accedere. Niente di tutto questo è mostrato agli altri giocatori;",
            'il tuo nickname, visibile a tutti nelle classifiche;',
            'i tuoi risultati in classifica: punteggio, numero di domande, durata e data;',
            "la data di creazione del tuo nickname e l'inizio della partita classificata in corso.",
          ],
        },
        p("Questi dati sono ospitati da Google (Firebase): i risultati in Francia (Parigi) e gli account di accesso presso Google, il che può comportare un trasferimento fuori dall'Unione europea con le garanzie di Google. Servono solo a mostrare le classifiche, un servizio che richiedi creando un account, e non sono né venduti né condivisi."),
        p("Sono conservati fino all'eliminazione del tuo account, che puoi fare in qualsiasi momento dalla pagina “Account”: tutto scompare subito dall'app e dalle classifiche. Presso Google, la cancellazione dell'account di accesso può richiedere fino a 180 giorni, copie di backup comprese, e gli indirizzi IP di accesso sono conservati per qualche settimana. Puoi cambiare nickname finché non hai nessun risultato in classifica; poi è definitivo e scompare solo con l'account. Gli account sono riservati a chi ha almeno 15 anni."),
        { text: ['Per esercitare i tuoi diritti (accesso, rettifica, cancellazione, opposizione) o fare una domanda, scrivi a ', { email: CONTACT_EMAIL }, ". Puoi anche rivolgerti alla CNIL, l'autorità francese per la protezione dei dati (cnil.fr)."] },
      ],
    },
    {
      title: 'Note legali',
      blocks: [
        { text: ['Curioquiz, sito e app: progetto personale, non commerciale. Contatto: ', { email: CONTACT_EMAIL }, '. Codice sorgente: ', { link: 'pagina del progetto su GitHub' }, '.'] },
        p('Hosting del sito: GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Stati Uniti.'),
        p("Dati dell'account: Firebase, Google."),
      ],
    },
  ],
};

// Page « Supprimer mon compte », en italien. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { DeletionTexts } from '../fr/deletion';
import type { PrivacyBlock } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const deletion: DeletionTexts = {
  back: '← Indietro',
  title: 'Elimina il mio account',
  open: 'Apri la pagina “Account”',
  sections: [
    {
      title: 'Come fare',
      blocks: [
        p("Puoi eliminare il tuo account Curioquiz in autonomia, qui o nell'app:"),
        {
          list: [
            'apri la pagina “Account” e accedi;',
            'tocca “Elimina il mio account…” e poi “Sì, elimina tutto”.',
          ],
        },
        p("Se hai effettuato l'accesso da più di qualche minuto, l'app ti chiede di accedere di nuovo prima di cancellare tutto."),
        { text: ['Password persa: scegli “Password dimenticata?” nella pagina di accesso. Se non riesci più ad accedere in nessun modo, scrivi a ', { email: CONTACT_EMAIL }, " dall'indirizzo e-mail del tuo account, indicando il tuo nickname."] },
      ],
    },
    {
      title: 'Che cosa viene cancellato',
      blocks: [
        {
          list: [
            'il tuo account di accesso: indirizzo e-mail e password, oppure il collegamento con il tuo account Google;',
            'il tuo nickname, che torna disponibile;',
            'tutti i tuoi risultati nelle classifiche.',
          ],
        },
        p("Tutto scompare subito e per sempre dall'app e dalle classifiche. Presso Google, che ospita i dati, la cancellazione dell'account di accesso può richiedere fino a 180 giorni, copie di backup comprese, e gli indirizzi IP di accesso sono conservati per qualche settimana."),
      ],
    },
    {
      title: 'Che cosa resta',
      blocks: [
        p("I tuoi record e le tue domande acquisite restano sul tuo dispositivo: non sono collegati al tuo account. Per rimuoverli, cancella i dati del sito o dell'app nelle impostazioni del tuo dispositivo."),
      ],
    },
  ],
};

// Page « Supprimer mon compte », en espagnol. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { DeletionTexts } from '../fr/deletion';
import type { PrivacyBlock } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const deletion: DeletionTexts = {
  back: '← Volver',
  title: 'Eliminar mi cuenta',
  open: 'Abrir la página “Cuenta”',
  sections: [
    {
      title: 'Cómo hacerlo',
      blocks: [
        p('Puedes eliminar tu cuenta de Curioquiz sin ayuda, aquí o en la aplicación:'),
        {
          list: [
            'abre la página “Cuenta” e inicia sesión;',
            'pulsa “Eliminar mi cuenta…” y luego “Sí, eliminar todo”.',
          ],
        },
        p('Si iniciaste sesión hace más de unos minutos, la aplicación te pide que vuelvas a hacerlo antes de borrarlo todo.'),
        { text: ['Contraseña perdida: elige “¿Has olvidado tu contraseña?” en la página de inicio de sesión. Si ya no puedes entrar de ninguna manera, escribe a ', { email: CONTACT_EMAIL }, ' desde la dirección de correo de tu cuenta e indica tu apodo.'] },
      ],
    },
    {
      title: 'Qué se borra',
      blocks: [
        {
          list: [
            'tu cuenta de acceso: dirección de correo y contraseña, o el vínculo con tu cuenta de Google;',
            'tu apodo, que vuelve a quedar disponible;',
            'todos tus resultados en las clasificaciones.',
          ],
        },
        p('Todo desaparece de inmediato y para siempre de la aplicación y de las clasificaciones. En Google, que aloja los datos, el borrado de la cuenta de acceso puede tardar hasta 180 días, copias de seguridad incluidas, y las direcciones IP de acceso se conservan unas semanas.'),
      ],
    },
    {
      title: 'Qué se conserva',
      blocks: [
        p('Tus récords y tus preguntas dominadas se quedan en tu dispositivo: no están vinculados a tu cuenta. Para borrarlos, elimina los datos del sitio web o de la aplicación en los ajustes de tu dispositivo.'),
      ],
    },
  ],
};

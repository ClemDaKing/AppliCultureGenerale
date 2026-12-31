// Confidentialité et mentions légales, en espagnol. À tenir à jour avec la version française, qui fait référence.
import { CONTACT_EMAIL } from '../../contact';
import type { PrivacyBlock, PrivacyTexts } from '../fr/privacy';

const p = (s: string): PrivacyBlock => ({ text: [s] });

export const privacy: PrivacyTexts = {
  back: '← Volver',
  title: 'Privacidad',
  sections: [
    {
      title: 'Sin cuenta',
      blocks: [
        p('El juego funciona sin cuenta: tus récords, tus preguntas dominadas o por repasar, la partida en curso, el último tema abierto y tu idioma se guardan únicamente en tu dispositivo. No hay publicidad, ni medición de audiencia, ni rastreadores; por eso no hay aviso de cookies.'),
        p('Los tipos de letra proceden de Google Fonts y las clasificaciones de Firebase, dos servicios de Google: Google recibe tu dirección IP cuando se cargan.'),
      ],
    },
    {
      title: 'Con una cuenta',
      blocks: [
        p('La cuenta solo sirve para las clasificaciones en línea. Se conservan:'),
        {
          list: [
            'tu dirección de correo, o la dirección, el nombre y la foto de tu cuenta de Google, para que puedas iniciar sesión. Nada de esto se muestra a los demás jugadores;',
            'tu apodo, visible para todos en las clasificaciones;',
            'tus resultados clasificados: puntuación, número de preguntas, duración y fecha;',
            'la fecha de creación de tu apodo y el inicio de la partida clasificada en curso.',
          ],
        },
        p('Estos datos están alojados en Google (Firebase): los resultados en Francia (París) y las cuentas de acceso en Google, lo que puede implicar una transferencia fuera de la Unión Europea con las garantías de Google. Solo sirven para mostrar las clasificaciones, un servicio que solicitas al crear una cuenta, y no se venden ni se comparten.'),
        p('Se conservan hasta que eliminas tu cuenta, algo que puedes hacer en cualquier momento desde la página “Cuenta”: todo desaparece de inmediato de la aplicación y de las clasificaciones. En Google, el borrado de la cuenta de acceso puede tardar hasta 180 días, copias de seguridad incluidas, y las direcciones IP de acceso se conservan unas semanas. Puedes cambiar de apodo mientras no tengas ningún resultado clasificado; después es definitivo y solo desaparece con la cuenta. Las cuentas están reservadas a personas de 15 años o más.'),
        { text: ['Para ejercer tus derechos (acceso, rectificación, supresión, oposición) o hacer una pregunta, escribe a ', { email: CONTACT_EMAIL }, '. También puedes reclamar ante la CNIL, la autoridad francesa de protección de datos (cnil.fr).'] },
      ],
    },
    {
      title: 'Aviso legal',
      blocks: [
        { text: ['Curioquiz, sitio web y aplicación: proyecto personal, no comercial. Contacto: ', { email: CONTACT_EMAIL }, '. Código fuente: ', { link: 'página del proyecto en GitHub' }, '.'] },
        p('Alojamiento del sitio: GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Estados Unidos.'),
        p('Datos de la cuenta: Firebase, Google.'),
      ],
    },
  ],
};

// Textes espagnols du moteur.
import type { EngineTexts } from '../texts';

export const engine: EngineTexts = {
  cheers: ['¡Muy bien!', '¡Exacto!', '¡Perfecto!', '¡Bien visto!', '¡Sí!'],
  wrong: 'No es eso…',
  streak: (n) => `¡${n} seguidas!`,
  end: {
    perfect: '¡Sin fallos! Lo sabes todo.',
    great: 'Muy bien, te queda poco por repasar.',
    good: '¡No está mal! Repite tus fallos para mejorar.',
    poor: 'Se aprende practicando: repite tus fallos.',
  },
  settings: {
    questions: (n) => `${n} preguntas`,
    allQuestions: 'todas las preguntas',
    world: 'el mundo entero',
    allElements: 'todos los elementos',
    firstElements: (n) => `los ${n} primeros elementos`,
    films: { all: 'todas las películas', fr: 'películas francesas', etranger: 'películas no francesas', primes: 'películas premiadas' },
  },
  styles: { qcm: '4 opciones', type: 'respuesta escrita' },
  allOf: (n) => `Todas (${n})`,
  review: 'Para repasar',
  unranked: {
    review: 'Una partida “Para repasar” no cuenta para el récord ni para la clasificación.',
    replay: 'Repetir los fallos no cuenta para la clasificación.',
    resumed: 'Partida reanudada: cuenta para tu récord, pero no para la clasificación.',
    settings: 'Partida sin clasificar: solo los ajustes predeterminados del tema cuentan para la clasificación.',
    count: 'Partida sin clasificar: no hay clasificación para este número de preguntas.',
  },
  pseudo: {
    short: (min) => `El apodo debe tener al menos ${min} letras o cifras.`,
    long: (max) => `El apodo no puede superar los ${max} caracteres.`,
    chars: 'El apodo solo puede contener letras, cifras, espacios, “-” y “_”.',
    forbidden: 'Este apodo no está permitido. Elige otro.',
  },
  errors: {
    'offline': 'No hay conexión a internet. Inténtalo más tarde.',
    'wrong-credentials': 'Correo o contraseña incorrectos.',
    'email-in-use': 'Ya existe una cuenta con este correo. Inicia sesión.',
    'invalid-email': 'Esta dirección de correo no es válida.',
    'weak-password': 'Contraseña demasiado débil: usa al menos 8 caracteres.',
    'too-many-requests': 'Demasiados intentos. Espera unos minutos.',
    'popup-closed': 'La ventana de inicio de sesión se cerró antes de terminar.',
    'popup-blocked': 'El navegador ha bloqueado la ventana de inicio de sesión. Permítela o usa tu correo.',
    'requires-recent-login': 'Por seguridad, vuelve a iniciar sesión antes de eliminar tu cuenta.',
    'pseudo-taken': 'Este apodo ya está en uso.',
    'pseudo-locked': 'Tu apodo es definitivo desde tu primer resultado clasificado.',
    'refused': 'El servidor ha rechazado este resultado.',
    'unknown': 'Se ha producido un error. Inténtalo de nuevo.',
  },
};

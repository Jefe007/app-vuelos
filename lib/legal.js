// BORRADOR de textos legales (términos, privacidad, reembolsos). Revisarlos antes de poner LEGAL_REVIEWED = true en config.js.
// Datos de la empresa ya completos (To Bles LLC, San Cristóbal, Táchira, Venezuela; ley de Venezuela).
// Cada sección: [título, párrafo, párrafo...]. Un párrafo que es un array se muestra como lista.
import { BRAND, CONTACT_EMAIL, PRICES } from './config.js';

const P = PRICES;

export const LEGAL = {
  terms: {
    en: {
      title: `Terms of Service | ${BRAND}`, h1: 'Terms of Service',
      description: `The terms for using ${BRAND} and ordering a temporary flight reservation with a PNR.`,
      sections: [
        ['Who we are', `${BRAND} ("we") is operated by To Bles LLC, San Cristóbal, Táchira, Venezuela. You can reach us at ${CONTACT_EMAIL}.`],
        ['What we sell', 'We make a real, temporary flight reservation in an airline booking system on your behalf and send you its booking code (PNR). It is a reservation, not an issued ticket: you cannot fly with it, and it cancels on its own after about 48 hours unless you chose to activate it on a later date.', 'Acceptance of the reservation as proof of onward travel or for a visa application is always decided by the airline, immigration officers or the consulate. We do not guarantee that they will accept it.'],
        ['Your responsibilities', ['Give the names exactly as they appear on the passport, plus correct dates of birth and contact details.', 'Check the official entry and visa requirements of your destination.', 'Use the reservation only for lawful purposes. Do not alter it or present it as a paid ticket.']],
        ['Prices and payment', `Prices are shown in US dollars per passenger before you pay: one way $${P.oneWay}, round trip $${P.roundTrip}, activate later +$${P.later}, flexible change +$${P.flex}. Payment is processed by Stripe. We never see or store your full card details.`],
        ['Delivery', 'We usually send the reservation by email shortly after payment. If the airline system does not let us create it, we tell you and refund you in full.'],
        ['Refunds', 'See our Refund Policy.'],
        ['Liability', `To the extent the law allows, our total liability for an order is limited to the amount you paid for it. We are not responsible for decisions by airlines, immigration authorities or consulates, or for costs that follow from them.`],
        ['Changes to these terms', 'We may update these terms. The version that applies is the one published when you place your order.'],
        ['Law', 'These terms are governed by the laws of the Bolivarian Republic of Venezuela.'],
      ],
    },
    es: {
      title: `Términos del servicio | ${BRAND}`, h1: 'Términos del servicio',
      description: `Las condiciones para usar ${BRAND} y pedir una reserva de vuelo temporal con PNR.`,
      sections: [
        ['Quiénes somos', `${BRAND} ("nosotros") lo opera To Bles LLC, San Cristóbal, Táchira, Venezuela. Puedes escribirnos a ${CONTACT_EMAIL}.`],
        ['Qué vendemos', 'Hacemos en tu nombre una reserva de vuelo real y temporal en el sistema de reservas de una aerolínea y te enviamos su código (PNR). Es una reserva, no un boleto emitido: no sirve para volar y se cancela sola a las 48 horas aproximadamente, salvo que hayas elegido activarla en una fecha posterior.', 'Que la reserva se acepte como prueba de salida o para una visa lo decide siempre la aerolínea, migración o el consulado. No garantizamos que la acepten.'],
        ['Tus responsabilidades', ['Escribir los nombres exactamente como aparecen en el pasaporte, y fechas de nacimiento y datos de contacto correctos.', 'Revisar los requisitos oficiales de entrada y visa de tu destino.', 'Usar la reserva solo para fines legales. No modificarla ni presentarla como un boleto pagado.']],
        ['Precios y pago', `Los precios se muestran en dólares estadounidenses por pasajero antes de pagar: solo ida $${P.oneWay}, ida y vuelta $${P.roundTrip}, activar más tarde +$${P.later}, cambio flexible +$${P.flex}. El pago lo procesa Stripe. Nunca vemos ni guardamos los datos completos de tu tarjeta.`],
        ['Entrega', 'Normalmente enviamos la reserva por correo poco después del pago. Si el sistema de la aerolínea no nos deja crearla, te avisamos y te devolvemos todo el dinero.'],
        ['Reembolsos', 'Consulta nuestra Política de reembolsos.'],
        ['Responsabilidad', 'En la medida que lo permita la ley, nuestra responsabilidad total por un pedido se limita a lo que pagaste por él. No respondemos por las decisiones de aerolíneas, autoridades migratorias o consulados, ni por los costos que se deriven de ellas.'],
        ['Cambios en estos términos', 'Podemos actualizar estos términos. Se aplica la versión publicada cuando haces tu pedido.'],
        ['Ley aplicable', 'Estos términos se rigen por las leyes de la República Bolivariana de Venezuela.'],
      ],
    },
  },

  privacy: {
    en: {
      title: `Privacy Policy | ${BRAND}`, h1: 'Privacy Policy',
      description: `What personal data ${BRAND} collects, why, who it is shared with and how long it is kept.`,
      sections: [
        ['Who is responsible', `To Bles LLC, San Cristóbal, Táchira, Venezuela, is responsible for your data. Contact: ${CONTACT_EMAIL}.`],
        ['What we collect', ['For each passenger: first and last names, date of birth, sex and nationality, as the airline requires them.', 'Your email and phone number, to send you the reservation and contact you about it.', 'Your route, dates and the options you chose.', 'Payment status from Stripe. We do not receive your full card number.']],
        ['Why we use it', 'Only to create and deliver your reservation, send related emails (confirmation, PNR, expiry reminder), give support and meet legal and accounting duties. We do not sell your data or use it for advertising.'],
        ['Who we share it with', ['The airline booking platform we use to create the reservation (Duffel) and the airline itself.', 'Stripe, to process the payment.', 'Resend, to send emails.', 'Vercel, which hosts the website.'], 'These providers may process data outside your country, with the safeguards their own terms provide.'],
        ['How long we keep it', 'We keep order and payment records for as long as tax and accounting laws require. Passenger details are kept only as long as needed to deliver the order and handle support or refunds, and for no more than 12 months after the reservation expires.'],
        ['Your rights', `You can ask to access, correct or delete your data, or object to its use, by writing to ${CONTACT_EMAIL}. You can also complain to your data protection authority.`],
        ['Cookies', 'We only use a cookie to remember your language, and the browser\'s session storage to keep your order form if you leave the payment page. No advertising or tracking cookies.'],
      ],
    },
    es: {
      title: `Política de privacidad | ${BRAND}`, h1: 'Política de privacidad',
      description: `Qué datos personales recoge ${BRAND}, para qué, con quién los comparte y cuánto tiempo los guarda.`,
      sections: [
        ['Responsable', `To Bles LLC, San Cristóbal, Táchira, Venezuela, es responsable de tus datos. Contacto: ${CONTACT_EMAIL}.`],
        ['Qué datos recogemos', ['De cada pasajero: nombres y apellidos, fecha de nacimiento, sexo y nacionalidad, porque la aerolínea los exige.', 'Tu correo y teléfono, para enviarte la reserva y contactarte sobre ella.', 'Tu ruta, fechas y las opciones que elegiste.', 'El estado del pago, que nos da Stripe. No recibimos el número completo de tu tarjeta.']],
        ['Para qué los usamos', 'Solo para crear y entregar tu reserva, enviarte los correos relacionados (confirmación, PNR, aviso de vencimiento), darte soporte y cumplir obligaciones legales y contables. No vendemos tus datos ni los usamos para publicidad.'],
        ['Con quién los compartimos', ['La plataforma de reservas aéreas con la que creamos la reserva (Duffel) y la propia aerolínea.', 'Stripe, para procesar el pago.', 'Resend, para enviar los correos.', 'Vercel, que aloja la web.'], 'Estos proveedores pueden tratar datos fuera de tu país, con las garantías que prevén sus propias condiciones.'],
        ['Cuánto tiempo los guardamos', 'Guardamos los registros del pedido y del pago durante el plazo que exigen las leyes tributarias y contables. Los datos de los pasajeros los guardamos solo mientras hacen falta para entregar el pedido y atender soporte o reembolsos, y nunca más de 12 meses después de que venza la reserva.'],
        ['Tus derechos', `Puedes pedir acceso, corrección o borrado de tus datos, u oponerte a su uso, escribiendo a ${CONTACT_EMAIL}. También puedes reclamar ante la autoridad de protección de datos de tu país.`],
        ['Cookies', 'Solo usamos una cookie para recordar tu idioma y el almacenamiento de sesión del navegador para no perder tu formulario si sales de la página de pago. No hay cookies de publicidad ni de seguimiento.'],
      ],
    },
  },

  refunds: {
    en: {
      title: `Refund Policy | ${BRAND}`, h1: 'Refund Policy',
      description: `When ${BRAND} refunds an order for a temporary flight reservation, and how to ask for it.`,
      sections: [
        ['Full refund', ['If we cannot create the reservation in the airline system.', 'If the PNR we send cannot be verified on the airline website while it is valid.', 'If you were charged twice for the same order.']],
        ['No refund', ['After the reservation has been delivered and can be verified, because the service has been provided.', 'If an airline, immigration officer or consulate decides not to accept it.', 'If the names or details you gave were wrong. Use the flexible change option if you need to correct them.']],
        ['How to ask', `Write to ${CONTACT_EMAIL} with your order number and, if possible, a screenshot of the airline website. We answer within 2 business days and refund to the same payment method. Your bank may take 5 to 10 days to show it.`],
      ],
    },
    es: {
      title: `Política de reembolsos | ${BRAND}`, h1: 'Política de reembolsos',
      description: `Cuándo ${BRAND} reembolsa un pedido de reserva de vuelo temporal y cómo pedirlo.`,
      sections: [
        ['Reembolso total', ['Si no podemos crear la reserva en el sistema de la aerolínea.', 'Si el PNR que te enviamos no se puede verificar en la web de la aerolínea mientras está vigente.', 'Si te cobramos dos veces el mismo pedido.']],
        ['Sin reembolso', ['Después de entregar una reserva que se puede verificar, porque el servicio ya se prestó.', 'Si una aerolínea, migración o un consulado decide no aceptarla.', 'Si los nombres o datos que diste estaban mal. Usa el cambio flexible si necesitas corregirlos.']],
        ['Cómo pedirlo', `Escribe a ${CONTACT_EMAIL} con tu número de pedido y, si puedes, una captura de la web de la aerolínea. Respondemos en 2 días hábiles y devolvemos al mismo medio de pago. Tu banco puede tardar de 5 a 10 días en reflejarlo.`],
      ],
    },
  },
};

export const LEGAL_PAGES = Object.keys(LEGAL);

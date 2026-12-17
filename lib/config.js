// Precios en USD. Cámbialos aquí: el servidor los usa para cobrar, nunca confía en el navegador.
export const BRAND = 'OnwardTicketNow';
export const LEGAL_NAME = 'To Bless'; // empresa que opera la marca (textos legales y schema.org)
// Dominio canónico (SEO, enlaces de los correos). SITE_URL en Vercel debería ser igual a este.
export const CANONICAL = 'https://www.onwardticketnow.com';
// Buzón público (ImprovMX lo reenvía al correo del dueño). No poner aquí correos personales.
export const CONTACT_EMAIL = 'support@onwardticketnow.com';
// Textos legales: mientras sea false, las páginas muestran 'Borrador' y llevan noindex (ni sitemap ni llms.txt).
export const LEGAL_REVIEWED = false;
export const LEGAL_UPDATED = '2026-11-30';
// Fecha del último cambio real de la portada y el pedido (va al sitemap como lastmod).
export const SITE_UPDATED = '2026-11-30';
// Interruptor de ventas. Con false, la web muestra 'reservas pausadas' y /api/checkout no deja pagar.
// Mantener en false mientras Duffel (o Stripe) siga en modo prueba: un pago real recibiría un PNR de prueba.
export const BOOKINGS_OPEN = false;
export const PRICES = { oneWay: 14, roundTrip: 21, later: 2, flex: 7 };
export const MAX_PAX = 4;

export function calcTotal({ round, pax, later, flex }) {
  const n = Math.min(Math.max(parseInt(pax, 10) || 1, 1), MAX_PAX);
  const base = round ? PRICES.roundTrip : PRICES.oneWay;
  return (base + (later ? PRICES.later : 0) + (flex ? PRICES.flex : 0)) * n;
}

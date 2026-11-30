// Precios en USD. Cámbialos aquí: el servidor los usa para cobrar, nunca confía en el navegador.
export const BRAND = 'OnwardTicketNow';
// Dominio canónico (SEO, enlaces de los correos). SITE_URL en Vercel debería ser igual a este.
export const CANONICAL = 'https://www.onwardticketnow.com';
export const CONTACT_EMAIL = 'hola@example.com'; // TODO: correo real del dominio (p. ej. support@onwardticketnow.com)
export const PRICES = { oneWay: 14, roundTrip: 21, later: 2, flex: 7 };
export const MAX_PAX = 4;

export function calcTotal({ round, pax, later, flex }) {
  const n = Math.min(Math.max(parseInt(pax, 10) || 1, 1), MAX_PAX);
  const base = round ? PRICES.roundTrip : PRICES.oneWay;
  return (base + (later ? PRICES.later : 0) + (flex ? PRICES.flex : 0)) * n;
}

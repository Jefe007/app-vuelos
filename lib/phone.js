import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

// Teléfono internacional real → E.164 (+584141234567), o null si no es un número válido.
// Exige el código de país: sin "+" no se puede saber de qué país es (0414… o 414… son ambiguos).
// Duffel y las aerolíneas rechazan números que no existen, así que se valida con las reglas de cada país.
export function normalizePhone(s) {
  let t = String(s || '').trim().replace(/[^\d+]/g, '');
  if (t.startsWith('00')) t = `+${t.slice(2)}`;
  if (!t.startsWith('+')) return null;
  const n = parsePhoneNumberFromString(t);
  return n && n.isValid() ? n.number : null;
}

export const PHONE_HINT = 'Escribe tu teléfono con + y el código de país, por ejemplo +58 414 123 4567.';

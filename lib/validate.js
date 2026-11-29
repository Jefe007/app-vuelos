// Validación compartida por el servidor. Nunca confiar en lo que manda el navegador.
import { MAX_PAX } from './config.js';

export const clean = (v, n = 60) => String(v ?? '').replace(/[\u0000-\u001F\u007F<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
export const isEmail = (v) => typeof v === 'string' && v.length <= 80 && /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/.test(v);

const DAY = 86400000;
const todayUTC = () => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const ms = (v) => Date.parse(`${v}T00:00:00Z`);

// Devuelve { order } o { error }
export function parseOrder(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'Solicitud inválida.' };
  const pax = Math.min(Math.max(parseInt(b.pax, 10) || 1, 1), MAX_PAX);
  const round = b.round === true, later = b.later === true, flex = b.flex === true;
  const from = clean(b.from), to = clean(b.to), email = clean(b.email, 80).toLowerCase(), wa = clean(b.wa, 25).replace(/[^\d+\s()-]/g, '');
  const people = (Array.isArray(b.people) ? b.people : []).slice(0, pax).map((p) => ({
    first: clean(p?.first, 40).replace(/\|/g, ' '), last: clean(p?.last, 40).replace(/\|/g, ' '), nat: clean(p?.nat, 30).replace(/\|/g, ' '),
    born: isDate(p?.born) ? p.born : '', gender: p?.gender === 'm' || p?.gender === 'f' ? p.gender : '',
  }));

  if (!from || !to || !isDate(b.dep) || (round && !isDate(b.ret)) || (later && !isDate(b.act))) return { error: 'Faltan datos de la ruta.' };
  // Fechas razonables: no en el pasado (1 día de margen por zonas horarias) ni a más de un año.
  const min = todayUTC() - DAY, max = todayUTC() + 366 * DAY;
  const inRange = (v) => ms(v) >= min && ms(v) <= max;
  if (!inRange(b.dep) || (round && (!inRange(b.ret) || ms(b.ret) < ms(b.dep))) || (later && (!inRange(b.act) || ms(b.act) > ms(b.dep)))) {
    return { error: 'Revisa las fechas del viaje.' };
  }
  if (people.length !== pax || people.some((p) => !p.first || !p.last || !p.nat || !p.born || !p.gender)) return { error: 'Faltan datos de los pasajeros.' };
  // Fecha de nacimiento: en el pasado y no más de 120 años atrás.
  if (people.some((p) => ms(p.born) > todayUTC() || ms(p.born) < todayUTC() - 120 * 366 * DAY)) return { error: 'Revisa la fecha de nacimiento.' };
  // La aerolínea exige teléfono en formato internacional.
  const phone = wa.replace(/[^\d+]/g, '');
  if (!/^\+?[1-9]\d{6,14}$/.test(phone)) return { error: 'Escribe un teléfono con código de país, por ejemplo +58 412 000 0000.' };
  if (!isEmail(email)) return { error: 'Correo inválido.' };
  if (b.terms !== true) return { error: 'Debes aceptar las condiciones.' };

  return { order: { round, later, flex, pax, from, to, email, wa: phone.startsWith('+') ? phone : `+${phone}`, people, dep: b.dep, ret: round ? b.ret : '', act: later ? b.act : '' } };
}

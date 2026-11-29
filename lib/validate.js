// Validación compartida por el servidor. Nunca confiar en lo que manda el navegador.
import { MAX_PAX } from './config.js';
import { normalizePhone } from './phone.js';
import { getDict } from './i18n/index.js';

export const clean = (v, n = 60) => String(v ?? '').replace(/[\u0000-\u001F\u007F<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
export const isEmail = (v) => typeof v === 'string' && v.length <= 80 && /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/.test(v);

const DAY = 86400000;
const todayUTC = () => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const ms = (v) => Date.parse(`${v}T00:00:00Z`);

// Devuelve { order } o { error } (mensaje en el idioma del pedido)
export function parseOrder(b, lang) {
  const E = getDict(lang).errors;
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: E.invalid };
  const pax = Math.min(Math.max(parseInt(b.pax, 10) || 1, 1), MAX_PAX);
  const round = b.round === true, later = b.later === true, flex = b.flex === true;
  const from = clean(b.from), to = clean(b.to), email = clean(b.email, 80).toLowerCase(), wa = clean(b.wa, 25).replace(/[^\d+\s()-]/g, '');
  const people = (Array.isArray(b.people) ? b.people : []).slice(0, pax).map((p) => ({
    first: clean(p?.first, 40).replace(/\|/g, ' '), last: clean(p?.last, 40).replace(/\|/g, ' '), nat: clean(p?.nat, 30).replace(/\|/g, ' '),
    born: isDate(p?.born) ? p.born : '', gender: p?.gender === 'm' || p?.gender === 'f' ? p.gender : '',
  }));

  if (!from || !to || !isDate(b.dep) || (round && !isDate(b.ret)) || (later && !isDate(b.act))) return { error: E.route };
  // Fechas razonables: no en el pasado (1 día de margen por zonas horarias) ni a más de un año.
  const min = todayUTC() - DAY, max = todayUTC() + 366 * DAY;
  const inRange = (v) => ms(v) >= min && ms(v) <= max;
  if (!inRange(b.dep) || (round && (!inRange(b.ret) || ms(b.ret) < ms(b.dep))) || (later && (!inRange(b.act) || ms(b.act) > ms(b.dep)))) {
    return { error: E.dates };
  }
  if (people.length !== pax || people.some((p) => !p.first || !p.last || !p.nat || !p.born || !p.gender)) return { error: E.pax };
  // Fecha de nacimiento: en el pasado y no más de 120 años atrás.
  if (people.some((p) => ms(p.born) > todayUTC() || ms(p.born) < todayUTC() - 120 * 366 * DAY)) return { error: E.born };
  // La aerolínea exige teléfono en formato internacional.
  const phone = normalizePhone(wa);
  if (!phone) return { error: E.phone };
  if (!isEmail(email)) return { error: E.email };
  if (b.terms !== true) return { error: E.terms };

  return { order: { round, later, flex, pax, from, to, email, wa: phone, people, dep: b.dep, ret: round ? b.ret : '', act: later ? b.act : '' } };
}

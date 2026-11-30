// Integración con la API de Duffel (v2), solo en el servidor. El token nunca llega al navegador.
// Variable de entorno: DUFFEL_ACCESS_TOKEN (duffel_test_… en pruebas, duffel_live_… en producción).
//
// Flujo de una reserva:
//   1. resolvePlace("Bangkok (BKK)") → "BKK"        (GET  /places/suggestions)
//   2. findHoldOffer(...)          → oferta más barata que se pueda reservar sin pagar
//                                    (POST /air/offer_requests, payment_requirements.requires_instant_payment === false)
//   3. createHoldOrder(...)        → orden tipo "hold" con PNR real (booking_reference)  (POST /air/orders)
//   La orden hold vence sola en payment_requirements.payment_required_by si no se paga.
//
// Nunca se inventa un PNR: si algo falla se avisa al equipo para hacerlo a mano o reembolsar.

import { normalizePhone } from './phone.js';
import { englishName } from './place-aliases.js';

const API = 'https://api.duffel.com';

export const duffelEnabled = () => !!process.env.DUFFEL_ACCESS_TOKEN;
export const isTestToken = () => (process.env.DUFFEL_ACCESS_TOKEN || '').startsWith('duffel_test_');

export class DuffelError extends Error {
  constructor(message, { status, code } = {}) { super(message); this.status = status; this.code = code; }
}

async function call(path, { method = 'GET', body, timeoutMs = 30000 } = {}) {
  const token = process.env.DUFFEL_ACCESS_TOKEN;
  if (!token) throw new DuffelError('Falta DUFFEL_ACCESS_TOKEN', { code: 'no_token' });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(API + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Duffel-Version': 'v2', Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body ? JSON.stringify({ data: body }) : undefined,
      signal: ctrl.signal,
      cache: 'no-store',
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = json?.errors?.[0] || {};
      throw new DuffelError(`Duffel ${r.status}: ${e.title || ''} ${e.message || ''}`.trim(), { status: r.status, code: e.code });
    }
    return json.data;
  } catch (e) {
    if (e.name === 'AbortError') throw new DuffelError('Duffel no respondió a tiempo', { code: 'timeout' });
    throw e;
  } finally { clearTimeout(timer); }
}

// ---------- Lugares ----------
export async function searchPlaces(query) {
  const q = String(query || '').trim().slice(0, 40);
  if (q.length < 2) return [];
  const data = await call(`/places/suggestions?query=${encodeURIComponent(q)}`, { timeoutMs: 8000 });
  return (data || [])
    .filter((p) => p.iata_code && (p.type === 'airport' || p.type === 'city'))
    .slice(0, 8)
    .map((p) => ({
      code: p.iata_code,
      type: p.type,
      name: p.name,
      city: p.city_name || p.city?.name || (p.type === 'city' ? p.name : ''),
      country: p.iata_country_code || '',
      label: `${p.type === 'airport' ? (p.city_name || p.name) : p.name} (${p.iata_code})`,
    }));
}

// "Bangkok (BKK)" o "bkk" → "BKK". Si no hay código, se busca en Duffel y se toma la primera coincidencia.
export async function resolvePlace(text) {
  const t = String(text || '').trim();
  const m = t.match(/\(([A-Za-z]{3})\)\s*$/) || t.match(/^([A-Za-z]{3})$/);
  if (m) return m[1].toUpperCase();
  // "Londres" → se busca como "london" (Duffel solo entiende inglés).
  const found = await searchPlaces(englishName(t) || t);
  return found[0]?.code || null;
}

// ---------- Pasajeros ----------
export function ageOn(bornOn, onDate) {
  const [by, bm, bd] = bornOn.split('-').map(Number);
  const [ty, tm, td] = onDate.split('-').map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}
const titleFor = (gender, age) => (age < 12 ? (gender === 'm' ? 'mr' : 'miss') : gender === 'm' ? 'mr' : 'ms');

// Duffel solo acepta letras latinas básicas en los nombres: "José Peña" → "Jose Pena".
export const asciiName = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z\s'-]/g, '').replace(/\s+/g, ' ').trim();

// Teléfono en formato E.164 (+584120000000). Duffel lo exige.
export const e164 = normalizePhone;

// ---------- Ofertas ----------
// Busca ofertas y devuelve la más barata que permita reservar sin pagar (hold).
export async function findHoldOffer({ origin, destination, dep, ret, people }) {
  const slices = [{ origin, destination, departure_date: dep }];
  if (ret) slices.push({ origin: destination, destination: origin, departure_date: ret });
  const passengers = people.map((p) => ({ age: Math.max(0, ageOn(p.born, dep)) }));

  const req = await call('/air/offer_requests?return_offers=true&supplier_timeout=20000', {
    method: 'POST',
    body: { slices, passengers, cabin_class: 'economy', max_connections: 1 },
    timeoutMs: 45000,
  });
  const offers = (req.offers || [])
    .filter((o) => o.payment_requirements?.requires_instant_payment === false)
    .filter((o) => !o.expires_at || Date.parse(o.expires_at) > Date.now() + 60_000)
    .sort((a, b) => Number(a.total_amount) - Number(b.total_amount));
  if (!offers.length) throw new DuffelError('No hay ofertas que se puedan reservar sin pagar para esa ruta y fecha', { code: 'no_hold_offers' });
  // Los ids de pasajero vienen en la oferta (mismo orden en que se pidieron).
  return { offer: offers[0], passengerIds: (offers[0].passengers || req.passengers).map((p) => p.id), offerCount: offers.length };
}

// ---------- Orden hold ----------
export async function createHoldOrder({ offer, passengerIds, people, email, phone, metadata }) {
  const passengers = people.map((p, i) => {
    const age = ageOn(p.born, offer.slices?.[0]?.segments?.[0]?.departing_at?.slice(0, 10) || new Date().toISOString().slice(0, 10));
    return {
      id: passengerIds[i],
      title: titleFor(p.gender, age),
      gender: p.gender,
      given_name: asciiName(p.first),
      family_name: asciiName(p.last),
      born_on: p.born,
      email,
      phone_number: phone,
    };
  });
  const order = await call('/air/orders', {
    method: 'POST',
    body: { type: 'hold', selected_offers: [offer.id], passengers, metadata },
    timeoutMs: 45000,
  });
  if (!order?.booking_reference) throw new DuffelError('Duffel no devolvió código de reserva', { code: 'no_pnr' });
  const seg = order.slices?.[0]?.segments?.[0];
  return {
    itinerary: itineraryFrom(order),
    passengers: (order.passengers || []).map((p) => ({ first: p.given_name || '', last: p.family_name || '', title: p.title || '' })),
    id: order.id,
    pnr: order.booking_reference,
    airline: order.owner?.name || seg?.operating_carrier?.name || '',
    airlineCode: order.owner?.iata_code || '',
    expiresAt: order.payment_status?.payment_required_by || offer.payment_requirements?.payment_required_by || null,
    flight: seg ? `${seg.marketing_carrier?.iata_code || ''}${seg.marketing_carrier_flight_number || ''}` : '',
    departingAt: seg?.departing_at || '',
  };
}

// Itinerario legible (para el PDF), solo con datos reales que devuelve Duffel.
// Las horas de Duffel son locales de cada aeropuerto ("2026-12-09T23:30:00"), sin zona: se muestran tal cual.
const place = (p, terminal) => ({ code: p?.iata_code || '', city: p?.city_name || p?.city?.name || p?.name || '', country: p?.iata_country_code || '', name: p?.name || '', terminal: terminal || '' });
export function itineraryFrom(order) {
  return (order?.slices || []).map((sl) => ({
    origin: place(sl.origin), destination: place(sl.destination),
    segments: (sl.segments || []).map((s) => ({
      from: place(s.origin, s.origin_terminal), to: place(s.destination, s.destination_terminal),
      dep: s.departing_at || '', arr: s.arriving_at || '', duration: s.duration || '',
      flight: `${s.marketing_carrier?.iata_code || ''} ${s.marketing_carrier_flight_number || ''}`.trim(),
      carrier: s.marketing_carrier?.name || '',
      operatedBy: s.operating_carrier?.name && s.operating_carrier.name !== s.marketing_carrier?.name ? s.operating_carrier.name : '',
      aircraft: s.aircraft?.name || '',
      cabin: s.passengers?.[0]?.cabin_class_marketing_name || s.passengers?.[0]?.cabin_class || '',
      distanceKm: Number(s.distance) || 0,
      stops: (s.stops || []).length,
    })),
  }));
}

// Cancelar una orden hold antes de que venza (por ejemplo, si el cliente pide reembolso).
export async function cancelOrder(orderId) {
  const c = await call('/air/order_cancellations', { method: 'POST', body: { order_id: orderId } });
  return call(`/air/order_cancellations/${encodeURIComponent(c.id)}/actions/confirm`, { method: 'POST' });
}

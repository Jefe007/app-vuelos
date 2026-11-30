// Pruebas de la integración con Duffel usando respuestas simuladas (no llama a la API real).
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { findHoldOffer, createHoldOrder, resolvePlace, asciiName, e164, ageOn } from '../lib/duffel.js';
import { fulfillOrder } from '../lib/fulfill.js';

const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
let calls, routes, realFetch;
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  calls = []; routes = [];
  realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const body = init.body && typeof init.body === 'string' && init.body.startsWith('{') ? JSON.parse(init.body) : init.body?.toString?.();
    calls.push({ url: String(url), method: init.method || 'GET', headers: init.headers || {}, body });
    for (const [match, fn] of routes) if (match(String(url), init.method || 'GET')) return fn(String(url), body);
    return reply(404, { errors: [{ title: 'sin simular', message: String(url) }] });
  };
  Object.assign(process.env, { DUFFEL_ACCESS_TOKEN: 'duffel_test_x', STRIPE_SECRET_KEY: 'sk_test_x', RESEND_API_KEY: 're_x', EMAIL_FROM: 'VP <r@ejemplo.com>', ORDER_NOTIFY_EMAIL: 'yo@ejemplo.com' });
});
afterEach(() => {
  globalThis.fetch = realFetch;
  for (const k of ['DUFFEL_ACCESS_TOKEN', 'STRIPE_SECRET_KEY', 'RESEND_API_KEY', 'EMAIL_FROM', 'ORDER_NOTIFY_EMAIL']) delete process.env[k];
});

const offers = [
  { id: 'off_caro', total_amount: '300.00', payment_requirements: { requires_instant_payment: false, payment_required_by: '2030-01-01T00:00:00Z' }, passengers: [{ id: 'pas_1' }] },
  { id: 'off_pago_inmediato', total_amount: '50.00', payment_requirements: { requires_instant_payment: true }, passengers: [{ id: 'pas_1' }] },
  { id: 'off_barato', total_amount: '120.00', payment_requirements: { requires_instant_payment: false, payment_required_by: '2030-01-01T00:00:00Z' }, passengers: [{ id: 'pas_1' }] },
];
const offerRoute = [(u, m) => u.includes('/air/offer_requests') && m === 'POST', () => reply(201, { data: { passengers: [{ id: 'pas_1' }], offers } })];
const orderRoute = [(u, m) => u.endsWith('/air/orders') && m === 'POST', () => reply(201, { data: { id: 'ord_1', booking_reference: 'RZPNX8', owner: { name: 'Duffel Airways', iata_code: 'ZZ' }, payment_status: { payment_required_by: new Date(Date.now() + 48 * 3600e3).toISOString() }, slices: [{ segments: [{ departing_at: `${day(5)}T10:00:00`, marketing_carrier: { iata_code: 'ZZ' }, marketing_carrier_flight_number: '123' }] }] } })];

test('utilidades: nombres ASCII, teléfono E.164 y edad', () => {
  assert.equal(asciiName('José Peña-Núñez'), 'Jose Pena-Nunez');
  assert.equal(e164('+58 (412) 555-0101'), '+584125550101');
  assert.equal(e164('123'), null);
  assert.equal(e164('+4147261891'), null);
  assert.equal(ageOn('2000-06-15', '2026-06-14'), 25);
  assert.equal(ageOn('2000-06-15', '2026-06-15'), 26);
});

test('resolvePlace usa el código entre paréntesis sin llamar a la API', async () => {
  assert.equal(await resolvePlace('Bangkok (bkk)'), 'BKK');
  assert.equal(calls.length, 0);
  routes.push([(u) => u.includes('/places/suggestions'), () => reply(200, { data: [{ type: 'city', iata_code: 'PTY', name: 'Panamá' }] })]);
  assert.equal(await resolvePlace('Panama'), 'PTY');
});

test('elige la oferta más barata que permite hold (ignora las de pago inmediato)', async () => {
  routes.push(offerRoute);
  const { offer, passengerIds } = await findHoldOffer({ origin: 'BKK', destination: 'SIN', dep: day(5), ret: day(9), people: [{ born: '1992-04-15' }] });
  assert.equal(offer.id, 'off_barato');
  assert.deepEqual(passengerIds, ['pas_1']);
  const req = calls[0];
  assert.equal(req.headers['Duffel-Version'], 'v2');
  assert.equal(req.headers.Authorization, 'Bearer duffel_test_x');
  assert.equal(req.body.data.slices.length, 2);
  assert.equal(req.body.data.passengers[0].age, ageOn('1992-04-15', day(5)));
});

test('sin ofertas con hold → error claro, nunca un PNR inventado', async () => {
  routes.push([(u) => u.includes('/air/offer_requests'), () => reply(201, { data: { offers: [offers[1]] } })]);
  await assert.rejects(() => findHoldOffer({ origin: 'BKK', destination: 'SIN', dep: day(5), people: [{ born: '1992-04-15' }] }), /sin pagar/);
});

test('crea la orden tipo hold con los datos del pasajero', async () => {
  routes.push(orderRoute);
  const r = await createHoldOrder({ offer: { id: 'off_barato', slices: [{ segments: [{ departing_at: `${day(5)}T10:00:00` }] }] }, passengerIds: ['pas_1'], people: [{ first: 'José', last: 'Peña', born: '1992-04-15', gender: 'm' }], email: 'a@b.com', phone: '+584125550101', metadata: { ref: 'X' } });
  assert.equal(r.pnr, 'RZPNX8');
  const d = calls[0].body.data;
  assert.equal(d.type, 'hold');
  assert.deepEqual(d.selected_offers, ['off_barato']);
  assert.equal(d.payments, undefined, 'una orden hold no lleva pago');
  assert.deepEqual(d.passengers[0], { id: 'pas_1', title: 'mr', gender: 'm', given_name: 'Jose', family_name: 'Pena', born_on: '1992-04-15', email: 'a@b.com', phone_number: '+584125550101' });
});

const paidSession = (meta = {}) => ({ id: 'cs_test_abcdefgh12345678', payment_status: 'paid', amount_total: 1400, currency: 'usd', customer_details: { email: 'ana@correo.com' },
  metadata: { tipo: 'solo-ida', desde: 'Bangkok (BKK)', hacia: 'Singapur (SIN)', desde_iata: 'BKK', hacia_iata: 'SIN', salida: day(5), activar: 'inmediato', pasajeros: '1', whatsapp: '+584125550101', pax1: 'Ana | Pérez | Venezolana | 1992-04-15 | f', ...meta } });

test('flujo completo: pago → hold en Duffel → PNR guardado en Stripe → correo con PNR + recordatorio', async () => {
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'GET', () => reply(200, paidSession())]);
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'POST', () => reply(200, {})]);
  routes.push(offerRoute, orderRoute);
  routes.push([(u) => u.includes('api.resend.com'), () => reply(200, { id: 're_1' })]);
  const r = await fulfillOrder('cs_test_abcdefgh12345678');
  assert.equal(r.ok, true);
  assert.equal(r.pnr, 'RZPNX8');
  const stripeUpdates = calls.filter((c) => c.url.includes('api.stripe.com') && c.method === 'POST').map((c) => c.body);
  assert.ok(stripeUpdates.some((b) => b.includes('metadata%5Bpnr%5D=RZPNX8')));
  const mails = calls.filter((c) => c.url.includes('api.resend.com'));
  assert.equal(mails.length, 2);
  assert.match(mails[0].body.subject, /RZPNX8/);
  const [att] = mails[0].body.attachments;
  assert.equal(att.filename, 'reserva-RZPNX8.pdf', 'PDF en el idioma del cliente');
  assert.equal(Buffer.from(att.content, 'base64').subarray(0, 5).toString(), '%PDF-');
  assert.ok(mails[1].body.scheduled_at, 'recordatorio programado');
  assert.equal(mails[1].body.attachments, undefined, 'el recordatorio no lleva PDF');
});

test('no crea una segunda reserva si el pedido ya tiene una', async () => {
  routes.push([(u) => u.includes('api.stripe.com'), () => reply(200, paidSession({ duffel_order: 'ord_1' }))]);
  const r = await fulfillOrder('cs_test_abcdefgh12345678');
  assert.equal(r.skipped, 'already_done');
  assert.ok(!calls.some((c) => c.url.includes('duffel')));
});

test('si Duffel falla, avisa al equipo y no manda PNR al cliente', async () => {
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'GET', () => reply(200, paidSession())]);
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'POST', () => reply(200, {})]);
  routes.push([(u) => u.includes('/air/offer_requests'), () => reply(422, { errors: [{ title: 'Invalid', message: 'ruta no disponible' }] })]);
  routes.push([(u) => u.includes('api.resend.com'), () => reply(200, { id: 're_1' })]);
  const r = await fulfillOrder('cs_test_abcdefgh12345678');
  assert.equal(r.ok, false);
  const mails = calls.filter((c) => c.url.includes('api.resend.com'));
  assert.equal(mails.length, 1);
  assert.deepEqual(mails[0].body.to, ['yo@ejemplo.com']);
  assert.match(mails[0].body.subject, /Acción/);
});

test('"activar más tarde" no crea la reserva hoy y avisa al equipo', async () => {
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'GET', () => reply(200, paidSession({ activar: day(3) }))]);
  routes.push([(u, m) => u.includes('api.stripe.com') && m === 'POST', () => reply(200, {})]);
  routes.push([(u) => u.includes('api.resend.com'), () => reply(200, { id: 're_1' })]);
  const r = await fulfillOrder('cs_test_abcdefgh12345678');
  assert.equal(r.skipped, 'scheduled');
  assert.ok(!calls.some((c) => c.url.includes('duffel')));
});

test('sin token de Duffel no hace nada', async () => {
  delete process.env.DUFFEL_ACCESS_TOKEN;
  assert.equal((await fulfillOrder('cs_test_x')).skipped, 'no_token');
  assert.equal(calls.length, 0);
});

// Sugerencias en español: Duffel solo entiende inglés.
import { englishName, placeQueries } from '../lib/place-aliases.js';
test('traduce nombres de ciudades en español, también a medio escribir', () => {
  assert.equal(englishName('Londres'), 'london');
  assert.equal(englishName('londr'), 'london');
  assert.equal(englishName('Nueva York'), 'new york');
  assert.equal(englishName('Moscú'), 'moscow');
  assert.equal(englishName('Bangkok'), null);
  assert.equal(englishName('Lo'), null);
  assert.deepEqual(placeQueries('Londres'), ['london', 'Londres']);
  assert.deepEqual(placeQueries('Bogotá'), ['Bogotá', 'bogota']);
});
test('resolvePlace entiende "Londres"', async () => {
  routes.push([(u) => u.includes('/places/suggestions'), (u) => reply(200, { data: u.includes('query=london') ? [{ iata_code: 'LON', type: 'city', name: 'London' }] : [] })]);
  assert.equal(await resolvePlace('Londres'), 'LON');
});

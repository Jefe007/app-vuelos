// Pruebas de seguridad. Unidades + integración contra un servidor en marcha.
// Uso: BASE_URL=http://localhost:3000 STRIPE_WEBHOOK_SECRET=whsec_prueba npm test
// (el servidor debe arrancar con el mismo STRIPE_WEBHOOK_SECRET y con STRIPE_SECRET_KEY=sk_test_falsa y ALLOW_TEST_CHECKOUT=1)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { parseOrder, clean, isEmail } from '../lib/validate.js';
import { orderFromSession, _test } from '../lib/email.js';

const BASE = process.env.BASE_URL || 'http://localhost:3100';
const SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_prueba';
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const good = () => ({ round: false, from: 'Bangkok (BKK)', to: 'Singapur (SIN)', dep: day(5), ret: '', act: '', pax: 1, later: false, flex: false, email: 'ana@correo.com', wa: '+58 412 555 0101', terms: true, people: [{ first: 'Ana', last: 'Pérez', nat: 'Venezolana', born: '1992-04-15', gender: 'f' }] });
const sign = (body, t = Math.floor(Date.now() / 1000), secret = SECRET) => `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;

// ---------- Validación del pedido (servidor) ----------
test('pedido válido pasa', () => assert.ok(parseOrder(good()).order));
test('rechaza fechas en el pasado y a más de un año', () => {
  assert.ok(parseOrder({ ...good(), dep: day(-5) }).error);
  assert.ok(parseOrder({ ...good(), dep: day(400) }).error);
});
test('rechaza regreso antes de la salida y activación después de la salida', () => {
  assert.ok(parseOrder({ ...good(), round: true, ret: day(2) }).error);
  assert.ok(parseOrder({ ...good(), later: true, act: day(9) }).error);
});
test('rechaza fechas con formato inválido', () => assert.ok(parseOrder({ ...good(), dep: '2026-13-45' }).error));
test('no acepta "true" como texto para booleanos (terms)', () => assert.ok(parseOrder({ ...good(), terms: 'true' }).error));
test('limita pasajeros a 4 y exige datos de todos', () => {
  assert.equal(parseOrder({ ...good(), pax: 99 }, 'es').error, 'Faltan datos de los pasajeros.');
  assert.equal(parseOrder({ ...good(), pax: 99 }, 'en').error, 'Passenger details are missing.');
  assert.equal(parseOrder({ ...good(), pax: -3 }).order.pax, 1);
});
test('quita HTML, saltos de línea y caracteres de control', () => {
  assert.equal(clean('<script>alert(1)</script>'), 'script alert(1) /script');
  assert.equal(clean('a\r\nBcc: x@y.com'), 'a Bcc: x@y.com');
  assert.equal(clean('x'.repeat(500)).length, 60);
});
test('correo: rechaza inyección de cabeceras y formatos raros', () => {
  for (const e of ['a@b', 'a b@c.com', 'a@b.com,c@d.com', 'a@b.com\nbcc:x@y.com', '<a@b.com>', 'x'.repeat(80) + '@a.com']) assert.equal(isEmail(e), false, e);
  assert.equal(isEmail('ana.perez+viaje@correo.co'), true);
});
test('exige nacimiento, sexo y teléfono internacional', () => {
  assert.ok(parseOrder({ ...good(), people: [{ ...good().people[0], born: '' }] }).error);
  assert.ok(parseOrder({ ...good(), people: [{ ...good().people[0], born: day(3) }] }).error);
  assert.ok(parseOrder({ ...good(), people: [{ ...good().people[0], gender: 'x' }] }).error);
  assert.ok(parseOrder({ ...good(), wa: '1234' }).error);
  // Número sin código de país (caso real: 4147261891 → +4147261891 lo rechazó Duffel)
  assert.ok(parseOrder({ ...good(), wa: '4147261891' }).error);
  assert.ok(parseOrder({ ...good(), wa: '04147261891' }).error);
  assert.equal(parseOrder({ ...good(), wa: '0058 414 726 1891' }).order.wa, '+584147261891');
  assert.equal(parseOrder({ ...good(), wa: '+1 (415) 555-2671' }).order.wa, '+14155552671');
  assert.equal(parseOrder(good()).order.wa, '+584125550101');
});
test('el separador | no puede romper los datos del pasajero', () => assert.ok(!parseOrder({ ...good(), people: [{ ...good().people[0], first: 'Ana | 2000-01-01' }] }).order.people[0].first.includes('|')));
test('cuerpos que no son objetos', () => { for (const b of [null, [], 'x', 5]) assert.ok(parseOrder(b).error); });

// ---------- Correos ----------
test('los correos escapan datos del cliente (sin XSS)', () => {
  const o = orderFromSession({ id: 'cs_test_123', amount_total: 1400, currency: 'usd', customer_details: { email: 'a@b.com' }, metadata: { desde: '<img src=x onerror=alert(1)>', hacia: 'SIN', salida: day(3), pasajeros: '1', pax1: '<b>Ana</b> | X' } });
  const html = _test.detailsTable(o);
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('<b>Ana'));
});

// ---------- Integración HTTP ----------
const up = await fetch(BASE).then(() => true).catch(() => false);
const http = { skip: up ? false : `servidor no disponible en ${BASE}` };

test('cabeceras de seguridad presentes', http, async () => {
  const r = await fetch(BASE + '/');
  for (const h of ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'strict-transport-security', 'permissions-policy']) assert.ok(r.headers.get(h), h);
  assert.equal(r.headers.get('x-powered-by'), null);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});
test('checkout: rechaza otro origen (CSRF)', http, async () => {
  const r = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://malo.example' }, body: JSON.stringify(good()) });
  assert.equal(r.status, 403);
});
test('checkout: rechaza content-type que no es JSON', http, async () => {
  const r = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(good()) });
  assert.equal(r.status, 415);
});
test('checkout: rechaza cuerpo enorme', http, async () => {
  const r = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.1' }, body: JSON.stringify({ ...good(), pad: 'x'.repeat(20000) }) });
  assert.ok([413, 503].includes(r.status), String(r.status));
});
test('checkout: JSON roto y datos inválidos → 400 sin filtrar detalles', http, async () => {
  const bad = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.2' }, body: '{"x":' });
  assert.ok([400, 503].includes(bad.status));
  const r = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.2' }, body: JSON.stringify({ ...good(), dep: day(-10) }) });
  assert.ok([400, 503].includes(r.status));
  const t = await r.text();
  assert.ok(!/stack|Error:|at /.test(t), t);
});
test('checkout: límite de intentos por IP', http, async () => {
  let last;
  for (let i = 0; i < 12; i++) last = await fetch(BASE + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.9.9.9' }, body: '{}' });
  assert.equal(last.status, 429);
});
test('checkout: GET no permitido', http, async () => assert.equal((await fetch(BASE + '/api/checkout')).status, 405));
test('webhook: sin firma, firma falsa, firma vieja o con otro secreto → 400', http, async () => {
  const body = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_test_x', payment_status: 'paid', metadata: {} } } });
  const post = (sig) => fetch(BASE + '/api/stripe-webhook', { method: 'POST', headers: sig ? { 'stripe-signature': sig } : {}, body });
  assert.equal((await post()).status, 400);
  assert.equal((await post('t=1,v1=abc')).status, 400);
  assert.equal((await post(sign(body, Math.floor(Date.now() / 1000) - 3600))).status, 400);
  assert.equal((await post(sign(body, undefined, 'whsec_otro'))).status, 400);
  assert.equal((await post(sign(body + ' '))).status, 400); // cuerpo alterado
});
test('webhook: firma válida → 200', http, async () => {
  const body = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_test_ok', payment_status: 'paid', amount_total: 1400, currency: 'usd', customer_details: { email: 'a@b.com' }, metadata: { desde: 'BKK', hacia: 'SIN', salida: day(3), pasajeros: '1', pax1: 'Ana Pérez | VE' } } } });
  const r = await fetch(BASE + '/api/stripe-webhook', { method: 'POST', headers: { 'stripe-signature': sign(body) }, body });
  assert.equal(r.status, 200);
});
test('gracias: sin sesión pagada no dice "pago recibido" (es y en)', http, async () => {
  const t = await (await fetch(BASE + '/es/thanks?session_id=cs_test_inventada1234')).text();
  assert.ok(!t.includes('Pedido recibido'));
  const t2 = await (await fetch(BASE + '/es/thanks?session_id=../../v1/customers')).text();
  assert.ok(t2.includes('No encontramos este pedido'));
  const t3 = await (await fetch(BASE + '/en/thanks?session_id=cs_test_inventada1234')).text();
  assert.ok(!t3.includes('Order received') && t3.includes('find this order'));
});
test('idiomas: / y rutas antiguas redirigen al idioma; 404 en rutas inexistentes', http, async () => {
  const r = await fetch(BASE + '/', { redirect: 'manual', headers: { 'Accept-Language': 'es-VE,es;q=0.9' } });
  assert.equal(r.status, 307);
  assert.match(r.headers.get('location'), /\/es$/);
  const g = await fetch(BASE + '/gracias?session_id=x', { redirect: 'manual', headers: { 'Accept-Language': 'en-US' } });
  assert.match(g.headers.get('location'), /\/en\/thanks\?session_id=x$/);
  assert.equal((await fetch(BASE + '/en/no-existe')).status, 404);
  const html = await (await fetch(BASE + '/es')).text();
  assert.ok(html.includes('<html lang="es"') && html.includes('hrefLang="en"') && html.includes('rel="canonical"'));
});
test('pedido: parámetros de URL no inyectan HTML', http, async () => {
  const t = await (await fetch(BASE + '/order?desde=%3Cscript%3Ealert(1)%3C/script%3E')).text();
  assert.ok(!t.includes('<script>alert(1)'));
});

// ---------- Envío por Resend (fetch simulado) ----------
test('correos: se envían a Resend con idempotencia y recordatorio programado', async () => {
  const { sendOrderConfirmation, sendOrderNotification, sendPnrEmail } = await import('../lib/email.js');
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return new Response('{"id":"re_1"}', { status: 200 }); };
  Object.assign(process.env, { RESEND_API_KEY: 're_prueba', EMAIL_FROM: 'VueloPuente <reservas@ejemplo.com>', ORDER_NOTIFY_EMAIL: 'yo@ejemplo.com' });
  try {
    const o = orderFromSession({ id: 'cs_test_abcdefgh12345678', amount_total: 2100, currency: 'usd', customer_details: { email: 'ana@correo.com' }, metadata: { tipo: 'ida-y-vuelta', desde: 'BKK', hacia: 'SIN', salida: day(3), regreso: day(10), pasajeros: '1', pax1: 'Ana Pérez | VE', whatsapp: '+58 412' } });
    await sendOrderConfirmation(o); await sendOrderNotification(o);
    await sendPnrEmail(o, { pnr: 'ABC123', airline: 'Aerolínea', checkUrl: 'https://aerolinea.example/manage', expiresAt: new Date(Date.now() + 48 * 3600e3) });
    assert.equal(calls.length, 4);
    assert.ok(calls.every((c) => c.url === 'https://api.resend.com/emails' && c.init.headers['Idempotency-Key']));
    assert.deepEqual(calls[0].body.to, ['ana@correo.com']);
    assert.deepEqual(calls[1].body.to, ['yo@ejemplo.com']);
    assert.ok(calls[3].body.scheduled_at, 'recordatorio programado');
    await assert.rejects(() => sendPnrEmail(o, { pnr: '' }), /PNR real/);
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ['RESEND_API_KEY', 'EMAIL_FROM', 'ORDER_NOTIFY_EMAIL']) delete process.env[k];
  }
});

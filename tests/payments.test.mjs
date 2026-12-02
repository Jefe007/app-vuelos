// Formas de pago disponibles según el modo (real/prueba) y firma de los avisos de NOWPayments.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { paymentMethods } from '../lib/payments.js';
import { verifyIpn } from '../lib/nowpayments.js';

const KEYS = ['STRIPE_SECRET_KEY', 'DUFFEL_ACCESS_TOKEN', 'ALLOW_TEST_CHECKOUT', 'NOWPAYMENTS_API_KEY', 'NOWPAYMENTS_IPN_SECRET', 'NOWPAYMENTS_SANDBOX', 'DATABASE_URL'];
function withEnv(env, fn) {
  const old = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, env);
  try { return fn(); } finally { for (const k of KEYS) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }
}
const np = { NOWPAYMENTS_API_KEY: 'k', NOWPAYMENTS_IPN_SECRET: 's', DATABASE_URL: 'postgres://x' };

test('Stripe de prueba no cobra sin ALLOW_TEST_CHECKOUT', () => {
  withEnv({ STRIPE_SECRET_KEY: 'sk_test_x', DUFFEL_ACCESS_TOKEN: 'duffel_test_x' }, () => assert.equal(paymentMethods().card, false));
  withEnv({ STRIPE_SECRET_KEY: 'sk_test_x', DUFFEL_ACCESS_TOKEN: 'duffel_test_x', ALLOW_TEST_CHECKOUT: '1' }, () => assert.equal(paymentMethods().card, true));
});

test('modos mezclados bloquean el pago', () => {
  withEnv({ STRIPE_SECRET_KEY: 'sk_live_x', DUFFEL_ACCESS_TOKEN: 'duffel_test_x' }, () => assert.equal(paymentMethods().card, false));
  withEnv({ ...np, DUFFEL_ACCESS_TOKEN: 'duffel_test_x' }, () => assert.equal(paymentMethods().crypto, false));
  withEnv({ ...np, DUFFEL_ACCESS_TOKEN: 'duffel_live_x' }, () => assert.equal(paymentMethods().crypto, true));
  withEnv({ ...np, NOWPAYMENTS_SANDBOX: '1', DUFFEL_ACCESS_TOKEN: 'duffel_test_x', ALLOW_TEST_CHECKOUT: '1' }, () => assert.equal(paymentMethods().crypto, true));
});

test('cripto necesita base de datos', () => {
  withEnv({ NOWPAYMENTS_API_KEY: 'k', NOWPAYMENTS_IPN_SECRET: 's', DUFFEL_ACCESS_TOKEN: 'duffel_live_x' }, () => assert.equal(paymentMethods().crypto, false));
});

test('firma IPN de NOWPayments (claves ordenadas, HMAC-SHA512)', () => {
  const body = { payment_status: 'finished', order_id: 'np_1', price_amount: 14, fee: { currency: 'usdt', depositFee: 0 } };
  const sorted = '{"fee":{"currency":"usdt","depositFee":0},"order_id":"np_1","payment_status":"finished","price_amount":14}';
  const sig = crypto.createHmac('sha512', 'secreto').update(sorted).digest('hex');
  assert.equal(verifyIpn(body, sig, 'secreto'), true);
  assert.equal(verifyIpn({ ...body, price_amount: 1 }, sig, 'secreto'), false);
  assert.equal(verifyIpn(body, sig, 'otro'), false);
  assert.equal(verifyIpn(body, 'abc', 'secreto'), false);
  assert.equal(verifyIpn(body, sig, ''), false);
});

// Pagos con cripto vía NOWPayments (API REST, sin SDK).
// Variables: NOWPAYMENTS_API_KEY, NOWPAYMENTS_IPN_SECRET, NOWPAYMENTS_SANDBOX=1 para usar el sandbox.
import crypto from 'node:crypto';

export const npSandbox = () => process.env.NOWPAYMENTS_SANDBOX === '1';
const API = () => (npSandbox() ? 'https://api-sandbox.nowpayments.io/v1' : 'https://api.nowpayments.io/v1');
export const npEnabled = () => Boolean(process.env.NOWPAYMENTS_API_KEY && process.env.NOWPAYMENTS_IPN_SECRET);

// Crea una factura alojada por NOWPayments; el cliente elige la moneda y paga allí.
export async function createInvoice({ orderId, amountUsd, description, ipnUrl, successUrl, cancelUrl }) {
  const r = await fetch(`${API()}/invoice`, {
    method: 'POST',
    headers: { 'x-api-key': process.env.NOWPAYMENTS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      price_amount: amountUsd, price_currency: 'usd', order_id: orderId, order_description: description.slice(0, 200),
      ipn_callback_url: ipnUrl, success_url: successUrl, cancel_url: cancelUrl, is_fee_paid_by_user: false,
    }),
    cache: 'no-store',
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data?.invoice_url) throw new Error(`NOWPayments ${r.status}: ${data?.message || data?.code || 'sin invoice_url'}`);
  return { id: String(data.id), url: data.invoice_url };
}

// Firma del aviso (IPN): HMAC-SHA512 del JSON con las claves ordenadas, en la cabecera x-nowpayments-sig.
const sortDeep = (v) => (Array.isArray(v) ? v.map(sortDeep) : v && typeof v === 'object'
  ? Object.keys(v).sort().reduce((o, k) => { o[k] = sortDeep(v[k]); return o; }, {}) : v);

export function verifyIpn(body, sig, secret) {
  if (!body || typeof body !== 'object' || !secret || typeof sig !== 'string' || !/^[0-9a-f]{128}$/i.test(sig)) return false;
  const expected = crypto.createHmac('sha512', secret).update(JSON.stringify(sortDeep(body))).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig.toLowerCase()), Buffer.from(expected));
}

import { NextResponse } from 'next/server';
import { calcTotal } from '@/lib/config';
import { getDict, isLocale, DEFAULT_LOCALE } from '@/lib/i18n';
import { parseOrder } from '@/lib/validate';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import crypto from 'node:crypto';
import { duffelEnabled, resolvePlace } from '@/lib/duffel';
import { paymentMethods } from '@/lib/payments';
import { createInvoice, npSandbox } from '@/lib/nowpayments';
import { createOrder, setProviderRef } from '@/lib/db';

// Crea una sesión de Stripe Checkout. El precio se calcula aquí (servidor), no en el navegador.
// Variables de entorno: STRIPE_SECRET_KEY (obligatoria para cobrar), SITE_URL (recomendada).
const MAX_BODY = 8 * 1024;
const json = (body, status) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req) {
  // Idioma del pedido: lo manda el formulario; si no, el del enlace de origen.
  const refLang = (req.headers.get('referer') || '').match(/^https?:\/\/[^/]+\/(en|es)(\/|$)/)?.[1];
  let L = getDict(refLang || DEFAULT_LOCALE);
  // Solo aceptar peticiones desde nuestro propio sitio.
  const origin = req.headers.get('origin');
  const site = process.env.SITE_URL || new URL(req.url).origin;
  if (origin && origin !== new URL(site).origin && origin !== new URL(req.url).origin) return json({ error: L.errors.origin }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ error: L.errors.invalid }, 415);
  if (!rateLimit(`checkout:${clientIp(req)}`, { limit: 10, windowMs: 60_000 })) return json({ error: L.errors.tooMany }, 429);

  const methods = paymentMethods();
  if (!methods.card && !methods.crypto) return json({ error: L.errors.paymentsOff }, 503);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: L.errors.tooLarge }, 413);
  let b;
  try { b = JSON.parse(raw); } catch { return json({ error: L.errors.invalid }, 400); }

  const method = b?.method === 'crypto' ? 'crypto' : 'card';
  if (!methods[method]) return json({ error: L.errors.paymentsOff }, 503);
  const lang = isLocale(b?.lang) ? b.lang : L.lang;
  L = getDict(lang);
  const { order: o, error } = parseOrder(b, lang);
  if (error) return json({ error }, 400);

  // Con Duffel activo, confirmamos antes de cobrar que origen y destino son aeropuertos/ciudades reales.
  let iata = { from: '', to: '' };
  if (duffelEnabled()) {
    try { iata = { from: await resolvePlace(o.from), to: await resolvePlace(o.to) }; } catch (e) { console.error('DUFFEL_PLACES', e.message); }
    if (!iata.from) return json({ error: L.errors.noFrom }, 400);
    if (!iata.to) return json({ error: L.errors.noTo }, 400);
    if (iata.from === iata.to) return json({ error: L.errors.same }, 400);
  }

  const total = calcTotal(o);
  const desc = L.checkout.desc(o);

  const meta = {
    tipo: o.round ? 'ida-y-vuelta' : 'solo-ida', desde: o.from, hacia: o.to, desde_iata: iata.from, hacia_iata: iata.to, salida: o.dep, regreso: o.ret,
    idioma: lang, activar: o.later ? o.act : 'inmediato', flexible: o.flex ? 'si' : 'no', pasajeros: String(o.pax), whatsapp: o.wa,
  };
  // Formato: nombre | apellido | nacionalidad | nacimiento | sexo  (lo lee el webhook para crear la reserva)
  o.people.forEach((p, i) => { meta[`pax${i + 1}`] = [p.first, p.last, p.nat, p.born, p.gender].join(' | ').slice(0, 500); });

  if (method === 'crypto') {
    const id = `np_${crypto.randomBytes(12).toString('hex')}`;
    try {
      await createOrder({ id, provider: 'nowpayments', livemode: !npSandbox(), email: o.email, amountUsd: total, metadata: meta });
      const inv = await createInvoice({
        orderId: id, amountUsd: total, description: `${L.checkout.product} · ${desc}`,
        ipnUrl: `${site}/api/nowpayments-webhook`, successUrl: `${site}/${lang}/thanks?order=${id}`, cancelUrl: `${site}/${lang}/order`,
      });
      await setProviderRef(id, inv.id);
      return json({ url: inv.url }, 200);
    } catch (e) {
      console.error('NOWPAYMENTS_ERROR', id, e.message);
      return json({ error: L.errors.stripeFail }, 502);
    }
  }

  const key = process.env.STRIPE_SECRET_KEY;
  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', `${site}/${lang}/thanks?session_id={CHECKOUT_SESSION_ID}`);
  form.set('cancel_url', `${site}/${lang}/order`);
  form.set('customer_email', o.email);
  form.set('locale', L.stripeLocale);
  form.set('expires_at', String(Math.floor(Date.now() / 1000) + 60 * 60)); // la sesión de pago caduca en 1 h
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', 'usd');
  form.set('line_items[0][price_data][unit_amount]', String(total * 100));
  form.set('line_items[0][price_data][product_data][name]', L.checkout.product);
  form.set('line_items[0][price_data][product_data][description]', desc.slice(0, 300));
  for (const [k, v] of Object.entries(meta)) form.set(`metadata[${k}]`, String(v));

  let r, data;
  try {
    r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    data = await r.json();
  } catch {
    return json({ error: L.errors.stripeConn }, 502);
  }
  if (!r.ok || !data?.url?.startsWith('https://checkout.stripe.com/')) {
    console.error('Stripe error', data?.error?.type, data?.error?.code);
    return json({ error: L.errors.stripeFail }, 502);
  }
  return json({ url: data.url }, 200);
}

export function GET() { return json({ error: getDict(DEFAULT_LOCALE).errors.method }, 405); }

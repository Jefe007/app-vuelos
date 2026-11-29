import { NextResponse } from 'next/server';
import { calcTotal, BRAND } from '@/lib/config';
import { parseOrder } from '@/lib/validate';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { duffelEnabled, resolvePlace } from '@/lib/duffel';

// Crea una sesión de Stripe Checkout. El precio se calcula aquí (servidor), no en el navegador.
// Variables de entorno: STRIPE_SECRET_KEY (obligatoria para cobrar), SITE_URL (recomendada).
const MAX_BODY = 8 * 1024;
const json = (body, status) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req) {
  // Solo aceptar peticiones desde nuestro propio sitio.
  const origin = req.headers.get('origin');
  const site = process.env.SITE_URL || new URL(req.url).origin;
  if (origin && origin !== new URL(site).origin && origin !== new URL(req.url).origin) return json({ error: 'Origen no permitido.' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ error: 'Solicitud inválida.' }, 415);
  if (!rateLimit(`checkout:${clientIp(req)}`, { limit: 10, windowMs: 60_000 })) return json({ error: 'Demasiados intentos. Espera un minuto y vuelve a probar.' }, 429);

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return json({ error: 'Los pagos todavía no están activados. Escríbenos y te ayudamos con tu reserva.' }, 503);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: 'Solicitud demasiado grande.' }, 413);
  let b;
  try { b = JSON.parse(raw); } catch { return json({ error: 'Solicitud inválida.' }, 400); }

  const { order: o, error } = parseOrder(b);
  if (error) return json({ error }, 400);

  // Con Duffel activo, confirmamos antes de cobrar que origen y destino son aeropuertos/ciudades reales.
  let iata = { from: '', to: '' };
  if (duffelEnabled()) {
    try { iata = { from: await resolvePlace(o.from), to: await resolvePlace(o.to) }; } catch (e) { console.error('DUFFEL_PLACES', e.message); }
    if (!iata.from) return json({ error: 'No encontramos el aeropuerto de origen. Elige uno de la lista.' }, 400);
    if (!iata.to) return json({ error: 'No encontramos el aeropuerto de destino. Elige uno de la lista.' }, 400);
    if (iata.from === iata.to) return json({ error: 'El origen y el destino no pueden ser iguales.' }, 400);
  }

  const total = calcTotal(o);
  const desc = `${o.from} → ${o.to}${o.round ? ' (ida y vuelta)' : ''} · ${o.pax} pasajero(s)${o.later ? ' · activar más tarde' : ''}${o.flex ? ' · cambio flexible' : ''}`;

  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', `${site}/gracias?session_id={CHECKOUT_SESSION_ID}`);
  form.set('cancel_url', `${site}/order`);
  form.set('customer_email', o.email);
  form.set('locale', 'es');
  form.set('expires_at', String(Math.floor(Date.now() / 1000) + 60 * 60)); // la sesión de pago caduca en 1 h
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', 'usd');
  form.set('line_items[0][price_data][unit_amount]', String(total * 100));
  form.set('line_items[0][price_data][product_data][name]', `${BRAND} — reserva de vuelo temporal`);
  form.set('line_items[0][price_data][product_data][description]', desc.slice(0, 300));
  const meta = {
    tipo: o.round ? 'ida-y-vuelta' : 'solo-ida', desde: o.from, hacia: o.to, desde_iata: iata.from, hacia_iata: iata.to, salida: o.dep, regreso: o.ret,
    activar: o.later ? o.act : 'inmediato', flexible: o.flex ? 'si' : 'no', pasajeros: String(o.pax), whatsapp: o.wa,
  };
  // Formato: nombre | apellido | nacionalidad | nacimiento | sexo  (lo lee el webhook para crear la reserva)
  o.people.forEach((p, i) => { meta[`pax${i + 1}`] = [p.first, p.last, p.nat, p.born, p.gender].join(' | ').slice(0, 500); });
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
    return json({ error: 'No se pudo conectar con el sistema de pago. Intenta de nuevo.' }, 502);
  }
  if (!r.ok || !data?.url?.startsWith('https://checkout.stripe.com/')) {
    console.error('Stripe error', data?.error?.type, data?.error?.code);
    return json({ error: 'No se pudo iniciar el pago. Intenta de nuevo.' }, 502);
  }
  return json({ url: data.url }, 200);
}

export function GET() { return json({ error: 'Método no permitido.' }, 405); }

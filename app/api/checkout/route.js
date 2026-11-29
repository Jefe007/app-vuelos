import { NextResponse } from 'next/server';
import { calcTotal, MAX_PAX, BRAND } from '@/lib/config';

// Crea una sesión de Stripe Checkout. El precio se calcula aquí (servidor), no en el navegador.
// Variables de entorno: STRIPE_SECRET_KEY (obligatoria para cobrar), SITE_URL (opcional).
const clean = (v, n = 60) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));

export async function POST(req) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json({ error: 'Los pagos todavía no están activados. Escríbenos y te ayudamos con tu reserva.' }, { status: 503 });
  }

  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 }); }

  const pax = Math.min(Math.max(parseInt(b.pax, 10) || 1, 1), MAX_PAX);
  const round = !!b.round, later = !!b.later, flex = !!b.flex;
  const from = clean(b.from), to = clean(b.to), email = clean(b.email, 80), wa = clean(b.wa, 25);
  const people = (Array.isArray(b.people) ? b.people : []).slice(0, pax).map((p) => ({ first: clean(p?.first, 40), last: clean(p?.last, 40), nat: clean(p?.nat, 30) }));

  if (!from || !to || !isDate(b.dep) || (round && !isDate(b.ret)) || (later && !isDate(b.act))) {
    return NextResponse.json({ error: 'Faltan datos de la ruta.' }, { status: 400 });
  }
  if (people.length !== pax || people.some((p) => !p.first || !p.last || !p.nat)) {
    return NextResponse.json({ error: 'Faltan datos de los pasajeros.' }, { status: 400 });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: 'Correo inválido.' }, { status: 400 });
  if (!b.terms) return NextResponse.json({ error: 'Debes aceptar las condiciones.' }, { status: 400 });

  const total = calcTotal({ round, pax, later, flex });
  const site = process.env.SITE_URL || new URL(req.url).origin;
  const desc = `${from} → ${to}${round ? ' (ida y vuelta)' : ''} · ${pax} pasajero(s)${later ? ' · activar más tarde' : ''}${flex ? ' · cambio flexible' : ''}`;

  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', `${site}/gracias?session_id={CHECKOUT_SESSION_ID}`);
  form.set('cancel_url', `${site}/order`);
  form.set('customer_email', email);
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', 'usd');
  form.set('line_items[0][price_data][unit_amount]', String(total * 100));
  form.set('line_items[0][price_data][product_data][name]', `${BRAND} — reserva de vuelo temporal`);
  form.set('line_items[0][price_data][product_data][description]', desc.slice(0, 300));
  const meta = {
    tipo: round ? 'ida-y-vuelta' : 'solo-ida', desde: from, hacia: to, salida: b.dep, regreso: round ? b.ret : '',
    activar: later ? b.act : 'inmediato', flexible: flex ? 'si' : 'no', pasajeros: String(pax), whatsapp: wa,
  };
  people.forEach((p, i) => { meta[`pax${i + 1}`] = `${p.first} ${p.last} | ${p.nat}`.slice(0, 500); });
  for (const [k, v] of Object.entries(meta)) form.set(`metadata[${k}]`, String(v));

  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  });
  const data = await r.json();
  if (!r.ok) {
    console.error('Stripe error', data?.error?.message);
    return NextResponse.json({ error: 'No se pudo iniciar el pago. Intenta de nuevo.' }, { status: 502 });
  }
  return NextResponse.json({ url: data.url });
}

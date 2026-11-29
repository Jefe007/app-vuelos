import { NextResponse } from 'next/server';
import crypto from 'node:crypto';

export const runtime = 'nodejs';

// Recibe los avisos de Stripe. Verifica la firma con STRIPE_WEBHOOK_SECRET
// y registra cada pedido pagado en los logs de Vercel (Proyecto › Logs).
function verify(payload, header, secret, toleranceSec = 300) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(',').map((kv) => kv.split('=')).filter((p) => p.length === 2 && p[0] === 't'));
  const t = parts.t;
  const sigs = header.split(',').filter((kv) => kv.startsWith('v1=')).map((kv) => kv.slice(3));
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSec) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${t}.${payload}`, 'utf8').digest('hex');
  return sigs.some((s) => s.length === expected.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}

export async function POST(req) {
  const payload = await req.text();
  if (!verify(payload, req.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'firma inválida' }, { status: 400 });
  }
  const event = JSON.parse(payload);
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object;
    if (s.payment_status === 'paid') {
      console.log('PEDIDO_PAGADO', JSON.stringify({
        session: s.id,
        email: s.customer_details?.email || s.customer_email,
        total: (s.amount_total || 0) / 100,
        moneda: s.currency,
        ...s.metadata,
      }));
      // Próximo paso: crear aquí la reserva en Duffel (hold order) y enviar el PNR por correo.
    }
  }
  return NextResponse.json({ received: true });
}

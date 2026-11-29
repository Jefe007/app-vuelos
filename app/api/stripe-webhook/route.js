import { NextResponse, after } from 'next/server';
import crypto from 'node:crypto';
import { orderFromSession, sendOrderConfirmation, sendOrderNotification } from '@/lib/email';
import { fulfillOrder } from '@/lib/fulfill';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // la búsqueda en Duffel puede tardar ~20 s

// Recibe los avisos de Stripe. Verifica la firma con STRIPE_WEBHOOK_SECRET,
// registra cada pedido pagado en los logs de Vercel y envía los correos de seguimiento.
export function verify(payload, header, secret, toleranceSec = 300, nowSec = Date.now() / 1000) {
  if (!header || !secret || typeof header !== 'string' || header.length > 2000) return false;
  const items = header.split(',').map((kv) => kv.trim());
  const t = items.find((kv) => kv.startsWith('t='))?.slice(2);
  const sigs = items.filter((kv) => kv.startsWith('v1=')).map((kv) => kv.slice(3)).filter((s) => /^[0-9a-f]{64}$/.test(s));
  if (!t || !/^\d+$/.test(t) || !sigs.length) return false;
  if (Math.abs(nowSec - Number(t)) > toleranceSec) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(`${t}.${payload}`, 'utf8').digest('hex'));
  return sigs.some((s) => crypto.timingSafeEqual(Buffer.from(s), expected));
}

export async function POST(req) {
  const payload = await req.text();
  if (payload.length > 512 * 1024) return NextResponse.json({ error: 'demasiado grande' }, { status: 413 });
  if (!verify(payload, req.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'firma inválida' }, { status: 400 });
  }
  let event;
  try { event = JSON.parse(payload); } catch { return NextResponse.json({ error: 'json inválido' }, { status: 400 }); }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data?.object || {};
    if (s.payment_status === 'paid') {
      const o = orderFromSession(s);
      console.log('PEDIDO_PAGADO', JSON.stringify({ session: s.id, email: o.email, total: o.total, moneda: s.currency, ...s.metadata }));
      // La reserva en Duffel se crea después de responderle a Stripe (evita su tiempo límite). fulfillOrder no duplica reservas.
      after(() => fulfillOrder(s.id).catch((e) => console.error('RESERVA_ERROR', s.id, e.message)));
      try {
        // Las claves de idempotencia evitan correos duplicados si Stripe reintenta el aviso.
        await Promise.all([sendOrderConfirmation(o), sendOrderNotification(o)]);
      } catch (e) {
        console.error('EMAIL_ERROR', s.id, e.message);
        return NextResponse.json({ error: 'reintentar' }, { status: 500 }); // Stripe reintentará
      }
    }
  }
  return NextResponse.json({ received: true });
}

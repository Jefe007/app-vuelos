import { NextResponse, after } from 'next/server';
import { verifyIpn } from '@/lib/nowpayments';
import { getOrder, transition, mergeMeta, asSession } from '@/lib/db';
import { orderFromSession, sendOrderConfirmation, sendOrderNotification, sendOpsAlert } from '@/lib/email';
import { fulfillCryptoOrder } from '@/lib/fulfill';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Avisos de NOWPayments (IPN). Verifica la firma con NOWPAYMENTS_IPN_SECRET.
// Estados: waiting → confirming → confirmed → sending → finished (o partially_paid, failed, expired).
const PAID = ['confirmed', 'sending', 'finished'];
const ok = () => NextResponse.json({ received: true });

export async function POST(req) {
  const raw = await req.text();
  if (raw.length > 64 * 1024) return NextResponse.json({ error: 'demasiado grande' }, { status: 413 });
  let body;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: 'json inválido' }, { status: 400 }); }
  if (!verifyIpn(body, req.headers.get('x-nowpayments-sig'), process.env.NOWPAYMENTS_IPN_SECRET)) {
    return NextResponse.json({ error: 'firma inválida' }, { status: 400 });
  }

  const id = String(body.order_id || '');
  if (!/^np_[0-9a-f]{24}$/.test(id)) return ok();
  const row = await getOrder(id);
  if (!row) { console.error('NP_PEDIDO_DESCONOCIDO', id); return ok(); }
  const status = String(body.payment_status || '');
  console.log('NP_AVISO', JSON.stringify({ id, status, payment_id: body.payment_id, pay_currency: body.pay_currency, actually_paid: body.actually_paid }));

  // El precio de la factura tiene que ser el que calculó el servidor.
  const priceOk = String(body.price_currency).toLowerCase() === 'usd' && Number(body.price_amount) >= row.amount_usd;

  if (status === 'partially_paid' && row.status === 'pending') {
    await mergeMeta(id, { np_estado: 'pago_parcial', np_pagado: `${body.actually_paid} ${body.pay_currency}` });
    await sendOpsAlert(orderFromSession(asSession(row)), `Pago parcial en cripto (${body.actually_paid} ${body.pay_currency}). Pedirle al cliente la diferencia o devolver.`).catch(() => {});
    return ok();
  }
  if (!PAID.includes(status)) return ok();
  if (!priceOk) {
    console.error('NP_PRECIO_DISTINTO', id, body.price_amount, body.price_currency, row.amount_usd);
    await sendOpsAlert(orderFromSession(asSession(row)), `El aviso de pago no coincide con el precio (${body.price_amount} ${body.price_currency}, esperado ${row.amount_usd} USD). No se creó la reserva.`).catch(() => {});
    return ok();
  }

  // Solo el primer aviso "pagado" sigue adelante.
  const paid = await transition(id, ['pending'], 'paid');
  if (!paid) return ok();
  await mergeMeta(id, { np_payment: String(body.payment_id || ''), np_moneda: String(body.pay_currency || ''), np_pagado: String(body.actually_paid || '') });

  const o = orderFromSession(asSession(paid));
  console.log('PEDIDO_PAGADO', JSON.stringify({ id, proveedor: 'nowpayments', email: o.email, total: o.total, ...paid.metadata }));
  after(() => fulfillCryptoOrder(id).catch((e) => console.error('RESERVA_ERROR', id, e.message)));
  try {
    await Promise.all([sendOrderConfirmation(o), sendOrderNotification(o)]);
  } catch (e) {
    console.error('EMAIL_ERROR', id, e.message); // los correos tienen clave de idempotencia; la reserva sigue igual
  }
  return ok();
}

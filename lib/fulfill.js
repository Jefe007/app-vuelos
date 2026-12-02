// Crea la reserva real en Duffel después del pago y manda el PNR por correo.
// Se llama desde el webhook de Stripe, después de responderle (con after()), para no pasar su tiempo límite.
import { duffelEnabled, resolvePlace, findHoldOffer, createHoldOrder, isTestToken, e164 } from './duffel.js';
import { orderFromSession, sendPnrEmail, sendOpsAlert } from './email.js';
import { getOrder, mergeMeta, asSession } from './db.js';

const STRIPE = 'https://api.stripe.com/v1';
const stripeKey = () => process.env.STRIPE_SECRET_KEY;

async function getSession(id) {
  const r = await fetch(`${STRIPE}/checkout/sessions/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${stripeKey()}` }, cache: 'no-store' });
  if (!r.ok) throw new Error(`Stripe ${r.status} al leer la sesión`);
  return r.json();
}
async function setSessionMeta(id, meta) {
  const form = new URLSearchParams();
  for (const [k, v] of Object.entries(meta)) form.set(`metadata[${k}]`, String(v).slice(0, 500));
  const r = await fetch(`${STRIPE}/checkout/sessions/${encodeURIComponent(id)}`, { method: 'POST', headers: { Authorization: `Bearer ${stripeKey()}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
  if (!r.ok) console.error('STRIPE_META', r.status, id);
}

const todayUTC = () => new Date().toISOString().slice(0, 10);

export async function fulfillOrder(sessionId) {
  if (!duffelEnabled()) { console.log('DUFFEL_OMITIDO (falta DUFFEL_ACCESS_TOKEN)', sessionId); return { skipped: 'no_token' }; }
  if (!stripeKey()) return { skipped: 'no_stripe' };
  // Leemos la sesión fresca de Stripe: así, si el aviso llega dos veces, no se crean dos reservas.
  return fulfillCore(await getSession(sessionId), setSessionMeta);
}

// Pedido pagado con cripto (guardado en la base de datos).
export async function fulfillCryptoOrder(id) {
  if (!duffelEnabled()) { console.log('DUFFEL_OMITIDO (falta DUFFEL_ACCESS_TOKEN)', id); return { skipped: 'no_token' }; }
  const row = await getOrder(id);
  if (!row) return { skipped: 'not_found' };
  return fulfillCore(asSession(row), mergeMeta);
}

// s tiene la forma de una sesión de Stripe; setMeta(id, meta) guarda el progreso donde viva el pedido.
async function fulfillCore(s, setMeta) {
  if (s.payment_status !== 'paid') return { skipped: 'not_paid' };
  if (s.metadata?.duffel_order) return { skipped: 'already_done', order: s.metadata.duffel_order };
  if (s.metadata?.duffel_estado === 'en_proceso' && Date.now() / 1000 - Number(s.metadata.duffel_inicio || 0) < 600) return { skipped: 'in_progress' };

  const o = orderFromSession(s);

  // Pago real con Duffel de prueba (PNR falso) o pago de prueba con Duffel real (reserva real sin cobro): no seguir.
  if (Boolean(s.livemode) === isTestToken()) {
    await setMeta(s.id, { duffel_estado: 'error', duffel_error: 'modos_mezclados' });
    await sendOpsAlert(o, `El pago (${s.livemode ? 'real' : 'prueba'}) y Duffel (${isTestToken() ? 'prueba' : 'real'}) no están en el mismo modo. No se creó la reserva ni se envió PNR.`).catch(() => {});
    return { skipped: 'mixed_modes' };
  }

  // "Activar más tarde": la reserva se crea el día elegido (pendiente de automatizar con un cron).
  if (o.act && o.act > todayUTC()) {
    await setMeta(s.id, { duffel_estado: `programada_${o.act}` });
    await sendOpsAlert(o, `Crear la reserva el ${o.act} (el cliente eligió activar más tarde).`);
    return { skipped: 'scheduled', act: o.act };
  }

  await setMeta(s.id, { duffel_estado: 'en_proceso', duffel_inicio: Math.floor(Date.now() / 1000) });
  try {
    if (o.people.some((p) => !p.born || !p.gender || !p.last)) throw new Error('Faltan fecha de nacimiento, sexo o apellido de algún pasajero (pedido hecho con la versión anterior del formulario)');
    const phone = e164(o.wa);
    if (!phone) throw new Error('Teléfono inválido para la aerolínea');
    const origin = o.fromCode || (await resolvePlace(o.from));
    const destination = o.toCode || (await resolvePlace(o.to));
    if (!origin || !destination) throw new Error(`No se pudo identificar el aeropuerto (${o.from} → ${o.to})`);

    const { offer, passengerIds } = await findHoldOffer({ origin, destination, dep: o.dep, ret: o.round ? o.ret : '', people: o.people });
    const res = await createHoldOrder({ offer, passengerIds, people: o.people, email: o.email, phone, metadata: { stripe_session: s.id, ref: o.ref } });

    await setMeta(s.id, { duffel_order: res.id, pnr: res.pnr, duffel_estado: 'reservada', vence: res.expiresAt || '' });
    console.log('RESERVA_CREADA', JSON.stringify({ session: s.id, order: res.id, pnr: res.pnr, airline: res.airline, vence: res.expiresAt, prueba: isTestToken() }));

    await sendPnrEmail(o, {
      pnr: res.pnr,
      airline: res.airline,
      checkUrl: process.env.PNR_CHECK_URL || '',
      expiresAt: res.expiresAt || new Date(Date.now() + 24 * 3600e3).toISOString(),
      flight: res.flight,
      itinerary: res.itinerary,
      passengers: res.passengers,
    });
    return { ok: true, id: res.id, pnr: res.pnr, airline: res.airline, expiresAt: res.expiresAt, flight: res.flight };
  } catch (e) {
    console.error('RESERVA_ERROR', s.id, e.message);
    await setMeta(s.id, { duffel_estado: 'error', duffel_error: e.message });
    await sendOpsAlert(o, `No se pudo crear la reserva automáticamente: ${e.message}`).catch(() => {});
    return { ok: false, error: e.message };
  }
}

// Correos de seguimiento al cliente, enviados con la API de Resend (sin SDK).
// Variables de entorno:
//   RESEND_API_KEY      — clave de Resend (obligatoria para enviar; sin ella solo se registra en los logs)
//   EMAIL_FROM          — remitente verificado en Resend, p. ej. "VueloPuente <reservas@tudominio.com>"
//   SUPPORT_EMAIL       — correo de soporte que ve el cliente (reply-to)
//   ORDER_NOTIFY_EMAIL  — tu correo, para recibir un aviso por cada pedido pagado
//
// Secuencia de seguimiento:
//   1. sendOrderConfirmation  → al pagar (desde el webhook). "Recibimos tu pedido".
//   2. sendOrderNotification  → al pagar, para ti, con todos los datos para crear la reserva.
//   3. sendPnrEmail           → cuando exista el PNR real (paso Duffel). Programa además
//                               un recordatorio unas horas antes de que venza la reserva.
import { BRAND } from './config.js';

const API = 'https://api.resend.com/emails';
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = () => process.env.SITE_URL || 'https://vuelopuente.vercel.app';
const support = () => process.env.SUPPORT_EMAIL || 'hola@example.com';

function fmtDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// Convierte la sesión de Stripe (metadata) en un pedido legible.
export function orderFromSession(s) {
  const m = s.metadata || {};
  const pax = Math.max(1, Math.min(parseInt(m.pasajeros, 10) || 1, 4));
  // pax = "nombre | apellido | nacionalidad | nacimiento | sexo" (formato antiguo: "nombre apellido | nacionalidad")
  const people = Array.from({ length: pax }, (_, i) => m[`pax${i + 1}`]).filter(Boolean).map((v) => {
    const parts = v.split(' | ');
    if (parts.length >= 5) { const [first, last, nat, born, gender] = parts; return { name: `${first} ${last}`, first, last, nat, born, gender }; }
    const [name, nat] = parts; return { name, nat, first: name, last: '', born: '', gender: '' };
  });
  return {
    id: s.id,
    ref: String(s.id || '').slice(-8).toUpperCase(),
    email: s.customer_details?.email || s.customer_email,
    total: (s.amount_total || 0) / 100,
    currency: String(s.currency || 'usd').toUpperCase(),
    round: m.tipo === 'ida-y-vuelta',
    from: m.desde, to: m.hacia, fromCode: m.desde_iata || '', toCode: m.hacia_iata || '', dep: m.salida, ret: m.regreso,
    act: m.activar && m.activar !== 'inmediato' ? m.activar : '',
    flex: m.flexible === 'si', wa: m.whatsapp, people,
  };
}

// Plantilla base: HTML sencillo con estilos en línea (compatible con Gmail, Outlook y Apple Mail).
function layout({ preheader, title, body }) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>${esc(title)}</title></head>
<body style="margin:0;background:#F3F5F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0A1A33">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5F8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td style="background:#0A1A33;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700">${esc(BRAND)} <span style="float:right;background:#FFCB05;color:#0A1A33;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px">Reserva temporal</span></td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.55">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.2">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 28px;background:#F3F5F8;font-size:13px;line-height:1.5;color:#56657D">Es una reserva temporal con PNR, no un boleto emitido, y no sirve para volar. La aceptación final depende de cada aerolínea y autoridad migratoria.<br>¿Dudas? Responde a este correo o escribe a <a href="mailto:${esc(support())}" style="color:#1D55D0">${esc(support())}</a>.</td></tr>
</table></td></tr></table></body></html>`;
}

function detailsTable(o) {
  const rows = [
    ['Pedido', o.ref],
    ['Ruta', `${o.from} → ${o.to}${o.round ? ' (ida y vuelta)' : ''}`],
    ['Salida', fmtDate(o.dep)],
    o.round ? ['Regreso', fmtDate(o.ret)] : null,
    o.act ? ['Se activa', fmtDate(o.act)] : null,
    ['Pasajeros', o.people.map((p) => p.name).join(', ')],
    o.flex ? ['Extra', 'Cambio flexible'] : null,
    ['Total pagado', `$${o.total} ${o.currency}`],
  ].filter(Boolean);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #DCE2EB;border-radius:12px;margin:18px 0;font-size:15px">${rows
    .map(([k, v], i) => `<tr><td style="padding:10px 14px;color:#56657D;${i ? 'border-top:1px solid #E9EDF3;' : ''}width:120px">${esc(k)}</td><td style="padding:10px 14px;font-weight:600;${i ? 'border-top:1px solid #E9EDF3;' : ''}">${esc(v)}</td></tr>`)
    .join('')}</table>`;
}
const detailsText = (o) => [
  `Pedido: ${o.ref}`, `Ruta: ${o.from} → ${o.to}${o.round ? ' (ida y vuelta)' : ''}`, `Salida: ${fmtDate(o.dep)}`,
  o.round && `Regreso: ${fmtDate(o.ret)}`, o.act && `Se activa: ${fmtDate(o.act)}`,
  `Pasajeros: ${o.people.map((p) => p.name).join(', ')}`, o.flex && 'Extra: cambio flexible', `Total pagado: $${o.total} ${o.currency}`,
].filter(Boolean).join('\n');

async function send({ to, subject, html, text, idempotencyKey, scheduledAt, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.log('EMAIL_OMITIDO (falta RESEND_API_KEY o EMAIL_FROM)', JSON.stringify({ subject, idempotencyKey }));
    return { skipped: true };
  }
  const body = { from, to: [to], subject, html, text, reply_to: replyTo || support() };
  if (scheduledAt) body.scheduled_at = scheduledAt;
  const r = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error(`Resend ${r.status}: ${err?.name || ''} ${err?.message || ''}`.trim());
  }
  return r.json();
}

// 1. Al pagar: confirmación al cliente
export function sendOrderConfirmation(o) {
  const title = 'Recibimos tu pedido';
  const html = layout({
    preheader: `Pedido ${o.ref}: estamos preparando tu reserva con PNR.`,
    title,
    body: `<p style="margin:0">Hola ${esc(o.people[0]?.name?.split(' ')[0] || '')}, ya recibimos tu pago. Estamos creando tu reserva en el sistema de la aerolínea y te enviaremos el código PNR a este correo.</p>
${detailsTable(o)}
<p style="margin:0 0 8px;font-weight:700">Qué sigue</p>
<ol style="margin:0;padding-left:20px;color:#3A4A63"><li>Te llega otro correo con el código PNR.</li><li>Verifícalo en la web de la aerolínea.</li><li>Muéstralo en el check-in, migración o tu solicitud de visa.</li></ol>
<p style="margin:16px 0 0;color:#3A4A63">Si no lo ves en unas horas, revisa la carpeta de spam o responde a este correo.</p>`,
  });
  const text = `${title}\n\nYa recibimos tu pago. Estamos creando tu reserva y te enviaremos el código PNR a este correo.\n\n${detailsText(o)}\n\nQué sigue:\n1. Te llega otro correo con el código PNR.\n2. Verifícalo en la web de la aerolínea.\n3. Muéstralo en el check-in, migración o tu solicitud de visa.\n\nEs una reserva temporal, no un boleto emitido. ¿Dudas? ${support()}`;
  return send({ to: o.email, subject: `Recibimos tu pedido ${o.ref} — ${BRAND}`, html, text, idempotencyKey: `confirm-${o.id}` });
}

// 2. Al pagar: aviso interno con todo lo necesario para crear la reserva
export function sendOrderNotification(o) {
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!to) return Promise.resolve({ skipped: true });
  const people = o.people.map((p, i) => `Pasajero ${i + 1}: ${p.name} (${p.nat})`).join('\n');
  const text = `Nuevo pedido pagado\n\n${detailsText(o)}\n\n${people}\nCorreo: ${o.email}\nWhatsApp: ${o.wa || '—'}\nSesión Stripe: ${o.id}`;
  const html = layout({ preheader: `Pedido ${o.ref} pagado`, title: 'Nuevo pedido pagado', body: `<pre style="white-space:pre-wrap;font:14px/1.5 ui-monospace,Menlo,monospace;margin:0">${esc(text)}</pre>` });
  return send({ to, subject: `[Pedido] ${o.ref} · ${o.from} → ${o.to} · $${o.total}`, html, text, idempotencyKey: `notify-${o.id}`, replyTo: o.email });
}

// 3. Cuando exista el PNR real (lo devuelve el proveedor, p. ej. Duffel). Nunca inventar un PNR.
//    pnr: código real; airline: nombre; checkUrl: web de la aerolínea para verificar; expiresAt: Date en que vence.
export async function sendPnrEmail(o, { pnr, airline, checkUrl, expiresAt, flight }) {
  if (!pnr || !expiresAt) throw new Error('sendPnrEmail requiere un PNR real y su vencimiento');
  const exp = new Date(expiresAt);
  const expText = exp.toLocaleString('es', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }) + ' (UTC)';
  const title = 'Tu reserva está lista';
  const html = layout({
    preheader: `Código PNR ${pnr}. Válido hasta ${expText}.`,
    title,
    body: `<p style="margin:0">Este es tu código de reserva${flight ? ` para el vuelo ${esc(flight)}` : ''}. Puedes verificarlo en la web de ${esc(airline || 'la aerolínea')}, en la sección "Gestionar reserva", con el código y tu apellido.</p>
<p style="margin:18px 0;text-align:center"><span style="display:inline-block;font-size:32px;font-weight:800;letter-spacing:.12em;background:#F3F5F8;border:2px dashed #DCE2EB;border-radius:12px;padding:12px 22px">${esc(pnr)}</span></p>
<p style="margin:0;text-align:center;color:#3A4A63">Válido hasta <strong>${esc(expText)}</strong></p>
${detailsTable(o)}
${checkUrl ? `<p style="margin:0;text-align:center"><a href="${esc(checkUrl)}" style="display:inline-block;background:#FFCB05;color:#0A1A33;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:12px">Verificar en la aerolínea</a></p>` : ''}`,
  });
  const text = `${title}\n\nCódigo PNR: ${pnr}\nAerolínea: ${airline || ''}\nVálido hasta: ${expText}\n${checkUrl ? `Verificar: ${checkUrl}\n` : ''}\n${detailsText(o)}`;
  const sent = await send({ to: o.email, subject: `Tu PNR ${pnr} — ${BRAND}`, html, text, idempotencyKey: `pnr-${o.id}` });

  // Recordatorio 6 h antes de que venza (si todavía falta tiempo para eso).
  const remindAt = new Date(exp.getTime() - 6 * 3600 * 1000);
  if (remindAt.getTime() > Date.now() + 15 * 60 * 1000) {
    const rTitle = 'Tu reserva vence en 6 horas';
    await send({
      to: o.email,
      subject: `${rTitle} — ${BRAND}`,
      scheduledAt: remindAt.toISOString(),
      idempotencyKey: `remind-${o.id}`,
      html: layout({ preheader: `PNR ${pnr}`, title: rTitle, body: `<p style="margin:0">Tu reserva <strong>${esc(pnr)}</strong> se cancela sola el ${esc(expText)}. No tienes que hacer nada. Si todavía la necesitas para otro trámite, pide una nueva en <a href="${esc(site())}/order" style="color:#1D55D0">${esc(site().replace(/^https?:\/\//, ''))}</a>.</p>` }),
      text: `${rTitle}\n\nTu reserva ${pnr} se cancela sola el ${expText}. No tienes que hacer nada. Si todavía la necesitas, pide una nueva en ${site()}/order`,
    });
  }
  return sent;
}

// Aviso interno cuando la reserva no se pudo crear sola (hay que hacerla a mano o reembolsar).
export function sendOpsAlert(o, problem) {
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!to) { console.error('OPS_ALERT', o.id, problem); return Promise.resolve({ skipped: true }); }
  const text = `Acción necesaria en el pedido ${o.ref}\n\n${problem}\n\n${detailsText(o)}\nCorreo: ${o.email}\nTeléfono: ${o.wa || '—'}\nSesión Stripe: ${o.id}\n\nOpciones: crear la reserva a mano en el panel de Duffel o reembolsar desde Stripe.`;
  return send({ to, subject: `[Acción] Pedido ${o.ref}: ${problem.slice(0, 80)}`, text, html: layout({ preheader: problem, title: 'Acción necesaria', body: `<pre style="white-space:pre-wrap;font:14px/1.5 ui-monospace,Menlo,monospace;margin:0">${esc(text)}</pre>` }), idempotencyKey: `ops-${o.id}-${problem.length}` });
}

export const _test = { esc, layout, detailsTable };

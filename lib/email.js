// Correos de seguimiento al cliente, enviados con la API de Resend (sin SDK).
// Variables de entorno:
//   RESEND_API_KEY      — clave de Resend (obligatoria para enviar; sin ella solo se registra en los logs)
//   EMAIL_FROM          — remitente verificado en Resend, p. ej. "OnwardTicketNow <reservas@onwardticketnow.com>"
//   SUPPORT_EMAIL       — correo de soporte que ve el cliente (reply-to)
//   ORDER_NOTIFY_EMAIL  — tu correo, para recibir un aviso por cada pedido pagado
//
// Secuencia de seguimiento:
//   1. sendOrderConfirmation  → al pagar (desde el webhook). "Recibimos tu pedido".
//   2. sendOrderNotification  → al pagar, para ti, con todos los datos para crear la reserva.
//   3. sendPnrEmail           → cuando exista el PNR real (paso Duffel). Programa además
//                               un recordatorio unas horas antes de que venza la reserva.
// Los correos al cliente van en su idioma (metadata "idioma" del pedido); los avisos internos, en español.
import { BRAND, CANONICAL, CONTACT_EMAIL } from './config.js';
import { getDict } from './i18n/index.js';
import { buildReservationPdf } from './pdf.js';

const API = 'https://api.resend.com/emails';
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = () => process.env.SITE_URL || CANONICAL;
const support = () => process.env.SUPPORT_EMAIL || CONTACT_EMAIL;

function fmtDate(iso, locale = 'es') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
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
    lang: m.idioma === 'en' ? 'en' : 'es', // pedidos anteriores al cambio no tienen idioma: eran en español
  };
}

// Plantilla base: HTML sencillo con estilos en línea (compatible con Gmail, Outlook y Apple Mail).
function layout({ preheader, title, body, lang = 'es' }) {
  const E = getDict(lang).email;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>${esc(title)}</title></head>
<body style="margin:0;background:#F3F5F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0A1A33">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5F8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td style="background:#0A1A33;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700">${esc(BRAND)} <span style="float:right;background:#FFCB05;color:#0A1A33;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px">${esc(E.tag)}</span></td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.55">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.2">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 28px;background:#F3F5F8;font-size:13px;line-height:1.5;color:#56657D">${esc(E.footer)}<br>${esc(E.questions)} <a href="mailto:${esc(support())}" style="color:#1D55D0">${esc(support())}</a>.</td></tr>
</table></td></tr></table></body></html>`;
}

function detailRows(o, lang = 'es') {
  const D = getDict(lang);
  const T = D.email.rows;
  const d = (v) => fmtDate(v, D.dateLocale);
  return [
    [T.order, o.ref],
    [T.route, `${o.from} → ${o.to}${o.round ? T.roundTag : ''}`],
    [T.dep, d(o.dep)],
    o.round ? [T.ret, d(o.ret)] : null,
    o.act ? [T.act, d(o.act)] : null,
    [T.pax, o.people.map((p) => p.name).join(', ')],
    o.flex ? [T.extra, T.flex] : null,
    [T.total, `$${o.total} ${o.currency}`],
  ].filter(Boolean);
}

function detailsTable(o, lang = 'es') {
  const rows = detailRows(o, lang);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #DCE2EB;border-radius:12px;margin:18px 0;font-size:15px">${rows
    .map(([k, v], i) => `<tr><td style="padding:10px 14px;color:#56657D;${i ? 'border-top:1px solid #E9EDF3;' : ''}width:120px">${esc(k)}</td><td style="padding:10px 14px;font-weight:600;${i ? 'border-top:1px solid #E9EDF3;' : ''}">${esc(v)}</td></tr>`)
    .join('')}</table>`;
}
const detailsText = (o, lang = 'es') => detailRows(o, lang).map(([k, v]) => `${k}: ${v}`).join('\n');

async function send({ to, subject, html, text, idempotencyKey, scheduledAt, replyTo, attachments }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.log('EMAIL_OMITIDO (falta RESEND_API_KEY o EMAIL_FROM)', JSON.stringify({ subject, idempotencyKey }));
    return { skipped: true };
  }
  const body = { from, to: [to], subject, html, text, reply_to: replyTo || support() };
  if (scheduledAt) body.scheduled_at = scheduledAt;
  if (attachments?.length) body.attachments = attachments; // [{ filename, content: base64 }]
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
  const lang = o.lang || 'es';
  const C = getDict(lang).email.confirm;
  const title = C.title;
  const html = layout({
    lang,
    preheader: C.pre(o.ref),
    title,
    body: `<p style="margin:0">${esc(C.hello(o.people[0]?.name?.split(' ')[0] || ''))}</p>
${detailsTable(o, lang)}
<p style="margin:0 0 8px;font-weight:700">${esc(C.next)}</p>
<ol style="margin:0;padding-left:20px;color:#3A4A63">${C.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
<p style="margin:16px 0 0;color:#3A4A63">${esc(C.spam)}</p>`,
  });
  const text = `${title}\n\n${C.textIntro}\n\n${detailsText(o, lang)}\n\n${C.next}:\n${C.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\n${C.textFoot} ${support()}`;
  return send({ to: o.email, subject: C.subject(o.ref), html, text, idempotencyKey: `confirm-${o.id}` });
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
//    itinerary/passengers: datos reales de la orden de Duffel, para el PDF adjunto (lib/pdf.js).
export async function sendPnrEmail(o, { pnr, airline, checkUrl, expiresAt, flight, itinerary = [], passengers = [] }) {
  if (!pnr || !expiresAt) throw new Error('sendPnrEmail requiere un PNR real y su vencimiento');
  const lang = o.lang || 'es';
  const D = getDict(lang);
  const T = D.email.pnr;
  const exp = new Date(expiresAt);
  const expText = exp.toLocaleString(D.dateLocale, { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }) + ' (UTC)';
  const title = T.title;

  // PDF de la reserva. Si fallara, el correo sale igual (el PNR es lo importante) y queda en los logs.
  let attachments;
  try {
    const pdf = await buildReservationPdf({ o, pnr, airline, expText, itinerary, passengers, site: site().replace(/^https?:\/\/(www\.)?/, ''), support: support() });
    attachments = [{ filename: D.email.pdf.file(pnr), content: pdf.toString('base64') }];
  } catch (e) { console.error('PDF_ERROR', o.id, e.message); }

  const html = layout({
    lang,
    preheader: T.pre(pnr, expText),
    title,
    body: `<p style="margin:0">${esc(T.intro(flight, airline))}</p>
<p style="margin:18px 0;text-align:center"><span style="display:inline-block;font-size:32px;font-weight:800;letter-spacing:.12em;background:#F3F5F8;border:2px dashed #DCE2EB;border-radius:12px;padding:12px 22px">${esc(pnr)}</span></p>
<p style="margin:0;text-align:center;color:#3A4A63">${esc(T.validUntil)} <strong>${esc(expText)}</strong></p>
${detailsTable(o, lang)}
${attachments ? `<p style="margin:0 0 16px;color:#3A4A63">${esc(T.attached)}</p>` : ''}
${checkUrl ? `<p style="margin:0;text-align:center"><a href="${esc(checkUrl)}" style="display:inline-block;background:#FFCB05;color:#0A1A33;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:12px">${esc(T.verify)}</a></p>` : ''}`,
  });
  const text = `${title}\n\n${T.code}: ${pnr}\n${T.airline}: ${airline || ''}\n${T.validUntil}: ${expText}\n${checkUrl ? `${T.verifyText}: ${checkUrl}\n` : ''}\n${detailsText(o, lang)}`;
  const sent = await send({ to: o.email, subject: T.subject(pnr), html, text: attachments ? `${text}\n\n${T.attached}` : text, idempotencyKey: `pnr-${o.id}`, attachments });

  // Recordatorio 6 h antes de que venza (si todavía falta tiempo para eso).
  const remindAt = new Date(exp.getTime() - 6 * 3600 * 1000);
  if (remindAt.getTime() > Date.now() + 15 * 60 * 1000) {
    const M = D.email.remind;
    const url = `${site()}/${lang}/order`;
    await send({
      to: o.email,
      subject: `${M.title} | ${BRAND}`,
      scheduledAt: remindAt.toISOString(),
      idempotencyKey: `remind-${o.id}`,
      html: layout({ lang, preheader: `PNR ${pnr}`, title: M.title, body: `<p style="margin:0">${esc(M.body(pnr, expText))} <a href="${esc(url)}" style="color:#1D55D0">${esc(site().replace(/^https?:\/\//, ''))}</a>.</p>` }),
      text: `${M.title}\n\n${M.body(pnr, expText)} ${url}`,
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

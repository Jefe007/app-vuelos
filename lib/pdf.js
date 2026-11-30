// PDF de la reserva que se adjunta al correo del PNR. Se genera en el servidor con pdf-lib (sin navegador).
// Solo usa datos reales: el PNR, el itinerario y los pasajeros que devuelve Duffel, y el pedido de Stripe.
// Nunca inventar datos: si un campo no viene, no se muestra. El PDF deja claro que es una reserva temporal.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { BRAND } from './config.js';
import { getDict } from './i18n/index.js';

const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = {
  navy: hex('#0A1A33'), yellow: hex('#FFCB05'), ink: hex('#0A1A33'), muted: hex('#56657D'),
  line: hex('#DCE2EB'), soft: hex('#F3F5F8'), note: hex('#FFF7D1'), white: rgb(1, 1, 1),
};
const W = 595.28, H = 841.89, M = 40, CW = W - 2 * M;

// ---------- Formato ----------
// Duffel da horas locales sin zona ("2026-12-09T23:30:00"): se leen como texto, sin convertir.
const ymd = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
const hhmm = (iso) => (/T(\d{2}:\d{2})/.exec(iso || '') || [])[1] || '';
const up = (s, loc) => String(s || '').toLocaleUpperCase(loc).replace(/\./g, '');
export function fmtDay(iso, loc) { const d = ymd(iso); return d ? up(d.toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), loc) : ''; }
export function fmtWeekday(iso, loc) { const d = ymd(iso); return d ? up(d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }), loc).replace(',', '') : ''; }
export function fmtDuration(iso) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(iso || '');
  if (!m) return '';
  const h = (+m[1] || 0) * 24 + (+m[2] || 0), min = +m[3] || 0;
  return [h ? `${h} h` : '', min ? `${min} min` : ''].filter(Boolean).join(' ');
}
const minutesBetween = (a, b) => { const t = (s) => Date.parse(`${String(s).slice(0, 19)}Z`); const d = (t(b) - t(a)) / 60000; return Number.isFinite(d) && d > 0 ? d : 0; };
const fmtMinutes = (n) => fmtDuration(`PT${Math.floor(n / 60)}H${Math.round(n % 60)}M`);
function country(code, loc) { try { return code ? new Intl.DisplayNames([loc], { type: 'region' }).of(code) : ''; } catch { return code || ''; } }
const cityLine = (p, loc) => [p.city || p.name, country(p.country, loc)].filter(Boolean).join(', ');
// Nombre como en el PNR: APELLIDO/NOMBRE TÍTULO
const paxName = (p) => `${up(p.last)}/${up(p.first)}${p.title ? ` ${up(p.title)}` : ''}`.replace(/^\//, '');

// ---------- Construcción ----------
export async function buildReservationPdf({ o, pnr, airline, expText, itinerary = [], passengers = [], site = '', support = '', now = new Date() }) {
  if (!pnr) throw new Error('El PDF necesita un PNR real');
  const lang = o.lang === 'en' ? 'en' : 'es';
  const D = getDict(lang), T = D.email.pdf, loc = D.dateLocale;

  const doc = await PDFDocument.create();
  doc.setTitle(T.docTitle(pnr)); doc.setAuthor(BRAND); doc.setCreator(BRAND); doc.setProducer(BRAND);
  doc.setLanguage(lang); doc.setCreationDate(now); doc.setModificationDate(now);
  const F = { r: await doc.embedFont(StandardFonts.Helvetica), b: await doc.embedFont(StandardFonts.HelveticaBold), i: await doc.embedFont(StandardFonts.HelveticaOblique) };

  // Las fuentes estándar solo tienen caracteres latinos (WinAnsi): se quitan acentos raros y se cambia lo demás por "?".
  const okCache = new Map();
  const safe = (s) => [...String(s ?? '')].map((ch) => {
    if (!okCache.has(ch)) {
      let out = '?';
      for (const c of [ch, ch.normalize('NFD').replace(/[̀-ͯ]/g, '')]) { try { if (c) { F.r.encodeText(c); out = c; break; } } catch {} }
      okCache.set(ch, out);
    }
    return okCache.get(ch);
  }).join('');
  const width = (s, f, size) => f.widthOfTextAtSize(safe(s), size);
  const clip = (s, f, size, max) => { let t = safe(s); if (f.widthOfTextAtSize(t, size) <= max) return t; while (t && f.widthOfTextAtSize(`${t}…`, size) > max) t = t.slice(0, -1); return `${t}…`; };
  const wrap = (s, f, size, max) => {
    const lines = []; let cur = '';
    for (const w of safe(s).split(/\s+/).filter(Boolean)) { const n = cur ? `${cur} ${w}` : w; if (f.widthOfTextAtSize(n, size) > max && cur) { lines.push(cur); cur = w; } else cur = n; }
    if (cur) lines.push(cur); return lines;
  };

  let page, y; // y = distancia desde arriba
  const text = (s, x, top, { f = F.r, size = 10, color = C.ink, max, spacing } = {}) => {
    const t = max ? clip(s, f, size, max) : safe(s);
    if (!t) return;
    if (spacing) { let cx = x; for (const ch of t) { page.drawText(ch, { x: cx, y: H - top - size * 0.8, size, font: f, color }); cx += f.widthOfTextAtSize(ch, size) + spacing; } return; }
    page.drawText(t, { x, y: H - top - size * 0.8, size, font: f, color });
  };
  const rect = (x, top, w, h, opts) => page.drawRectangle({ x, y: H - top - h, width: w, height: h, ...opts });
  const hline = (x1, x2, top, { color = C.line, dash, thickness = 0.8 } = {}) => page.drawLine({ start: { x: x1, y: H - top }, end: { x: x2, y: H - top }, color, thickness, dashArray: dash });
  const vline = (x, t1, t2, { color = C.line, dash } = {}) => page.drawLine({ start: { x, y: H - t1 }, end: { x, y: H - t2 }, color, thickness: 0.8, dashArray: dash });
  const label = (s, x, top, max) => text(s, x, top, { size: 7.5, color: C.muted, max });

  const segs = itinerary.flatMap((sl) => sl.segments || []);
  const footer = () => {
    hline(M, W - M, H - 46);
    text(T.footer(site, support), M, H - 38, { size: 8, color: C.muted, max: CW * 0.6 });
    const g = `${T.generated}: ${now.toLocaleString(loc, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`;
    text(g, W - M - width(g, F.r, 8), H - 38, { size: 8, color: C.muted });
    if (segs.length) text(T.localTimes, M, H - 26, { size: 7.5, color: C.muted, f: F.i });
  };
  const newPage = (first) => {
    if (page) footer();
    page = doc.addPage([W, H]);
    // Cabecera de marca: banda azul noche con la etiqueta amarilla de "reserva temporal"
    const bh = first ? 62 : 40;
    rect(0, 0, W, bh, { color: C.navy });
    text(BRAND, M, first ? 22 : 13, { f: F.b, size: first ? 19 : 13, color: C.white });
    const tw = width(T.tag, F.b, 8.5) + 20;
    rect(W - M - tw, first ? 21 : 11, tw, 19, { color: C.yellow });
    text(T.tag, W - M - tw + 10, first ? 26.5 : 16.5, { f: F.b, size: 8.5, color: C.navy });
    if (!first) text(`PNR ${pnr}`, W - M - tw - 14 - width(`PNR ${pnr}`, F.b, 10), 15, { f: F.b, size: 10, color: C.white });
    y = bh + 26;
  };
  const ensure = (h) => { if (y + h > H - 64) newPage(false); };

  newPage(true);

  // Título: fechas y destino
  const first = segs[0], last = segs[segs.length - 1];
  const d1 = fmtDay(first?.dep || o.dep, loc), d2 = fmtDay(last?.arr || (o.round ? o.ret : ''), loc);
  const dest = itinerary[0]?.destination?.city || o.to?.replace(/\s*\([A-Z]{3}\)\s*$/, '') || '';
  let x = M;
  const dates = d2 && d2 !== d1 ? `${d1}  ›  ${d2}` : d1;
  text(dates, x, y + 4, { f: F.b, size: 11 }); x += width(dates, F.b, 11) + 14;
  text(T.tripTo, x, y + 4, { size: 11 }); x += width(T.tripTo, F.r, 11) + 5;
  text(up(dest, loc), x, y, { f: F.b, size: 17, max: W - M - x });
  y += 28; hline(M, W - M, y, { color: hex('#9AA6B8') }); y += 16;

  // Pasajeros (izquierda) y código PNR (derecha)
  const people = passengers.length ? passengers : o.people.map((p) => ({ first: p.first, last: p.last, title: '' }));
  const boxW = 212, boxX = W - M - boxW, top0 = y;
  label(T.preparedFor, M, y);
  let ly = y + 13;
  for (const p of people) { text(paxName(p), M, ly, { f: F.b, size: 11, max: boxX - M - 16 }); ly += 15; }
  ly += 6;
  text(`${T.order}: ${o.ref}`, M, ly, { size: 9, color: C.muted }); ly += 13;
  if (airline) { text(`${T.airline}: ${airline}`, M, ly, { size: 9, color: C.muted, max: boxX - M - 16 }); ly += 13; }

  const boxH = 92;
  rect(boxX, top0 - 4, boxW, boxH, { color: C.navy });
  rect(boxX, top0 - 4, 5, boxH, { color: C.yellow });
  text(T.pnr, boxX + 16, top0 + 6, { size: 6.8, color: hex('#B9C3D3'), max: boxW - 24 });
  text(pnr, boxX + 16, top0 + 20, { f: F.b, size: 28, color: C.yellow, spacing: 3 });
  text(T.validUntil, boxX + 16, top0 + 56, { size: 7.5, color: hex('#B9C3D3') });
  text(expText, boxX + 16, top0 + 67, { f: F.b, size: 9, color: C.white, max: boxW - 24 });
  y = Math.max(ly, top0 + boxH) + 14;
  hline(M, W - M, y); y += 22;

  // Itinerario: un bloque por tramo (ida / regreso), una tarjeta por vuelo
  const CARD = 124, c1 = 168, c3 = 140, c2 = CW - c1 - c3;
  itinerary.forEach((sl, si) => {
    const sg = sl.segments || [];
    if (!sg.length) return;
    ensure(30 + CARD);
    rect(M, y + 1, 9, 9, { color: C.yellow });
    const head = `${si === 0 ? T.departure : T.ret}: `;
    text(head, M + 16, y, { size: 11.5 });
    const hx = M + 19 + width(head, F.r, 11.5);
    const day = fmtWeekday(sg[0].dep, loc);
    text(day, hx, y, { f: F.b, size: 11.5 });
    text(T.verifyTimes, hx + width(day, F.b, 11.5) + 12, y + 2.5, { f: F.i, size: 7.5, color: C.muted });
    y += 22;

    sg.forEach((s, k) => {
      if (k > 0) {
        const wait = minutesBetween(sg[k - 1].arr, s.dep);
        const msg = `${T.connection(s.from.code, s.from.city)}${wait ? ` · ${fmtMinutes(wait)}` : ''}`;
        ensure(22 + CARD);
        text(msg, M + 12, y, { f: F.i, size: 8.5, color: C.muted }); y += 16;
      }
      ensure(CARD + 8);
      const t = y;
      rect(M, t, CW, CARD, { borderColor: hex('#B5BFCD'), borderWidth: 0.8 });
      rect(M + 0.4, t + 0.4, c1, CARD - 0.8, { color: C.soft });
      vline(M + c1, t, t + CARD, { color: hex('#B5BFCD') });
      vline(M + c1 + c2, t, t + CARD, { dash: [2, 2] });

      // Columna 1: aerolínea y vuelo
      let cy = t + 12; const lx = M + 12, lw = c1 - 24;
      for (const ln of wrap(up(s.carrier, loc), F.b, 11, lw).slice(0, 2)) { text(ln, lx, cy, { f: F.b, size: 11 }); cy += 13; }
      text(s.flight, lx, cy, { f: F.b, size: 11 }); cy += 15;
      if (s.operatedBy) { text(`${T.operatedBy} ${s.operatedBy}`, lx, cy, { size: 7, color: C.muted, max: lw }); cy += 10; }
      hline(lx, M + c1 - 12, cy, { dash: [2, 2] }); cy += 7;
      const dur = fmtDuration(s.duration);
      if (dur) { label(T.duration, lx, cy); text(dur, lx, cy + 9, { size: 9.5 }); cy += 22; }
      if (s.cabin) { label(`${T.cabin}: ${s.cabin}`, lx, cy, lw); cy += 11; }
      if (cy + 20 <= t + CARD) { label(T.status, lx, cy); text(T.statusValue, lx, cy + 9, { f: F.b, size: 9.5, max: lw }); }

      // Columna 2: origen → destino, horas y terminales
      const mx = M + c1, half = c2 / 2;
      [[s.from, T.departs, s.dep], [s.to, T.arrives, s.arr]].forEach(([p, lab, when], j) => {
        const px = mx + 12 + j * half, pw = half - 20;
        text(p.code, px, t + 12, { f: F.b, size: 13 });
        text(cityLine(p, loc), px, t + 28, { size: 8, color: C.muted, max: pw });
        label(lab, px, t + 52);
        text(hhmm(when), px, t + 62, { f: F.b, size: 22 });
        const dd = fmtDay(when, loc);
        if (dd) text(dd, px, t + 86, { size: 7.5, color: C.muted });
        if (p.terminal) { label(T.terminal, px, t + 98); text(p.terminal, px, t + 107, { f: F.b, size: 9.5 }); }
      });
      hline(mx, mx + c2, t + 43, { dash: [2, 2] });
      vline(mx + half, t + 43, t + CARD, { dash: [2, 2] });

      // Columna 3: avión, distancia, escalas
      const rx = M + c1 + c2 + 12, rw = c3 - 24; let ry = t + 12;
      if (s.aircraft) { label(T.aircraft, rx, ry); const al = wrap(up(s.aircraft, loc), F.b, 9.5, rw).slice(0, 2); al.forEach((ln, i) => text(ln, rx, ry + 9 + i * 11, { f: F.b, size: 9.5 })); ry += 14 + al.length * 11; }
      if (s.distanceKm) {
        const km = Math.round(s.distanceKm), mi = Math.round(s.distanceKm * 0.621371), n = (v) => v.toLocaleString(loc);
        label(T.distance, rx, ry); text(lang === 'en' ? `${n(mi)} mi (${n(km)} km)` : `${n(km)} km (${n(mi)} mi)`, rx, ry + 9, { size: 9.5, max: rw }); ry += 25;
      }
      label(T.stops, rx, ry); text(s.stops ? T.stopsN(s.stops) : T.direct, rx, ry + 9, { size: 9.5 });
      y = t + CARD + 12;
    });
    y += 8;
  });

  // Sin itinerario detallado (no debería pasar con Duffel): se muestra la ruta del pedido
  if (!segs.length) {
    const rows = getDict(lang).email.rows;
    label(rows.route, M, y); text(`${o.from} → ${o.to}`.replace('→', '>'), M, y + 10, { f: F.b, size: 11, max: CW }); y += 32;
  }

  // Tabla de pasajeros
  ensure(26 + people.length * 22);
  const cols = [M + 12, M + CW * 0.48, M + CW * 0.75];
  rect(M, y, CW, 22, { color: C.soft });
  [T.passenger, T.seats, T.booking].forEach((h, i) => text(h, cols[i], y + 7, { f: F.b, size: 8.5 }));
  y += 22;
  for (const p of people) {
    text(paxName(p), cols[0], y + 7, { size: 9.5, max: cols[1] - cols[0] - 10 });
    text(T.seatsValue, cols[1], y + 7, { size: 9.5 });
    text(T.bookingValue, cols[2], y + 7, { f: F.b, size: 9.5 });
    y += 22; hline(M, W - M, y);
  }
  y += 20;

  // Aviso: cómo verificar y que es una reserva temporal (obligatorio que se vea)
  const how = wrap(T.how(airline), F.r, 9, CW - 30), notice = wrap(T.notice(expText), F.r, 9, CW - 30);
  const nh = 22 + how.length * 12 + 8 + notice.length * 12 + 10;
  ensure(nh);
  rect(M, y, CW, nh, { color: C.note });
  rect(M, y, 4, nh, { color: C.yellow });
  let ny = y + 12;
  text(T.howTitle, M + 16, ny, { f: F.b, size: 10 }); ny += 16;
  how.forEach((ln) => { text(ln, M + 16, ny, { size: 9 }); ny += 12; }); ny += 8;
  notice.forEach((ln) => { text(ln, M + 16, ny, { size: 9, f: F.b }); ny += 12; });
  y += nh;

  footer();
  return Buffer.from(await doc.save());
}

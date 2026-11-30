// Pruebas del PDF de la reserva (lib/pdf.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { buildReservationPdf, fmtDuration, fmtWeekday } from '../lib/pdf.js';
import { itineraryFrom } from '../lib/duffel.js';

const P = (iata, city, cc) => ({ iata_code: iata, city_name: city, iata_country_code: cc, name: city });
const order = { slices: [{ origin: P('YYZ', 'Toronto', 'CA'), destination: P('BOG', 'Bogotá', 'CO'), segments: [{
  origin: P('YYZ', 'Toronto', 'CA'), destination: P('BOG', 'Bogotá', 'CO'), origin_terminal: '1', destination_terminal: '1',
  departing_at: '2026-12-09T23:30:00', arriving_at: '2026-12-10T05:20:00', duration: 'PT5H50M',
  marketing_carrier: { iata_code: 'ZZ', name: 'Duffel Airways' }, operating_carrier: { name: 'Duffel Airways' }, marketing_carrier_flight_number: '94',
  aircraft: { name: 'Boeing 787-8' }, distance: '4368', passengers: [{ cabin_class_marketing_name: 'Economy' }], stops: [],
}] }] };
const base = { o: { lang: 'en', ref: 'ABCD1234', from: 'Toronto (YYZ)', to: 'Bogotá (BOG)', dep: '2026-12-09', people: [{ first: 'Ana', last: 'Pérez' }] }, pnr: 'RZPNX8', airline: 'Duffel Airways', expText: 'Dec 11, 2026', site: 'onwardticketnow.com', support: 'help@onwardticketnow.com' };

test('formatos: duración ISO 8601 y día de la semana sin cambiar la hora local', () => {
  assert.equal(fmtDuration('PT5H50M'), '5 h 50 min');
  assert.equal(fmtDuration('P1DT2H'), '26 h');
  assert.equal(fmtDuration('raro'), '');
  assert.equal(fmtWeekday('2026-12-09T23:30:00', 'es'), 'MIÉRCOLES 9 DIC');
  assert.equal(fmtWeekday('2026-12-09T23:30:00', 'en'), 'WEDNESDAY DEC 9');
});

test('itinerario de Duffel → datos del PDF', () => {
  const [sl] = itineraryFrom(order);
  assert.equal(sl.segments[0].flight, 'ZZ 94');
  assert.equal(sl.segments[0].from.terminal, '1');
  assert.equal(sl.segments[0].distanceKm, 4368);
  assert.equal(sl.segments[0].operatedBy, '', 'no repite "operado por" si es la misma aerolínea');
});

test('genera un PDF válido de una página, con título en el idioma del cliente', async () => {
  for (const lang of ['en', 'es']) {
    const buf = await buildReservationPdf({ ...base, o: { ...base.o, lang }, itinerary: itineraryFrom(order), passengers: [{ first: 'ANA', last: 'PEREZ', title: 'ms' }] });
    const doc = await PDFDocument.load(buf);
    assert.equal(doc.getPageCount(), 1);
    assert.equal(doc.getTitle(), lang === 'es' ? 'Reserva de vuelo RZPNX8' : 'Flight reservation RZPNX8');
  }
});

test('no falla con nombres o ciudades fuera del alfabeto latino ni sin itinerario', async () => {
  const buf = await buildReservationPdf({ ...base, o: { ...base.o, to: '東京 (HND)', people: [{ first: 'Ζωή', last: 'Łukasz-Øster' }] } });
  assert.ok((await PDFDocument.load(buf)).getPageCount() >= 1);
});

test('sin PNR real no hay PDF', async () => {
  await assert.rejects(() => buildReservationPdf({ ...base, pnr: '' }), /PNR real/);
});

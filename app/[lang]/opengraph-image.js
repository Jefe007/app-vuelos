import { ImageResponse } from 'next/og';
import { BRAND, PRICES } from '@/lib/config';
import { LOCALES, getDict } from '@/lib/i18n';

// Imagen para compartir en redes (WhatsApp, X, Facebook, Slack…), una por idioma. Next la genera en el build
// y la añade a og:image y twitter:image de todas las páginas del idioma.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${BRAND}`;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

const COPY = {
  en: { line: 'Proof of onward travel in minutes', sub: 'Real flight reservation · verifiable PNR · valid 48 h', price: `From $${PRICES.oneWay}`, tag: 'Temporary reservation, not a ticket' },
  es: { line: 'Tu prueba de salida en minutos', sub: 'Reserva de vuelo real · PNR verificable · válida 48 h', price: `Desde $${PRICES.oneWay}`, tag: 'Reserva temporal, no es un boleto' },
};

export default async function Image({ params }) {
  const { lang } = await params;
  const c = COPY[getDict(lang).lang];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0A1A33', color: '#fff', padding: 72, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: '#FFCB05', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#0A1A33" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 16l20-8-6 12-3-5-5-2z" /></svg>
          </div>
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 700 }}>OnwardTicket<span style={{ color: '#FFCB05' }}>Now</span></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, maxWidth: 1000 }}>{c.line}</div>
          <div style={{ fontSize: 34, color: '#C6D3E6' }}>{c.sub}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', background: '#FFCB05', color: '#0A1A33', fontSize: 38, fontWeight: 800, padding: '14px 30px', borderRadius: 16 }}>{c.price}</div>
          <div style={{ fontSize: 26, color: '#C6D3E6' }}>{c.tag}</div>
        </div>
      </div>
    ),
    size,
  );
}

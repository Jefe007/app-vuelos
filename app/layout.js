import { Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

// Cuerpo con la fuente del sistema (SF en Apple, Segoe en Windows); títulos con Bricolage Grotesque.
const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display', display: 'swap' });

export const metadata = {
  title: 'VueloPuente — Prueba de salida con PNR verificable',
  description: 'Reserva de vuelo real con código PNR, válida 48 horas, para check-in, migración o solicitud de visa. Desde $14.',
  openGraph: { title: 'VueloPuente — Onward ticket con PNR', description: 'Tu prueba de salida en minutos. Desde $14.', type: 'website' },
};

export const viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F3F5F8' }, { media: '(prefers-color-scheme: dark)', color: '#07111F' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={display.variable}>
      <body>{children}</body>
    </html>
  );
}

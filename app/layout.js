import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-grotesk' });

export const metadata = {
  title: 'VueloPuente — Prueba de salida con PNR verificable',
  description: 'Reserva de vuelo real con código PNR, válida 48 horas, para check-in, migración o solicitud de visa. Desde $14.',
  openGraph: { title: 'VueloPuente — Onward ticket con PNR', description: 'Tu prueba de salida en minutos. Desde $14.', type: 'website' },
};

export const viewport = { themeColor: '#F6F7F9', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${inter.variable} ${grotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}

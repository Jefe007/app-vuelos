import { notFound } from 'next/navigation';
import { Bricolage_Grotesque } from 'next/font/google';
import { BRAND, CANONICAL } from '@/lib/config';
import { LOCALES, isLocale, getDict } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import '../globals.css';

// Cuerpo con la fuente del sistema (SF en Apple, Segoe en Windows); títulos con Bricolage Grotesque.
const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display', display: 'swap' });

export const dynamicParams = false; // solo /en y /es
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  return {
    metadataBase: new URL(CANONICAL),
    title: t.meta.title,
    description: t.meta.description,
    applicationName: BRAND,
    alternates: alternates(lang, ''),
    openGraph: {
      title: t.meta.ogTitle, description: t.meta.ogDescription, type: 'website', siteName: BRAND,
      url: `/${lang}`, locale: t.ogLocale, alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => getDict(l).ogLocale),
    },
    twitter: { card: 'summary_large_image', title: t.meta.ogTitle, description: t.meta.ogDescription },
  };
}

export const viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F3F5F8' }, { media: '(prefers-color-scheme: dark)', color: '#07111F' }],
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={display.variable}>
      <body>{children}</body>
    </html>
  );
}

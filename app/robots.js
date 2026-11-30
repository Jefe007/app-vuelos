import { CANONICAL } from '@/lib/config';

export default function robots() {
  // En las vistas previas de Vercel no se indexa nada; solo en producción.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/en/thanks', '/es/thanks'] },
    sitemap: `${CANONICAL}/sitemap.xml`,
    host: CANONICAL,
  };
}

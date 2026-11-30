import { CANONICAL } from '@/lib/config';

// Buscadores y asistentes de IA que pueden leer el sitio (búsqueda, citas y respuestas).
// Cada bot con su propio grupo ignora el grupo "*", así que todos repiten el disallow de la API.
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Applebot',
  'Bingbot', 'DuckAssistBot', 'MistralAI-User', 'CCBot',
];

export default function robots() {
  // En las vistas previas de Vercel no se indexa nada; solo en producción.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return { rules: { userAgent: '*', disallow: '/' } };
  // Las páginas de gracias no se bloquean aquí: llevan noindex, y Google tiene que poder leerlo.
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/api/' },
      { userAgent: AI_BOTS, allow: '/', disallow: '/api/' },
    ],
    sitemap: `${CANONICAL}/sitemap.xml`,
  };
}

// Límite simple por IP en memoria. En Vercel cada instancia tiene su propia memoria,
// así que frena abusos básicos pero no es un límite global (para eso: Upstash/Vercel KV o el firewall de Vercel).
const hits = new Map();
export function rateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const e = hits.get(key);
  if (!e || now - e.start > windowMs) { hits.set(key, { start: now, n: 1 }); return true; }
  e.n += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
  return e.n <= limit;
}
export const clientIp = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon';

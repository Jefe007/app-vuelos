import { NextResponse } from 'next/server';
import { duffelEnabled, searchPlaces } from '@/lib/duffel';
import { placeQueries } from '@/lib/place-aliases';
import { rateLimit, clientIp } from '@/lib/ratelimit';

// Autocompletar aeropuertos y ciudades. Hace de intermediario para que el token de Duffel no llegue al navegador.
// Duffel solo entiende inglés, así que "Londres" se busca también como "london" (lib/place-aliases.js).
export async function GET(req) {
  const q = (new URL(req.url).searchParams.get('q') || '').slice(0, 40);
  if (!duffelEnabled() || q.trim().length < 2) return NextResponse.json({ places: [] });
  if (!rateLimit(`places:${clientIp(req)}`, { limit: 90, windowMs: 60_000 })) return NextResponse.json({ places: [] }, { status: 429 });
  try {
    const lists = await Promise.all(placeQueries(q).map((v) => searchPlaces(v).catch(() => [])));
    const seen = new Set();
    const places = lists.flat().filter((p) => { const k = p.type + p.code; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8);
    return NextResponse.json({ places }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  } catch (e) {
    console.error('DUFFEL_PLACES', e.message);
    return NextResponse.json({ places: [] });
  }
}

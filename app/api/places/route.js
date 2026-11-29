import { NextResponse } from 'next/server';
import { duffelEnabled, searchPlaces } from '@/lib/duffel';
import { rateLimit, clientIp } from '@/lib/ratelimit';

// Autocompletar aeropuertos y ciudades. Hace de intermediario para que el token de Duffel no llegue al navegador.
export async function GET(req) {
  const q = new URL(req.url).searchParams.get('q') || '';
  if (!duffelEnabled() || q.trim().length < 2) return NextResponse.json({ places: [] });
  if (!rateLimit(`places:${clientIp(req)}`, { limit: 60, windowMs: 60_000 })) return NextResponse.json({ places: [] }, { status: 429 });
  try {
    const places = await searchPlaces(q);
    return NextResponse.json({ places }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  } catch (e) {
    console.error('DUFFEL_PLACES', e.message);
    return NextResponse.json({ places: [] });
  }
}

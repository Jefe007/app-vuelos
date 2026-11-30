import { NextResponse } from 'next/server';
import { isLocale, pickLocale } from './lib/i18n/index.js';

// Idiomas por ruta: /en/... y /es/...
//  - Las rutas sin idioma (/, /order, /gracias…) se redirigen al idioma guardado o al del navegador.
//  - El dominio viejo (vuelopuente.vercel.app) manda las páginas al dominio nuevo. Las /api/ no pasan por aquí,
//    así que el webhook de Stripe sigue funcionando en la dirección antigua.
const CANON_HOST = 'www.onwardticketnow.com';
const OLD_HOSTS = new Set(['vuelopuente.vercel.app']);
const LEGACY = { '/gracias': '/thanks' }; // enlaces de la versión anterior

export function middleware(req) {
  const url = req.nextUrl;
  if (OLD_HOSTS.has(req.headers.get('host'))) {
    return NextResponse.redirect(`https://${CANON_HOST}${url.pathname}${url.search}`, 308);
  }

  const seg = url.pathname.split('/')[1];
  if (isLocale(seg)) {
    const headers = new Headers(req.headers);
    headers.set('x-lang', seg); // para la página 404, que no recibe params
    const res = NextResponse.next({ request: { headers } });
    if (req.cookies.get('lang')?.value !== seg) res.cookies.set('lang', seg, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    return res;
  }

  const saved = req.cookies.get('lang')?.value;
  const lang = isLocale(saved) ? saved : pickLocale(req.headers.get('accept-language'));
  const path = LEGACY[url.pathname] || (url.pathname === '/' ? '' : url.pathname);
  const res = NextResponse.redirect(new URL(`/${lang}${path}${url.search}`, req.url), 307);
  res.headers.set('Vary', 'Accept-Language, Cookie');
  return res;
}

export const config = {
  // Todo menos la API, los archivos internos de Next, apple-icon y los archivos con extensión (icon.svg, robots.txt, llms.txt…)
  matcher: ['/((?!api/|_next/|apple-icon|.*\\..*).*)'],
};

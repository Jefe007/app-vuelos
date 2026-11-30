// Enlaces canónicos y hreflang: cada página existe en /en/... y /es/...
import { BRAND, CANONICAL } from './config.js';
import { LOCALES, DEFAULT_LOCALE } from './i18n/index.js';

export function alternates(lang, path = '') {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`]));
  languages['x-default'] = `/${DEFAULT_LOCALE}${path}`;
  return { canonical: `/${lang}${path}`, languages };
}

// Metadatos completos de una página: título, descripción, canonical/hreflang y tarjetas para redes con su propia URL.
// La imagen sale de app/[lang]/opengraph-image.js. Next solo la añade sola si la página no define openGraph,
// así que aquí se pone a mano.
export function pageMeta(lang, path, title, description, { noindex = false } = {}) {
  const images = [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: BRAND }];
  return {
    title, description,
    // Una página con noindex no declara canonical ni hreflang (serían señales contradictorias).
    alternates: noindex ? {} : alternates(lang, path),
    openGraph: { title, description, url: `/${lang}${path}`, type: 'website', siteName: BRAND, locale: lang === 'es' ? 'es_ES' : 'en_US', images },
    twitter: { card: 'summary_large_image', title, description, images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// Datos estructurados compartidos (schema.org). Sin reseñas ni valoraciones: no tenemos datos reales.
export const ORG_ID = `${CANONICAL}/#organization`;
export const SITE_ID = `${CANONICAL}/#website`;

export function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${CANONICAL}${path}` })),
  };
}

export function faqPage(lang, items) {
  return {
    '@type': 'FAQPage', inLanguage: lang,
    mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

// <script type="application/ld+json"> seguro (escapa "<" para que no pueda cerrar la etiqueta).
export const ldJson = (graph) => ({ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') });

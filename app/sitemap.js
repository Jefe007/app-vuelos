import { CANONICAL, LEGAL_REVIEWED, LEGAL_UPDATED, SITE_UPDATED } from '@/lib/config';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/i18n';
import { COUNTRIES, COUNTRIES_REVIEWED } from '@/lib/countries';
import { LEGAL_PAGES } from '@/lib/legal';

// Cada página en los dos idiomas, con sus alternativas hreflang. lastmod = fecha real del último cambio
// (no la del build: si cambia en cada deploy, Google deja de fiarse de ella).
const PAGES = [
  { path: '', updated: SITE_UPDATED },
  { path: '/order', updated: SITE_UPDATED },
  { path: '/onward-ticket', updated: COUNTRIES_REVIEWED },
  ...COUNTRIES.map((c) => ({ path: `/onward-ticket/${c.slug}`, updated: COUNTRIES_REVIEWED })),
  // Los textos legales entran cuando dejan de ser borrador.
  ...(LEGAL_REVIEWED ? LEGAL_PAGES.map((p) => ({ path: `/${p}`, updated: LEGAL_UPDATED })) : []),
];

export default function sitemap() {
  return PAGES.flatMap(({ path, updated }) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [l, `${CANONICAL}/${l}${path}`]));
    languages['x-default'] = `${CANONICAL}/${DEFAULT_LOCALE}${path}`;
    return LOCALES.map((l) => ({ url: `${CANONICAL}/${l}${path}`, lastModified: updated, alternates: { languages } }));
  });
}

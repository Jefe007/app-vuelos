import { CANONICAL } from '@/lib/config';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/i18n';

// Cada página en los dos idiomas, con sus alternativas hreflang.
const PAGES = [{ path: '', priority: 1 }, { path: '/order', priority: 0.8 }];

export default function sitemap() {
  return PAGES.flatMap(({ path, priority }) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [l, `${CANONICAL}/${l}${path}`]));
    languages['x-default'] = `${CANONICAL}/${DEFAULT_LOCALE}${path}`;
    return LOCALES.map((l) => ({ url: `${CANONICAL}/${l}${path}`, lastModified: new Date(), changeFrequency: 'weekly', priority, alternates: { languages } }));
  });
}

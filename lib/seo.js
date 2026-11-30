// Enlaces canónicos y hreflang: cada página existe en /en/... y /es/...
import { LOCALES, DEFAULT_LOCALE } from './i18n/index.js';

export function alternates(lang, path = '') {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`]));
  languages['x-default'] = `/${DEFAULT_LOCALE}${path}`;
  return { canonical: `/${lang}${path}`, languages };
}

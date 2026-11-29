// Idiomas del sitio: /en (inglés, por defecto) y /es (español).
import en from './en.js';
import es from './es.js';

export const LOCALES = ['en', 'es'];
export const DEFAULT_LOCALE = 'en';
export const isLocale = (v) => LOCALES.includes(v);
const dicts = { en, es };
export const getDict = (lang) => dicts[isLocale(lang) ? lang : DEFAULT_LOCALE];

// Elige idioma a partir de la cabecera Accept-Language ("es-VE,es;q=0.9,en;q=0.8" → "es").
export function pickLocale(acceptLanguage) {
  const prefs = String(acceptLanguage || '')
    .split(',')
    .map((part) => { const [tag, q] = part.trim().split(';q='); return { lang: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }; })
    .filter((p) => p.lang && !Number.isNaN(p.q))
    .sort((a, b) => b.q - a.q);
  return prefs.find((p) => isLocale(p.lang))?.lang || DEFAULT_LOCALE;
}

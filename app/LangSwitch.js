import Link from 'next/link';
import { getDict } from '@/lib/i18n';

// Enlace a la misma página en el otro idioma. path = lo que va después de /en o /es (p. ej. "/order").
export default function LangSwitch({ lang, path = '', className = '' }) {
  const t = getDict(lang);
  return (
    <Link href={`/${t.other.lang}${path}`} hrefLang={t.other.lang} lang={t.other.lang} className={`lang ${className}`} aria-label={t.nav.switchTo} prefetch={false}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>
      <span className="lang-full">{t.other.label}</span><span className="lang-short" aria-hidden="true">{t.other.lang.toUpperCase()}</span>
    </Link>
  );
}

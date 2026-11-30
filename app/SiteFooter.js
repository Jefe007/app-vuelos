import Link from 'next/link';
import Logo from './Logo';
import LangSwitch from './LangSwitch';
import { CONTACT_EMAIL } from '@/lib/config';
import { getDict } from '@/lib/i18n';

// Pie común: destinos, textos legales y contacto. path = la misma página en el otro idioma.
export default function SiteFooter({ lang, path = '' }) {
  const t = getDict(lang);
  const n = t.nav;
  return (
    <footer className="foot">
      <div className="wrap row" style={{ justifyContent: 'space-between', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 480 }}>
          <Logo lang={lang} />
          <p style={{ lineHeight: 1.55 }}>{t.home.footer}</p>
        </div>
        <nav aria-label={n.footer} style={{ display: 'flex', gap: '12px 20px', flexWrap: 'wrap', alignContent: 'flex-start' }}>
          <Link href={`/${lang}/onward-ticket`}>{n.destinations}</Link>
          <Link href={`/${lang}/terms`}>{n.terms}</Link>
          <Link href={`/${lang}/privacy`}>{n.privacy}</Link>
          <Link href={`/${lang}/refunds`}>{n.refunds}</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>{n.contact}</a>
          <LangSwitch lang={lang} path={path} />
        </nav>
      </div>
    </footer>
  );
}

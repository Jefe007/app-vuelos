import Link from 'next/link';
import { getDict } from '@/lib/i18n';

export default function Logo({ lang }) {
  const t = getDict(lang);
  return (
    <Link href={`/${t.lang}`} className="logo" aria-label={t.nav.home}>
      <span className="logo-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 16l20-8-6 12-3-5-5-2z" /></svg>
      </span>
      <span>OnwardTicket<span className="logo-now">Now</span></span>
    </Link>
  );
}

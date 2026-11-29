import Link from 'next/link';
import { BRAND } from '@/lib/config';

export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${BRAND}, inicio`}>
      <span className="logo-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 16l20-8-6 12-3-5-5-2z" /></svg>
      </span>
      {BRAND}
    </Link>
  );
}

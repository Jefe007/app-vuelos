import Link from 'next/link';
import { BRAND } from '@/lib/config';

export default function Logo() {
  return (
    <Link href="/" className="logo">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1747D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 16l20-8-6 12-3-5-5-2z" /></svg>
      {BRAND}
    </Link>
  );
}

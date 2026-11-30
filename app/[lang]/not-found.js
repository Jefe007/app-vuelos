import Link from 'next/link';
import { headers } from 'next/headers';
import Logo from '../Logo';
import { getDict } from '@/lib/i18n';

export default async function NotFound() {
  // not-found no recibe params: el idioma lo deja el middleware en una cabecera.
  const lang = (await headers()).get('x-lang') || 'en';
  const t = getDict(lang);
  return (
    <>
      <title>{t.meta.notFound}</title>
      <meta name="robots" content="noindex" />
      <header className="subhead"><div className="wrap"><Logo lang={lang} /></div></header>
      <main className="wrap" style={{ maxWidth: 680, paddingTop: 56, paddingBottom: 72 }}>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '52px 28px' }}>
          <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.3rem)' }}>{t.notFound.title}</h1>
          <p className="lead">{t.notFound.lead}</p>
          <Link href={`/${lang}`} className="btn btn-primary">{t.notFound.home}</Link>
        </section>
      </main>
    </>
  );
}

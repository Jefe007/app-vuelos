import Logo from './Logo';
import LangSwitch from './LangSwitch';
import SiteFooter from './SiteFooter';
import { LEGAL_REVIEWED, LEGAL_UPDATED } from '@/lib/config';
import { getDict } from '@/lib/i18n';
import { LEGAL } from '@/lib/legal';
import { pageMeta } from '@/lib/seo';

// Mientras LEGAL_REVIEWED sea false: aviso de borrador y noindex.
export function legalMeta(page, lang) {
  const x = LEGAL[page][lang];
  return pageMeta(lang, `/${page}`, x.title, x.description, { noindex: !LEGAL_REVIEWED });
}

export default function LegalPage({ page, lang }) {
  const t = getDict(lang);
  const x = LEGAL[page][lang];
  const path = `/${page}`;
  const date = new Date(`${LEGAL_UPDATED}T12:00:00Z`).toLocaleDateString(t.dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <>
      <header className="subhead">
        <div className="wrap" style={{ justifyContent: 'space-between' }}><Logo lang={lang} /><LangSwitch lang={lang} path={path} /></div>
      </header>
      <main className="sec">
        <article className="wrap prose" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h1 className="display" style={{ fontSize: 'clamp(2rem,4vw,2.6rem)', color: 'var(--ink)' }}>{x.h1}</h1>
          <p className="small">{t.legal.updated}: <time dateTime={LEGAL_UPDATED}>{date}</time></p>
          {!LEGAL_REVIEWED && <p className="draft-note" role="note">{t.legal.draft}</p>}
          {x.sections.map(([h, ...body]) => (
            <section key={h}>
              <h2>{h}</h2>
              {body.map((b, i) => (Array.isArray(b)
                ? <ul key={i}>{b.map((li) => (<li key={li}>{li}</li>))}</ul>
                : <p key={i}>{b}</p>))}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter lang={lang} path={path} />
    </>
  );
}

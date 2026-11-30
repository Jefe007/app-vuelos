import Link from 'next/link';
import Logo from '../../Logo';
import LangSwitch from '../../LangSwitch';
import SiteFooter from '../../SiteFooter';
import { CANONICAL } from '@/lib/config';
import { getDict } from '@/lib/i18n';
import { COUNTRIES } from '@/lib/countries';
import { breadcrumbs, ldJson, pageMeta } from '@/lib/seo';

const PATH = '/onward-ticket';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  return pageMeta(lang, PATH, t.meta.destinations, t.meta.destinationsDescription);
}

export default async function Destinations({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  const d = t.dest;
  const graph = [
    breadcrumbs([[d.crumbHome, `/${lang}`], [d.crumbIndex, `/${lang}${PATH}`]]),
    {
      '@type': 'ItemList', name: d.indexH1,
      itemListElement: COUNTRIES.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[lang].title, url: `${CANONICAL}/${lang}${PATH}/${c.slug}` })),
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(graph)} />
      <header className="subhead">
        <div className="wrap" style={{ justifyContent: 'space-between' }}><Logo lang={lang} /><LangSwitch lang={lang} path={PATH} /></div>
      </header>
      <main>
        <section className="sec">
          <div className="wrap" style={{ maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <nav aria-label="Breadcrumb" className="small"><Link href={`/${lang}`}>{d.crumbHome}</Link> / {d.crumbIndex}</nav>
            <h1 className="display" style={{ fontSize: 'clamp(2rem,4.4vw,3rem)' }}>{d.indexH1}</h1>
            <p className="lead">{d.indexLead}</p>
            <ul className="dest-grid">
              {COUNTRIES.map((c) => (
                <li key={c.slug} className="card">
                  <h2 style={{ fontSize: '1.2rem' }}><Link href={`/${lang}${PATH}/${c.slug}`}>{c[lang].title}</Link></h2>
                  <p className="small" style={{ fontSize: '.95rem', lineHeight: 1.5 }}>{c[lang].description}</p>
                </li>
              ))}
            </ul>
            <p className="lead" style={{ fontSize: '1.05rem' }}>{d.indexMore}</p>
            <p className="small">{d.official}</p>
            <div><Link href={`/${lang}/order`} className="btn btn-primary btn-lg">{d.ctaOneWay}</Link></div>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} path={PATH} />
    </>
  );
}

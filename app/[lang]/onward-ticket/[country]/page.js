import Link from 'next/link';
import { notFound } from 'next/navigation';
import Logo from '../../../Logo';
import LangSwitch from '../../../LangSwitch';
import SiteFooter from '../../../SiteFooter';
import { BRAND, CANONICAL, PRICES } from '@/lib/config';
import { LOCALES, getDict } from '@/lib/i18n';
import { COUNTRIES, COUNTRIES_REVIEWED, getCountry } from '@/lib/countries';
import { ORG_ID, breadcrumbs, faqPage, ldJson, pageMeta } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((lang) => COUNTRIES.map((c) => ({ lang, country: c.slug })));

export async function generateMetadata({ params }) {
  const { lang, country } = await params;
  const c = getCountry(country);
  if (!c) return {};
  return pageMeta(lang, `/onward-ticket/${c.slug}`, c[lang].title, c[lang].description);
}

export default async function CountryPage({ params }) {
  const { lang, country } = await params;
  const c = getCountry(country);
  if (!c) notFound();
  const t = getDict(lang);
  const d = t.dest;
  const x = c[lang];
  const path = `/onward-ticket/${c.slug}`;
  const q = new URLSearchParams();
  if (c.round) q.set('type', 'round-trip');
  if (c.from) q.set('from', c.from);
  const order = `/${lang}/order${q.size ? `?${q}` : ''}`;
  const date = new Date(`${COUNTRIES_REVIEWED}T12:00:00Z`).toLocaleDateString(t.dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });

  const graph = [
    breadcrumbs([[d.crumbHome, `/${lang}`], [d.crumbIndex, `/${lang}/onward-ticket`], [x.title, `/${lang}${path}`]]),
    {
      '@type': 'WebPage', '@id': `${CANONICAL}/${lang}${path}`, url: `${CANONICAL}/${lang}${path}`, name: x.title, description: x.description,
      inLanguage: lang, dateModified: COUNTRIES_REVIEWED, publisher: { '@id': ORG_ID },
    },
    {
      '@type': 'Service', name: x.title, serviceType: 'Onward ticket', provider: { '@id': ORG_ID }, areaServed: x.chip,
      offers: { '@type': 'Offer', price: String(c.round ? PRICES.roundTrip : PRICES.oneWay), priceCurrency: 'USD', url: `${CANONICAL}${order}` },
    },
    faqPage(lang, x.faq),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(graph)} />
      <header className="subhead">
        <div className="wrap" style={{ justifyContent: 'space-between' }}><Logo lang={lang} /><LangSwitch lang={lang} path={path} /></div>
      </header>
      <main>
        <section className="sec" style={{ paddingBottom: 40 }}>
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <nav aria-label="Breadcrumb" className="small">
              <Link href={`/${lang}`}>{d.crumbHome}</Link> / <Link href={`/${lang}/onward-ticket`}>{d.crumbIndex}</Link> / {x.chip}
            </nav>
            <h1 className="display" style={{ fontSize: 'clamp(2rem,4.4vw,3rem)' }}>{x.title}</h1>
            <p className="lead">{x.intro}</p>
            <div className="row" style={{ gap: 12 }}>
              <Link href={order} className="btn btn-primary btn-lg">{c.round ? d.ctaRound : d.ctaOneWay}</Link>
            </div>
            <p className="small">{d.reviewed} <time dateTime={COUNTRIES_REVIEWED}>{date}</time></p>
          </div>
        </section>

        <section className="sec" style={{ background: 'var(--surface)', paddingBlock: 56 }}>
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 className="h2">{d.who}</h2>
            <dl style={{ display: 'flex', flexDirection: 'column', gap: 16, margin: 0 }}>
              {x.who.map(([k, v]) => (<div key={k}><dt style={{ fontWeight: 700 }}>{k}</dt><dd style={{ margin: '4px 0 0', color: 'var(--muted)', lineHeight: 1.6 }}>{v}</dd></div>))}
            </dl>
            <h2 className="h2">{d.tips}</h2>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingLeft: 20, margin: 0, color: 'var(--muted)', lineHeight: 1.6 }}>
              {x.tips.map((tip) => (<li key={tip}>{tip}</li>))}
            </ul>
            <p className="draft-note" style={{ fontWeight: 400, color: 'var(--muted)', lineHeight: 1.6 }}>{d.official}</p>
          </div>
        </section>

        <section className="sec">
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <h2 className="h2">{d.faq} {x.name}</h2>
            <div className="faq">{x.faq.map(([qq, a]) => (<details key={qq}><summary>{qq}</summary><p>{a}</p></details>))}</div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="cta">
              <div style={{ flex: '1 1 380px' }}>
                <h2 className="h2">{d.ctaTitle}</h2>
                <p>{d.ctaLead}</p>
              </div>
              <Link href={order} className="btn btn-primary btn-lg">{c.round ? d.ctaRound : d.ctaOneWay}</Link>
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(1.4rem,2.2vw,1.7rem)' }}>{d.others}</h2>
            <ul className="chips">
              {COUNTRIES.filter((o) => o.slug !== c.slug).map((o) => (<li key={o.slug}><Link href={`/${lang}/onward-ticket/${o.slug}`}>{o[lang].chip}</Link></li>))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} path={path} />
    </>
  );
}

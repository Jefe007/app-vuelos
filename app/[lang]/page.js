import Link from 'next/link';
import Logo from '../Logo';
import SiteFooter from '../SiteFooter';
import LangSwitch from '../LangSwitch';
import PlaceInput from '../PlaceInput';
import { BOOKINGS_OPEN, BRAND, CANONICAL, CONTACT_EMAIL, LEGAL_NAME, PRICES } from '@/lib/config';
import { getDict } from '@/lib/i18n';
import { COUNTRIES } from '@/lib/countries';
import { ORG_ID, SITE_ID, faqPage, ldJson } from '@/lib/seo';

const Check = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
);
const icons = {
  real: <path d="M2 16l20-8-6 12-3-5-5-2z" />,
  pay: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  account: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /><path d="M3 3l18 18" /></>,
  help: <><path d="M21 12a9 9 0 1 1-4-7.5L21 3v5h-5" /><path d="M12 8v4l3 2" /></>,
};
const Icon = ({ name }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
);

// Datos estructurados: la empresa, el sitio, el servicio con su precio y las preguntas frecuentes. Sin reseñas ni valoraciones.
function jsonLd(t, lang) {
  const url = `${CANONICAL}/${lang}`;
  return [
    {
      '@type': 'Organization', '@id': ORG_ID, name: BRAND, legalName: LEGAL_NAME, url: CANONICAL, logo: `${CANONICAL}/logo.png`, email: CONTACT_EMAIL,
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_EMAIL, availableLanguage: ['English', 'Spanish'] },
    },
    { '@type': 'WebSite', '@id': SITE_ID, name: BRAND, url: CANONICAL, publisher: { '@id': ORG_ID }, inLanguage: ['en', 'es'] },
    {
      '@type': 'Service', name: t.home.serviceName, serviceType: 'Onward ticket', url, description: t.meta.description,
      provider: { '@id': ORG_ID }, areaServed: 'Worldwide', inLanguage: lang,
      offers: [
        { '@type': 'Offer', name: t.home.prices.plans[0].t, price: String(PRICES.oneWay), priceCurrency: 'USD', url: `${url}/order` },
        { '@type': 'Offer', name: t.home.prices.plans[1].t, price: String(PRICES.roundTrip), priceCurrency: 'USD', url: `${url}/order?type=round-trip` },
      ],
    },
    faqPage(lang, t.home.faq.items),
  ];
}

// Los países con página propia salen como enlace; el resto, como etiqueta.
const pageFor = (lang, name) => COUNTRIES.find((c) => c[lang].chip === name);

export default async function Home({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  const h = t.home;
  const order = `/${lang}/order`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(jsonLd(t, lang))} />
      <header className="top">
        <div className="wrap">
          <Logo lang={lang} />
          <nav className="nav" aria-label={t.nav.main}>
            <a href="#how" className="l hide-sm">{t.nav.how}</a>
            <a href="#pricing" className="l hide-sm">{t.nav.prices}</a>
            <a href="#faq" className="l hide-sm">{t.nav.faq}</a>
            <LangSwitch lang={lang} className="lang-head" />
            <Link href={order} className="btn btn-primary"><span className="cta-full">{t.nav.cta}</span><span className="cta-short" aria-hidden="true">{t.nav.ctaShort}</span></Link>
          </nav>
        </div>
      </header>

      {!BOOKINGS_OPEN && <p className="paused-bar" role="status"><span className="wrap">{t.paused.banner}</span></p>}
      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="display">{h.h1}</h1>
              <p className="lead">{h.lead}</p>
              <ul className="facts">{h.facts.map((f) => (<li key={f}><Check />{f}</li>))}</ul>
            </div>

            {/* La tarjeta de embarque es también el primer paso del pedido (formulario GET, funciona sin JS). */}
            <form className="pass" action={order} method="get" aria-labelledby="pass-title">
              <div className="pass-head">
                <b id="pass-title">{h.pass.title}</b>
                <span className="pass-tag">{h.pass.tag}</span>
              </div>
              <div className="pass-body">
                <div className="pass-route">
                  <div className="field"><label htmlFor="h-from">{h.pass.from}</label><PlaceInput id="h-from" name="from" placeholder={h.pass.fromPh} maxLength={60} allLabel={t.order.allAirports} /></div>
                  <svg className="plane" width="36" height="22" viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 12h34M28 5l8 7-8 7" /></svg>
                  <div className="field"><label htmlFor="h-to">{h.pass.to}</label><PlaceInput id="h-to" name="to" placeholder={h.pass.toPh} maxLength={60} allLabel={t.order.allAirports} /></div>
                </div>
                <button type="submit" className="btn btn-primary btn-lg">{h.pass.submit}</button>
              </div>
              <div className="pass-tear" aria-hidden="true" />
              <dl className="pass-stub">
                {h.pass.stub.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
              </dl>
              <p className="pass-note">{h.pass.note}</p>
            </form>
          </div>
        </section>

        <section id="how" className="sec" style={{ background: 'var(--surface)' }}>
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">{h.how.title}</h2>
              <p className="lead">{h.how.lead}</p>
            </div>
            <ol className="route">
              {h.how.steps.map(([st, d]) => (<li key={st}><h3>{st}</h3><p>{d}</p></li>))}
            </ol>
          </div>
        </section>

        <section className="sec">
          <div className="wrap" style={{ maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="h2">{h.compare.title}</h2>
            <div className="compare">
              <table>
                <thead><tr><th scope="col"><span className="sr-only">{h.compare.concept}</span></th><th scope="col">{h.compare.full}</th><th scope="col" className="hl">{BRAND}</th></tr></thead>
                <tbody>{h.compare.rows.map(([k, a, b]) => (<tr key={k}><th scope="row" style={{ color: 'var(--ink)', fontSize: '1rem' }}>{k}</th><td style={{ color: 'var(--muted)' }}>{a}</td><td className="hl">{b}</td></tr>))}</tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="sec night">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <h2 className="h2">{h.trust.title}</h2>
            <div className="trust">
              {h.trust.items.map(([i, ti, d]) => (<div key={ti}><Icon name={i} /><h3>{ti}</h3><p>{d}</p></div>))}
            </div>
            <p className="guarantee"><strong>{h.trust.guaranteeLabel}</strong> {h.trust.guarantee}</p>
          </div>
        </section>

        <section id="pricing" className="sec">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
              <h2 className="h2">{h.prices.title}</h2>
              <p className="lead">{h.prices.lead}</p>
            </div>
            <div className="prices">
              {h.prices.plans.map((x) => (
                <div key={x.t} className={`price${x.top ? ' top' : ''}`}>
                  {x.top && <span className="tag">{h.prices.best}</span>}
                  <h3 style={{ fontSize: '1.35rem' }}>{x.t}</h3>
                  <div className="amt">${x.p}<small>{h.prices.perPax}</small></div>
                  <p>{x.d}</p>
                  <Link href={`${order}${x.round ? '?type=round-trip' : ''}`} className={`btn ${x.top ? 'btn-primary' : 'btn-dark'}`}>{x.cta}</Link>
                </div>
              ))}
            </div>
            <div className="addons">
              {h.prices.addons.map(([t, d, p]) => (
                <div key={t} className="addon"><div><b>{t}</b><span>{d}</span></div><strong>+${p}</strong></div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ background: 'var(--surface)', paddingBlock: 72 }}>
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(1.6rem,2.6vw,2rem)' }}>{h.countries.title}</h2>
            <p className="lead" style={{ fontSize: '1.05rem' }}>{h.countries.lead}</p>
            <ul className="chips">{h.countries.list.map((c) => {
              const page = pageFor(lang, c);
              return (<li key={c}>{page ? <Link href={`/${lang}/onward-ticket/${page.slug}`}>{c}</Link> : c}</li>);
            })}</ul>
            <p><Link href={`/${lang}/onward-ticket`}>{t.dest.see}</Link></p>
          </div>
        </section>

        <section id="faq" className="sec">
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <h2 className="h2">{h.faq.title}</h2>
            <div className="faq">{h.faq.items.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="cta">
              <div style={{ flex: '1 1 380px' }}>
                <h2 className="h2">{h.cta.title}</h2>
                <p>{h.cta.lead}</p>
              </div>
              <Link href={order} className="btn btn-primary btn-lg">{h.cta.button}</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}

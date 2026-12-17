import Logo from '../../Logo';
import LangSwitch from '../../LangSwitch';
import OrderForm from './OrderForm';
import { getDict } from '@/lib/i18n';
import { pageMeta } from '@/lib/seo';
import { BOOKINGS_OPEN, CONTACT_EMAIL } from '@/lib/config';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  return pageMeta(lang, '/order', t.meta.order, t.meta.orderDescription);
}

const clip = (v) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, 60) : '');

// Acepta los parámetros nuevos (from, to, type=round-trip) y los antiguos (desde, hacia, tipo=ida-y-vuelta).
export default async function OrderPage({ params, searchParams }) {
  const { lang } = await params;
  const sp = await searchParams;
  const round = sp?.type === 'round-trip' || sp?.tipo === 'ida-y-vuelta';
  return (
    <>
      <header className="subhead">
        <div className="wrap" style={{ justifyContent: 'space-between' }}><Logo lang={lang} /><LangSwitch lang={lang} path="/order" /></div>
      </header>
      <main className="wrap order-main" style={{ maxWidth: 1120, paddingTop: 28, paddingBottom: 80 }}>
        {BOOKINGS_OPEN ? (
          <OrderForm lang={lang} initialRound={round} initialFrom={clip(sp?.from || sp?.desde)} initialTo={clip(sp?.to || sp?.hacia)} />
        ) : (
          <Paused lang={lang} t={getDict(lang).paused} />
        )}
      </main>
    </>
  );
}

// Se muestra en lugar del formulario mientras BOOKINGS_OPEN = false.
function Paused({ lang, t }) {
  return (
    <section className="paused" aria-labelledby="paused-title">
      <h1 id="paused-title">{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <p>{t.contact} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      <a href={`/${lang}`} className="btn btn-ghost">{t.home}</a>
    </section>
  );
}

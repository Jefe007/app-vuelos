import Link from 'next/link';
import Logo from '../../Logo';
import { CONTACT_EMAIL } from '@/lib/config';
import { getDict } from '@/lib/i18n';
import ClearOrder from './ClearOrder';
import { getOrder, dbEnabled } from '@/lib/db';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  // Sin canonical ni hreflang: es una página privada con noindex.
  return { title: getDict(lang).meta.thanks, robots: { index: false, follow: false }, alternates: {} };
}
export const dynamic = 'force-dynamic';

// Consulta a Stripe si la sesión está pagada. Sin esto, cualquiera podría abrir /gracias y ver "pago recibido".
async function getStatus(id) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || typeof id !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return { state: 'unknown' };
  try {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
    if (!r.ok) return { state: 'unknown' };
    const s = await r.json();
    if (s.payment_status === 'paid') return { state: 'paid', ref: s.id.slice(-8).toUpperCase() };
    if (s.status === 'complete') return { state: 'processing' };
    return { state: 'unknown' };
  } catch { return { state: 'unknown' }; }
}

// Pedido pagado con cripto: el estado vive en nuestra base de datos (lo actualiza el aviso de NOWPayments).
async function getCryptoStatus(id) {
  if (!dbEnabled() || typeof id !== 'string' || !/^np_[0-9a-f]{24}$/.test(id)) return { state: 'unknown' };
  try {
    const row = await getOrder(id);
    if (!row) return { state: 'unknown' };
    if (['paid', 'fulfilled'].includes(row.status)) return { state: 'paid', ref: id.slice(-8).toUpperCase() };
    return { state: 'crypto' };
  } catch { return { state: 'unknown' }; }
}

const Tick = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>);
const Clock = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);

export default async function Thanks({ params, searchParams }) {
  const { lang } = await params;
  const T = getDict(lang).thanks;
  const sp = await searchParams;
  const st = sp?.order ? await getCryptoStatus(sp.order) : await getStatus(sp?.session_id);
  const paid = st.state === 'paid';
  const copy = T[st.state];

  return (
    <>
      <header className="subhead"><div className="wrap"><Logo lang={lang} /></div></header>
      <main className="wrap" style={{ maxWidth: 680, paddingTop: 56, paddingBottom: 72 }}>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '52px 28px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: paid ? 'var(--ok-bg)' : 'var(--surface-2)', color: paid ? 'var(--ok)' : 'var(--muted)', display: 'grid', placeItems: 'center' }}>{paid ? <Tick /> : <Clock />}</div>
          <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.3rem)' }}>{copy[0]}</h1>
          {paid && <p className="small">{T.order} {st.ref}</p>}
          <p className="lead" style={{ maxWidth: 520 }}>{copy[1]}</p>
          {paid && (
            <ol style={{ textAlign: 'left', margin: '8px 0 0', padding: '18px 20px 18px 40px', background: 'var(--surface-2)', borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--muted)', lineHeight: 1.5, maxWidth: 520 }}>
              {T.next.map((x) => (<li key={x}>{x}</li>))}
            </ol>
          )}
          <p className="small" style={{ fontSize: '.95rem' }}>{T.help} <a href={`mailto:${CONTACT_EMAIL}`}>{T.write}</a>.</p>
          {(paid || st.state === 'crypto') && <ClearOrder />}
          <Link href={`/${lang}`} className="btn btn-dark" style={{ marginTop: 8 }}>{T.home}</Link>
        </section>
      </main>
    </>
  );
}

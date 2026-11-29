import Link from 'next/link';
import Logo from '../Logo';
import ClearOrder from './ClearOrder';

export const metadata = { title: 'Tu pedido — VueloPuente', robots: { index: false } };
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

const Tick = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>);
const Clock = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);

export default async function Gracias({ searchParams }) {
  const sp = await searchParams;
  const st = await getStatus(sp?.session_id);
  const paid = st.state === 'paid';
  const copy = {
    paid: ['¡Pedido recibido!', 'Ya recibimos tu pago. Te enviamos un correo de confirmación y, en cuanto la aerolínea genere el código PNR, te llega en otro correo. Revisa también la carpeta de spam.'],
    processing: ['Estamos confirmando tu pago', 'Tu banco todavía está procesando el pago. Te escribimos por correo apenas se confirme. No hace falta que pagues de nuevo.'],
    unknown: ['No encontramos este pedido', 'Si acabas de pagar, revisa tu correo: ahí te llega la confirmación. Si no te llega en unos minutos, escríbenos y lo revisamos.'],
  }[st.state];

  return (
    <>
      <header className="subhead"><div className="wrap"><Logo /></div></header>
      <main className="wrap" style={{ maxWidth: 680, paddingTop: 56, paddingBottom: 72 }}>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '52px 28px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: paid ? 'var(--ok-bg)' : 'var(--surface-2)', color: paid ? 'var(--ok)' : 'var(--muted)', display: 'grid', placeItems: 'center' }}>{paid ? <Tick /> : <Clock />}</div>
          <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.3rem)' }}>{copy[0]}</h1>
          {paid && <p className="small">Pedido {st.ref}</p>}
          <p className="lead" style={{ maxWidth: 520 }}>{copy[1]}</p>
          {paid && (
            <ol style={{ textAlign: 'left', margin: '8px 0 0', padding: '18px 20px 18px 40px', background: 'var(--surface-2)', borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--muted)', lineHeight: 1.5, maxWidth: 520 }}>
              <li>Te llega un correo con la reserva y el código PNR.</li>
              <li>Verifica el código en la web de la aerolínea.</li>
              <li>Muéstralo en el check-in, migración o tu solicitud de visa. La reserva se cancela sola a las 48 horas.</li>
            </ol>
          )}
          <p className="small" style={{ fontSize: '.95rem' }}>¿No te llegó o algo no funciona? <a href="mailto:hola@example.com">Escríbenos</a>.</p>
          {paid && <ClearOrder />}
          <Link href="/" className="btn btn-dark" style={{ marginTop: 8 }}>Volver al inicio</Link>
        </section>
      </main>
    </>
  );
}

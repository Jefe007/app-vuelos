import Link from 'next/link';
import Logo from '../Logo';

export const metadata = { title: '¡Pedido recibido! — VueloPuente' };

export default function Gracias() {
  return (
    <>
      <header style={{ background: '#fff', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap" style={{ padding: '14px 24px' }}><Logo /></div>
      </header>
      <main className="wrap" style={{ maxWidth: 720, padding: '64px 24px' }}>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '56px 32px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--ok-bg)', color: 'var(--ok)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
          </div>
          <h1 style={{ fontSize: 36 }}>¡Pedido recibido!</h1>
          <p className="lead" style={{ maxWidth: 520 }}>Ya recibimos tu pago. Te vamos a enviar la reserva con tu código PNR al correo que nos diste. Revisa también la carpeta de spam.</p>
          <Link href="/" className="btn btn-dark" style={{ marginTop: 8 }}>Volver al inicio</Link>
        </section>
      </main>
    </>
  );
}

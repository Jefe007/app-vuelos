import Link from 'next/link';
import Logo from './Logo';
import { BRAND, PRICES } from '@/lib/config';

const Check = ({ color = 'currentColor', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M20 6L9 17l-5-5" /></svg>
);
const Shield = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#8FB0FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
);

const steps = [
  { t: 'Elige tu ruta', d: 'Dinos desde dónde sales, a dónde vas y la fecha aproximada.' },
  { t: 'Pon tus datos y paga', d: 'Nombre como aparece en tu pasaporte y tu correo. Pagas con tarjeta, Apple Pay o Google Pay.' },
  { t: 'Recibe tu PNR', d: 'Te llega la reserva con el código para verificarla en la web de la aerolínea.' },
];
const rows = [
  ['Costo', '$200 a $500+', `Desde $${PRICES.oneWay}`],
  ['Reembolso', 'Depende de la tarifa', 'No hay nada que cancelar'],
  ['Validez', 'Hasta la fecha del vuelo', '48 horas, se cancela sola'],
  ['Verificable', 'Sí', 'Sí, con código PNR'],
];
const trust = [
  { t: 'Reserva real', d: 'Se crea en el sistema de la aerolínea, no es un PDF inventado.' },
  { t: 'Pago seguro', d: 'Procesado por Stripe. No guardamos los datos de tu tarjeta.' },
  { t: 'Sin cuenta', d: 'Solo te pedimos lo necesario para hacer la reserva.' },
  { t: 'Soporte humano', d: 'Te ayudamos por correo o WhatsApp si algo falla.' },
];
const countries = ['Tailandia', 'Indonesia', 'Filipinas', 'Costa Rica', 'Panamá', 'Perú', 'Nueva Zelanda', 'Japón', 'Estados Unidos', 'Reino Unido', 'Zona Schengen'];
const faqs = [
  ['¿Es legal?', 'Sí. Es una reserva normal hecha a través de una plataforma de reservas aéreas, como la que haría un agente de viajes. No es un boleto emitido, así que no sirve para volar.'],
  ['¿Cuánto tarda?', 'Normalmente la recibes en tu correo poco después de pagar.'],
  ['¿Migración la va a aceptar?', 'Es una reserva verificable, pero la decisión final siempre es del agente de migración o de la aerolínea. Revisa los requisitos oficiales de tu destino.'],
  ['¿Qué pasa después de 48 horas?', 'La reserva se cancela sola. No tienes que hacer nada ni pagas nada extra.'],
  ['¿Puedo pedir reembolso?', 'Si el PNR no se puede verificar en la web de la aerolínea dentro de su vigencia, te devolvemos el dinero. Escríbenos con tu número de pedido.'],
  ['¿Necesito crear una cuenta?', 'No. Solo pones tus datos, pagas y te llega al correo.'],
];

export default function Home() {
  return (
    <>
      <header className="top">
        <div className="wrap">
          <Logo />
          <nav className="nav">
            <a href="#como" className="l hide-sm">Cómo funciona</a>
            <a href="#precios" className="l hide-sm">Precios</a>
            <a href="#faq" className="l hide-sm">Preguntas</a>
            <Link href="/order" className="btn btn-primary">Pedir desde ${PRICES.oneWay}</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="sec" style={{ paddingTop: 88 }}>
          <div className="wrap row" style={{ gap: 56, alignItems: 'center' }}>
            <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <span className="pill" style={{ alignSelf: 'flex-start' }}>Reserva real · PNR verificable · 48 horas</span>
              <h1 className="hero-h" style={{ fontSize: 60, lineHeight: 1.04, letterSpacing: '-0.02em' }}>Tu prueba de salida en minutos, sin comprar un pasaje de $300.</h1>
              <p className="lead" style={{ maxWidth: 560 }}>Te hacemos una reserva de vuelo real con código PNR que puedes verificar en la web de la aerolínea. Sirve para el check-in, migración o tu solicitud de visa, y se cancela sola a las 48 horas.</p>
              <div className="row" style={{ gap: 12 }}>
                <Link href="/order" className="btn btn-primary" style={{ fontSize: 17 }}>Pedir mi reserva</Link>
                <a href="#ejemplo" className="btn btn-ghost" style={{ fontSize: 17 }}>Ver un ejemplo</a>
              </div>
              <p style={{ fontSize: 14, color: 'var(--soft)' }}>Sin crear cuenta · Pago con tarjeta, Apple Pay o Google Pay</p>
            </div>

            <div id="ejemplo" style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 20, boxShadow: '0 24px 60px rgba(14,23,38,.12)', overflow: 'hidden', border: '1px solid var(--line)' }}>
                <div style={{ background: 'var(--ink)', color: '#fff', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-grotesk)', fontWeight: 600, fontSize: 15, letterSpacing: '.04em' }}>RESERVA DE VUELO</span>
                  <span style={{ fontSize: 13, background: '#1F2A3D', padding: '4px 10px', borderRadius: 6 }}>Ejemplo</span>
                </div>
                <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div><div style={{ fontFamily: 'var(--font-grotesk)', fontSize: 40, fontWeight: 700 }}>BOG</div><div style={{ fontSize: 13, color: 'var(--soft)' }}>Bogotá</div></div>
                    <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="#1747D6" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 12h34M28 5l8 7-8 7" /></svg>
                    <div style={{ textAlign: 'right' }}><div style={{ fontFamily: 'var(--font-grotesk)', fontSize: 40, fontWeight: 700 }}>PTY</div><div style={{ fontSize: 13, color: 'var(--soft)' }}>Ciudad de Panamá</div></div>
                  </div>
                  <div className="row" style={{ gap: 16, borderTop: '1px dashed #D5DAE3', paddingTop: 20 }}>
                    {[['PASAJERO', 'TU NOMBRE'], ['CÓDIGO PNR', 'XXXXXX'], ['VALIDEZ', '48 horas']].map(([k, v]) => (
                      <div key={k} style={{ flex: '1 1 90px' }}><div style={{ fontSize: 12, color: 'var(--soft)' }}>{k}</div><div style={{ fontWeight: 600 }}>{v}</div></div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ok-bg)', color: 'var(--ok)', borderRadius: 10, padding: '12px 14px', fontSize: 14, fontWeight: 500 }}>
                    <Check /> Verificable en la web de la aerolínea
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="como" className="sec white">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">Cómo funciona</h2>
              <p className="lead">Tres pasos y la tienes en tu correo.</p>
            </div>
            <div className="row">
              {steps.map((s, i) => (
                <div key={s.t} style={{ flex: '1 1 280px', minWidth: 0, background: 'var(--bg)', borderRadius: 16, padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-grotesk)', fontWeight: 700, fontSize: 20 }}>{i + 1}</div>
                  <h3 style={{ fontSize: 22 }}>{s.t}</h3>
                  <p style={{ color: 'var(--muted)', lineHeight: 1.55 }}>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap" style={{ maxWidth: 1000, display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="h2" style={{ textAlign: 'center' }}>Comprar un pasaje de salida vs. una reserva</h2>
            <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 16, border: '1px solid var(--line)' }}>
              <table>
                <thead><tr><th></th><th>Pasaje completo</th><th className="hl" style={{ color: 'var(--accent-ink)' }}>{BRAND}</th></tr></thead>
                <tbody>{rows.map(([k, a, b]) => (<tr key={k}><td style={{ fontWeight: 600 }}>{k}</td><td style={{ color: 'var(--muted)' }}>{a}</td><td className="hl">{b}</td></tr>))}</tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="sec dark">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <h2 className="h2">Por qué puedes confiar</h2>
            <div className="row">
              {trust.map((c) => (
                <div key={c.t} style={{ flex: '1 1 240px', minWidth: 0, background: '#172236', border: '1px solid #26334A', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Shield /><h3 style={{ fontSize: 19 }}>{c.t}</h3><p style={{ fontSize: 15, lineHeight: 1.55, color: '#C3CCDB' }}>{c.d}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 15, color: '#C3CCDB', maxWidth: 760 }}>Garantía: si tu PNR no se puede verificar en la web de la aerolínea durante su vigencia, te devolvemos el dinero.</p>
          </div>
        </section>

        <section id="precios" className="sec">
          <div className="wrap" style={{ maxWidth: 1100, display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">Precios claros</h2>
              <p className="lead">Un solo pago, sin suscripción.</p>
            </div>
            <div className="row" style={{ justifyContent: 'center' }}>
              {[
                { t: 'Solo ida', p: PRICES.oneWay, d: 'Una reserva de salida con PNR, válida por 48 horas.', q: '' },
                { t: 'Ida y vuelta', p: PRICES.roundTrip, d: 'Ida y regreso en una sola reserva. Ideal para solicitudes de visa.', q: '?tipo=ida-y-vuelta', top: true },
              ].map((x) => (
                <div key={x.t} className="card" style={{ flex: '1 1 300px', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', border: x.top ? '2px solid var(--accent)' : undefined }}>
                  {x.top && <span style={{ position: 'absolute', top: -14, left: 28, background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 600, padding: '5px 12px', borderRadius: 999 }}>Ideal para visas</span>}
                  <h3 style={{ fontSize: 22 }}>{x.t}</h3>
                  <div style={{ fontFamily: 'var(--font-grotesk)', fontSize: 48, fontWeight: 700 }}>${x.p}</div>
                  <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.5 }}>{x.d}</p>
                  <p style={{ fontSize: 14, color: 'var(--soft)' }}>Precio por pasajero, hasta 4 en la misma reserva.</p>
                  <Link href={`/order${x.q}`} className={`btn ${x.top ? 'btn-primary' : 'btn-dark'}`}>Elegir {x.t.toLowerCase()}</Link>
                </div>
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
              {[
                ['Activar más tarde', 'Pide hoy y la reserva se activa el día que la necesites.', PRICES.later],
                ['Cambio flexible', 'Un cambio de fecha, ruta o nombre mientras esté vigente.', PRICES.flex],
              ].map(([t, d, p]) => (
                <div key={t} style={{ flex: '1 1 300px', maxWidth: 520, background: '#fff', border: '1px dashed #C9D0DC', borderRadius: 14, padding: '18px 22px', display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                  <div><div style={{ fontWeight: 600 }}>{t}</div><div style={{ fontSize: 14, color: 'var(--soft)' }}>{d}</div></div>
                  <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>+${p}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec white" style={{ padding: '72px 0' }}>
          <div className="wrap" style={{ maxWidth: 1100, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 style={{ fontSize: 32 }}>¿A dónde viajas?</h2>
            <p style={{ fontSize: 17, color: 'var(--muted)', maxWidth: 720, lineHeight: 1.55 }}>Las aerolíneas y migración de muchos países pueden pedirte prueba de salida si viajas solo ida. Revisa siempre los requisitos oficiales de tu destino antes de viajar.</p>
            <div className="row" style={{ gap: 10 }}>
              {countries.map((c) => (<span key={c} style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 999, padding: '10px 16px', fontSize: 15, fontWeight: 500 }}>{c}</span>))}
            </div>
          </div>
        </section>

        <section id="faq" className="sec">
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <h2 className="h2">Preguntas frecuentes</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {faqs.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 24 }}>
          <div className="wrap" style={{ maxWidth: 1100 }}>
            <div className="row" style={{ background: 'var(--accent)', color: '#fff', borderRadius: 24, padding: '56px 40px', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 className="h2">¿Listo para viajar?</h2>
                <p style={{ fontSize: 18, color: '#E3EAFF' }}>Pide tu reserva ahora y recíbela en tu correo.</p>
              </div>
              <Link href="/order" className="btn" style={{ background: '#fff', color: 'var(--ink)', fontWeight: 700, fontSize: 17 }}>Pedir desde ${PRICES.oneWay}</Link>
            </div>
          </div>
        </section>
      </main>

      <footer style={{ borderTop: '1px solid var(--line)', padding: '40px 0' }}>
        <div className="wrap row" style={{ justifyContent: 'space-between', fontSize: 14, color: 'var(--soft)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 460 }}>
            <span className="logo" style={{ fontSize: 18 }}>{BRAND}</span>
            <p style={{ lineHeight: 1.55 }}>Reservas de vuelo temporales con PNR. No es un boleto emitido y no sirve para volar. La aceptación final depende de cada aerolínea y autoridad migratoria.</p>
          </div>
          <nav style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <a href="mailto:hola@example.com">Contacto</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

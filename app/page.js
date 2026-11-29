import Link from 'next/link';
import Logo from './Logo';
import { BRAND, PRICES, MAX_PAX } from '@/lib/config';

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

const steps = [
  { t: 'Elige tu ruta', d: 'Dinos desde dónde sales, a dónde vas y la fecha aproximada.' },
  { t: 'Pon tus datos y paga', d: 'Nombre como aparece en tu pasaporte y tu correo. Pagas con tarjeta, Apple Pay o Google Pay.' },
  { t: 'Recibe tu PNR', d: 'Te llega la reserva con el código para verificarla en la web de la aerolínea.' },
];
const rows = [
  ['Costo', '$200 a $500 o más', `Desde $${PRICES.oneWay}`],
  ['Reembolso', 'Depende de la tarifa', 'No hay nada que cancelar'],
  ['Validez', 'Hasta la fecha del vuelo', '48 horas, se cancela sola'],
  ['Verificable', 'Sí', 'Sí, con código PNR'],
];
const trust = [
  { i: 'real', t: 'Reserva real', d: 'Se crea en el sistema de la aerolínea. No es un PDF inventado.' },
  { i: 'pay', t: 'Pago seguro', d: 'Procesado por Stripe. No guardamos los datos de tu tarjeta.' },
  { i: 'account', t: 'Sin cuenta', d: 'Solo te pedimos lo necesario para hacer la reserva.' },
  { i: 'help', t: 'Soporte humano', d: 'Te ayudamos por correo o WhatsApp si algo falla.' },
];
const countries = ['Tailandia', 'Indonesia', 'Filipinas', 'Costa Rica', 'Panamá', 'Perú', 'Nueva Zelanda', 'Japón', 'Estados Unidos', 'Reino Unido', 'Zona Schengen'];
const faqs = [
  ['¿Es legal?', 'Sí. Es una reserva normal hecha a través de una plataforma de reservas aéreas, como la que haría un agente de viajes. No es un boleto emitido, así que no sirve para volar.'],
  ['¿Cuánto tarda?', 'Normalmente la recibes en tu correo poco después de pagar. Te escribimos apenas recibimos el pago para que sepas que está en camino.'],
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
          <nav className="nav" aria-label="Principal">
            <a href="#como" className="l hide-sm">Cómo funciona</a>
            <a href="#precios" className="l hide-sm">Precios</a>
            <a href="#faq" className="l hide-sm">Preguntas</a>
            <Link href="/order" className="btn btn-primary">Pedir reserva</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="display">Tu prueba de salida en minutos, sin comprar un pasaje de $300.</h1>
              <p className="lead">Te hacemos una reserva de vuelo real con código PNR que puedes verificar en la web de la aerolínea. Sirve para el check-in, migración o tu solicitud de visa, y se cancela sola a las 48 horas.</p>
              <ul className="facts">
                <li><Check />Desde ${PRICES.oneWay} por pasajero</li>
                <li><Check />Sin crear cuenta</li>
                <li><Check />Tarjeta, Apple Pay o Google Pay</li>
              </ul>
            </div>

            {/* La tarjeta de embarque es también el primer paso del pedido (formulario GET, funciona sin JS). */}
            <form className="pass" action="/order" method="get" aria-labelledby="pass-title">
              <div className="pass-head">
                <b id="pass-title">Reserva de vuelo</b>
                <span className="pass-tag">Temporal · 48 h</span>
              </div>
              <div className="pass-body">
                <div className="pass-route">
                  <div className="field"><label htmlFor="h-from">Desde</label><input id="h-from" name="desde" placeholder="Bogotá (BOG)" maxLength={60} autoComplete="off" /></div>
                  <svg className="plane" width="36" height="22" viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 12h34M28 5l8 7-8 7" /></svg>
                  <div className="field"><label htmlFor="h-to">Hacia</label><input id="h-to" name="hacia" placeholder="Panamá (PTY)" maxLength={60} autoComplete="off" /></div>
                </div>
                <button type="submit" className="btn btn-primary btn-lg">Empezar mi reserva</button>
              </div>
              <div className="pass-tear" aria-hidden="true" />
              <dl className="pass-stub">
                <div><dt>Pasajero</dt><dd>Tu nombre</dd></div>
                <div><dt>Código PNR</dt><dd>De la aerolínea</dd></div>
                <div><dt>Validez</dt><dd>48 horas</dd></div>
              </dl>
              <p className="pass-note">Es una reserva temporal, no un boleto emitido. No sirve para volar.</p>
            </form>
          </div>
        </section>

        <section id="como" className="sec" style={{ background: 'var(--surface)' }}>
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">Cómo funciona</h2>
              <p className="lead">Tres pasos y la tienes en tu correo.</p>
            </div>
            <ol className="route">
              {steps.map((s) => (<li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>))}
            </ol>
          </div>
        </section>

        <section className="sec">
          <div className="wrap" style={{ maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="h2">Comprar un pasaje de salida o pedir una reserva</h2>
            <div className="compare">
              <table>
                <thead><tr><th scope="col"><span className="sr-only">Concepto</span></th><th scope="col">Pasaje completo</th><th scope="col" className="hl">{BRAND}</th></tr></thead>
                <tbody>{rows.map(([k, a, b]) => (<tr key={k}><th scope="row" style={{ color: 'var(--ink)', fontSize: '1rem' }}>{k}</th><td style={{ color: 'var(--muted)' }}>{a}</td><td className="hl">{b}</td></tr>))}</tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="sec night">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <h2 className="h2">Por qué puedes confiar</h2>
            <div className="trust">
              {trust.map((c) => (<div key={c.t}><Icon name={c.i} /><h3>{c.t}</h3><p>{c.d}</p></div>))}
            </div>
            <p className="guarantee"><strong>Garantía:</strong> si tu PNR no se puede verificar en la web de la aerolínea durante su vigencia, te devolvemos el dinero.</p>
          </div>
        </section>

        <section id="precios" className="sec">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
              <h2 className="h2">Precios claros</h2>
              <p className="lead">Un solo pago, sin suscripción. Precio por pasajero, hasta {MAX_PAX} en la misma reserva.</p>
            </div>
            <div className="prices">
              {[
                { t: 'Solo ida', p: PRICES.oneWay, d: 'Una reserva de salida con PNR, válida por 48 horas.', q: '' },
                { t: 'Ida y vuelta', p: PRICES.roundTrip, d: 'Ida y regreso en una sola reserva. Ideal para solicitudes de visa.', q: '?tipo=ida-y-vuelta', top: true },
              ].map((x) => (
                <div key={x.t} className={`price${x.top ? ' top' : ''}`}>
                  {x.top && <span className="tag">Ideal para visas</span>}
                  <h3 style={{ fontSize: '1.35rem' }}>{x.t}</h3>
                  <div className="amt">${x.p}<small>por pasajero</small></div>
                  <p>{x.d}</p>
                  <Link href={`/order${x.q}`} className={`btn ${x.top ? 'btn-primary' : 'btn-dark'}`}>Elegir {x.t.toLowerCase()}</Link>
                </div>
              ))}
            </div>
            <div className="addons">
              {[
                ['Activar más tarde', 'Pide hoy y la reserva se activa el día que la necesites.', PRICES.later],
                ['Cambio flexible', 'Un cambio de fecha, ruta o nombre mientras esté vigente.', PRICES.flex],
              ].map(([t, d, p]) => (
                <div key={t} className="addon"><div><b>{t}</b><span>{d}</span></div><strong>+${p}</strong></div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ background: 'var(--surface)', paddingBlock: 72 }}>
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(1.6rem,2.6vw,2rem)' }}>¿A dónde viajas?</h2>
            <p className="lead" style={{ fontSize: '1.05rem' }}>Las aerolíneas y migración de muchos países pueden pedirte prueba de salida si viajas solo ida. Revisa siempre los requisitos oficiales de tu destino antes de viajar.</p>
            <ul className="chips">{countries.map((c) => (<li key={c}>{c}</li>))}</ul>
          </div>
        </section>

        <section id="faq" className="sec">
          <div className="wrap" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <h2 className="h2">Preguntas frecuentes</h2>
            <div className="faq">{faqs.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="cta">
              <div style={{ flex: '1 1 380px' }}>
                <h2 className="h2">¿Listo para viajar?</h2>
                <p>Pide tu reserva ahora y recíbela en tu correo.</p>
              </div>
              <Link href="/order" className="btn btn-primary btn-lg">Pedir desde ${PRICES.oneWay}</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap row" style={{ justifyContent: 'space-between', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 480 }}>
            <Logo />
            <p style={{ lineHeight: 1.55 }}>Reservas de vuelo temporales con PNR. No es un boleto emitido y no sirve para volar. La aceptación final depende de cada aerolínea y autoridad migratoria.</p>
          </div>
          <nav aria-label="Pie de página" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <a href="mailto:hola@example.com">Contacto</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

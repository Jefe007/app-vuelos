'use client';
import { useEffect, useRef, useState } from 'react';
import { PRICES, MAX_PAX, calcTotal } from '@/lib/config';

const emptyPerson = { first: '', last: '', nat: '', born: '', gender: '' };
const STORE_KEY = 'vp-order';
const labels = ['Ruta', 'Pasajeros', 'Revisar y pagar'];

// "2026-12-03" → "3 dic 2026" (sin desfase de zona horaria)
function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Sugerencias de aeropuertos (Duffel, vía /api/places). Si Duffel no está activo, no muestra nada.
function PlaceList({ id, query }) {
  const [opts, setOpts] = useState([]);
  useEffect(() => {
    const q = (query || '').trim();
    if (q.length < 2 || /\([A-Z]{3}\)$/.test(q)) { setOpts([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/places?q=${encodeURIComponent(q)}`, { signal: ctrl.signal }).then((r) => r.json()).then((d) => setOpts(d.places || [])).catch(() => {});
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query]);
  return <datalist id={id}>{opts.map((p) => <option key={p.code + p.type} value={p.label}>{p.type === 'airport' ? p.name : 'Todos los aeropuertos'}</option>)}</datalist>;
}

export default function OrderForm({ initialRound, initialFrom = '', initialTo = '' }) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ round: initialRound, from: initialFrom, to: initialTo, dep: '', ret: '', act: '', pax: 1, later: false, flex: false, email: '', wa: '', terms: false });
  const [people, setPeople] = useState(Array.from({ length: MAX_PAX }, () => ({ ...emptyPerson })));
  const [error, setError] = useState('');
  const [bad, setBad] = useState(''); // id del campo con error
  const [loading, setLoading] = useState(false);
  const [restored, setRestored] = useState(false);
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  // Recupera el pedido si el usuario vuelve (por ejemplo, al cancelar en Stripe).
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
      if (saved?.f) {
        setF({ ...saved.f, round: initialRound || saved.f.round, from: initialFrom || saved.f.from, to: initialTo || saved.f.to, terms: false });
        if (Array.isArray(saved.people)) setPeople(Array.from({ length: MAX_PAX }, (_, i) => ({ ...emptyPerson, ...(saved.people[i] || {}) })));
        if (saved.step) setStep(Math.min(Math.max(saved.step, 1), 3));
      }
    } catch {}
    setRestored(true);
  }, [initialRound, initialFrom, initialTo]);

  useEffect(() => {
    if (!restored) return;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ f, people, step })); } catch {}
  }, [f, people, step, restored]);

  // Al cambiar de paso: subir al inicio y mover el foco al título (móvil y lectores de pantalla).
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const h = headingRef.current;
    if (!h) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    h.focus({ preventScroll: true });
  }, [step]);

  const clearErr = () => { setError(''); setBad(''); };
  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setF((s) => ({ ...s, [k]: v })); clearErr(); };
  const setPerson = (i, k) => (e) => { const v = e.target.value; setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p))); clearErr(); };

  const pax = Number(f.pax) || 1;
  const base = f.round ? PRICES.roundTrip : PRICES.oneWay;
  const total = calcTotal(f);
  const today = new Date().toISOString().slice(0, 10);

  function validate() {
    if (step === 1) {
      if (!f.from.trim()) return ['Escribe desde dónde sale el vuelo.', 'from'];
      if (!f.to.trim()) return ['Escribe a dónde va el vuelo.', 'to'];
      if (!f.dep) return ['Elige la fecha de salida.', 'dep'];
      if (f.round && !f.ret) return ['Falta la fecha de regreso.', 'ret'];
      if (f.round && f.ret < f.dep) return ['La fecha de regreso tiene que ser después de la salida.', 'ret'];
      if (f.later && !f.act) return ['Elige la fecha en que quieres activar la reserva.', 'act'];
    }
    if (step === 2) {
      for (let i = 0; i < pax; i++) {
        const p = people[i];
        for (const [k, name] of [['first', 'el nombre'], ['last', 'el apellido'], ['born', 'la fecha de nacimiento'], ['gender', 'el sexo'], ['nat', 'la nacionalidad']]) {
          if (!String(p[k] || '').trim()) return [`Falta ${name} del pasajero ${i + 1}.`, `${k}${i}`];
        }
      }
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return ['Escribe un correo válido. Ahí te llega la reserva.', 'email'];
      if (!/^\+?[1-9]\d{6,14}$/.test(f.wa.replace(/[^\d+]/g, ''))) return ['Escribe tu teléfono con código de país, por ejemplo +58 412 000 0000.', 'wa'];
    }
    if (step === 3 && !f.terms) return ['Marca la casilla para confirmar que es una reserva temporal.', 'terms'];
    return null;
  }

  async function submit(e) {
    e.preventDefault();
    if (loading) return;
    const err = validate();
    if (err) {
      setError(err[0]); setBad(err[1]);
      document.getElementById(err[1])?.focus();
      return;
    }
    if (step < 3) return setStep(step + 1);
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, pax, people: people.slice(0, pax) }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo iniciar el pago.');
      window.location.href = data.url;
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  // Props comunes de accesibilidad para un campo
  const a = (id) => ({ id, 'aria-invalid': bad === id || undefined, 'aria-describedby': bad === id ? 'form-error' : undefined });

  const names = people.slice(0, pax).map((p) => `${p.first} ${p.last}`.trim()).filter(Boolean).join(', ');
  const cta = loading ? 'Abriendo pago…' : step === 3 ? `Pagar $${total}` : 'Continuar';

  return (
    <>
      <ol className="steps" aria-label="Pasos del pedido" style={{ marginBottom: 24 }}>
        {labels.map((l, i) => (
          <li key={l} className={step === i + 1 ? 'on' : step > i + 1 ? 'done' : ''} aria-current={step === i + 1 ? 'step' : undefined}>
            <span aria-hidden="true">{step > i + 1 ? '✓' : i + 1}</span>
            <span className="sr-only">Paso {i + 1}{step > i + 1 ? ', completado' : ''}: </span>{l}
          </li>
        ))}
      </ol>

      <div className="row" style={{ gap: 28, alignItems: 'flex-start' }}>
        <form id="order-form" noValidate onSubmit={submit} className="card order-card" style={{ flex: '999 1 560px', minWidth: 0 }}>
          <div key={step} className="step-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {step === 1 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">¿Qué ruta necesitas?</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>Pon la salida del país al que llegas. No tiene que ser el vuelo que vas a tomar de verdad.</p>
              </div>
              <div className="seg" role="group" aria-label="Tipo de reserva" style={{ '--i': f.round ? 1 : 0 }}>
                <button type="button" aria-pressed={!f.round} onClick={() => { setF((s) => ({ ...s, round: false })); clearErr(); }}>Solo ida · ${PRICES.oneWay}</button>
                <button type="button" aria-pressed={f.round} onClick={() => { setF((s) => ({ ...s, round: true })); clearErr(); }}>Ida y vuelta · ${PRICES.roundTrip}</button>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="from">Desde (ciudad o aeropuerto)</label><input {...a('from')} list="places-from" placeholder="Ej. Bangkok (BKK)" value={f.from} onChange={set('from')} maxLength={60} autoComplete="off" enterKeyHint="next" /><PlaceList id="places-from" query={f.from} /></div>
                <div className="field"><label htmlFor="to">Hacia</label><input {...a('to')} list="places-to" placeholder="Ej. Singapur (SIN)" value={f.to} onChange={set('to')} maxLength={60} autoComplete="off" enterKeyHint="next" /><PlaceList id="places-to" query={f.to} /></div>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="dep">Fecha de salida</label><input {...a('dep')} type="date" min={today} value={f.dep} onChange={set('dep')} /></div>
                {f.round && <div className="field"><label htmlFor="ret">Fecha de regreso</label><input {...a('ret')} type="date" min={f.dep || today} value={f.ret} onChange={set('ret')} /></div>}
                <div className="field" style={{ flex: '1 1 160px' }}><label htmlFor="pax">Pasajeros</label>
                  <select id="pax" value={f.pax} onChange={set('pax')}>{Array.from({ length: MAX_PAX }, (_, i) => <option key={i} value={i + 1}>{i + 1} pasajero{i ? 's' : ''}</option>)}</select>
                </div>
              </div>
              <fieldset className="extras">
                <legend>Extras opcionales</legend>
                <div className="check"><input id="later" type="checkbox" checked={f.later} onChange={set('later')} /><label htmlFor="later"><strong>Activar más tarde · +${PRICES.later}</strong><br /><span className="hint">Pide hoy y la reserva se activa el día que tú digas.</span></label></div>
                {f.later && <div className="field" style={{ paddingLeft: 32, maxWidth: 320 }}><label htmlFor="act">Fecha de activación</label><input {...a('act')} type="date" min={today} value={f.act} onChange={set('act')} /></div>}
                <div className="check"><input id="flex" type="checkbox" checked={f.flex} onChange={set('flex')} /><label htmlFor="flex"><strong>Cambio flexible · +${PRICES.flex}</strong><br /><span className="hint">Un cambio de fecha, ruta o nombre mientras la reserva esté vigente.</span></label></div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">Datos del pasajero{pax > 1 ? 's' : ''}</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>Escribe los nombres <strong>tal como aparecen en el pasaporte</strong>. Si no coinciden, la aerolínea puede rechazar la reserva.</p>
              </div>
              {people.slice(0, pax).map((p, i) => (
                <fieldset key={i} className="pax-box">
                  <legend>Pasajero {i + 1}</legend>
                  <div className="row" style={{ gap: 14 }}>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`first${i}`}>Nombre(s)</label><input {...a(`first${i}`)} autoComplete={i === 0 ? 'given-name' : 'off'} autoCapitalize="words" spellCheck={false} value={p.first} onChange={setPerson(i, 'first')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`last${i}`}>Apellido(s)</label><input {...a(`last${i}`)} autoComplete={i === 0 ? 'family-name' : 'off'} autoCapitalize="words" spellCheck={false} value={p.last} onChange={setPerson(i, 'last')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`born${i}`}>Fecha de nacimiento</label><input {...a(`born${i}`)} type="date" max={today} min="1900-01-01" autoComplete={i === 0 ? 'bday' : 'off'} value={p.born} onChange={setPerson(i, 'born')} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`gender${i}`}>Sexo (como en el pasaporte)</label><select {...a(`gender${i}`)} value={p.gender} onChange={setPerson(i, 'gender')}><option value="">Elige…</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`nat${i}`}>Nacionalidad</label><input {...a(`nat${i}`)} placeholder="Ej. Venezolana" autoCapitalize="words" value={p.nat} onChange={setPerson(i, 'nat')} maxLength={30} /></div>
                  </div>
                </fieldset>
              ))}
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="email">Correo (aquí llega la reserva)</label><input {...a('email')} type="email" inputMode="email" autoCapitalize="none" spellCheck={false} autoComplete="email" placeholder="tu@correo.com" value={f.email} onChange={set('email')} maxLength={80} /></div>
                <div className="field"><label htmlFor="wa">Teléfono o WhatsApp</label><input {...a('wa')} type="tel" inputMode="tel" autoComplete="tel" placeholder="+58 412 000 0000" value={f.wa} onChange={set('wa')} maxLength={25} /></div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">Revisa y paga</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>Revisa que todo esté bien. El pago se hace en Stripe y no guardamos los datos de tu tarjeta.</p>
              </div>
              <dl className="review">
                {[
                  ['Ruta', `${f.from} → ${f.to}${f.round ? ' (ida y vuelta)' : ''}`, 1],
                  ['Fechas', `${fmtDate(f.dep)}${f.round ? ' – ' + fmtDate(f.ret) : ''}${f.later ? ' · se activa el ' + fmtDate(f.act) : ''}`, 1],
                  [pax > 1 ? 'Pasajeros' : 'Pasajero', names, 2],
                  ['Enviar a', f.email, 2],
                ].map(([k, v, s]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                    <button type="button" className="link-btn" onClick={() => { setStep(s); clearErr(); }}>Editar<span className="sr-only"> {k.toLowerCase()}</span></button>
                  </div>
                ))}
              </dl>
              <div className="check terms-box">
                <input {...a('terms')} type="checkbox" checked={f.terms} onChange={set('terms')} />
                <label htmlFor="terms">Entiendo que esto es una <strong>reserva temporal</strong>, no un boleto emitido, que no sirve para volar y que se cancela sola. La aceptación final depende de la aerolínea y de migración.</label>
              </div>
              <p className="small">Tarjeta, Apple Pay o Google Pay. Procesado por Stripe.</p>
            </>
          )}

          </div>
          <div aria-live="polite" style={{ marginTop: error ? 20 : 0 }}>{error && <p id="form-error" role="alert" className="err">{error}</p>}</div>

          <div className="form-actions" style={{ marginTop: 24 }}>
            {step > 1 ? <button type="button" className="btn btn-ghost" onClick={() => { setStep(step - 1); clearErr(); }}>Atrás</button> : <span />}
            <button type="submit" className="btn btn-primary hide-sm" disabled={loading}>{cta}</button>
          </div>
        </form>

        <aside className="card" aria-label="Resumen del pedido" style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: 24, position: 'sticky', top: 20 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Tu pedido</h2>
          <div className="summary-route">
            <span>{f.from || 'Origen'}</span>
            <svg width="32" height="20" viewBox="0 0 40 24" fill="none" stroke="var(--sign)" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 12h34M28 5l8 7-8 7" /></svg>
            <span style={{ textAlign: 'right' }}>{f.to || 'Destino'}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <div className="line-item"><span>{f.round ? 'Ida y vuelta' : 'Solo ida'} × {pax}</span><strong>${base * pax}</strong></div>
            {f.later && <div className="line-item"><span>Activar más tarde</span><strong>${PRICES.later * pax}</strong></div>}
            {f.flex && <div className="line-item"><span>Cambio flexible</span><strong>${PRICES.flex * pax}</strong></div>}
          </div>
          <div className="total"><b>Total</b><b>${total}</b></div>
          <ul className="ticks">
            {['PNR verificable en la aerolínea', 'Válida 48 h, se cancela sola', 'Sin crear cuenta'].map((t) => (
              <li key={t}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>{t}</li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Barra fija en móvil: total y acción principal siempre a la vista */}
      <div className="mbar">
        <div>
          <div style={{ fontSize: 13, color: 'var(--soft)' }}>Total · {pax} pasajero{pax > 1 ? 's' : ''}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 750 }}>${total}</div>
        </div>
        <button type="submit" form="order-form" className="btn btn-primary" disabled={loading} style={{ flex: '1 1 auto', maxWidth: 240 }}>{cta}</button>
      </div>
    </>
  );
}

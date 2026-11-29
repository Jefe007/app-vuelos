'use client';
import { useState } from 'react';
import { PRICES, MAX_PAX, calcTotal } from '@/lib/config';

const emptyPerson = { first: '', last: '', nat: '' };

export default function OrderForm({ initialRound }) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ round: initialRound, from: '', to: '', dep: '', ret: '', act: '', pax: 1, later: false, flex: false, email: '', wa: '', terms: false });
  const [people, setPeople] = useState(Array.from({ length: MAX_PAX }, () => ({ ...emptyPerson })));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setF((s) => ({ ...s, [k]: v })); setError(''); };
  const setPerson = (i, k) => (e) => { const v = e.target.value; setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p))); setError(''); };

  const pax = Number(f.pax) || 1;
  const base = f.round ? PRICES.roundTrip : PRICES.oneWay;
  const total = calcTotal(f);
  const today = new Date().toISOString().slice(0, 10);

  function validate() {
    if (step === 1) {
      if (!f.from.trim() || !f.to.trim() || !f.dep) return 'Completa origen, destino y fecha de salida.';
      if (f.round && !f.ret) return 'Falta la fecha de regreso.';
      if (f.round && f.ret < f.dep) return 'La fecha de regreso tiene que ser después de la salida.';
      if (f.later && !f.act) return 'Elige la fecha en que quieres activar la reserva.';
    }
    if (step === 2) {
      for (let i = 0; i < pax; i++) {
        const p = people[i];
        if (!p.first.trim() || !p.last.trim() || !p.nat.trim()) return `Completa los datos del pasajero ${i + 1}.`;
      }
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return 'Escribe un correo válido.';
    }
    if (step === 3 && !f.terms) return 'Debes aceptar que es una reserva temporal.';
    return '';
  }

  async function next() {
    const err = validate();
    if (err) return setError(err);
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

  const labels = ['Ruta', 'Pasajero', 'Pago'];
  const names = people.slice(0, pax).map((p) => `${p.first} ${p.last}`.trim()).filter(Boolean).join(', ');

  return (
    <>
      <ol className="steps" aria-label="Pasos del pedido" style={{ marginBottom: 24 }}>
        {labels.map((l, i) => (
          <li key={l} className={step === i + 1 ? 'on' : step > i + 1 ? 'done' : ''} aria-current={step === i + 1 ? 'step' : undefined}>
            <span>{step > i + 1 ? '✓' : i + 1}</span>{l}
          </li>
        ))}
      </ol>

      <div className="row" style={{ gap: 28, alignItems: 'flex-start' }}>
        <section className="card" style={{ flex: '999 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24, padding: 32 }}>
          {step === 1 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 style={{ fontSize: 30 }}>¿Qué ruta necesitas?</h1>
                <p style={{ color: 'var(--muted)' }}>Pon la salida del país al que llegas. No tiene que ser el vuelo que vas a tomar de verdad.</p>
              </div>
              <div className="seg" role="group" aria-label="Tipo de reserva">
                <button type="button" aria-pressed={!f.round} onClick={() => setF((s) => ({ ...s, round: false }))}>Solo ida · ${PRICES.oneWay}</button>
                <button type="button" aria-pressed={f.round} onClick={() => setF((s) => ({ ...s, round: true }))}>Ida y vuelta · ${PRICES.roundTrip}</button>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="from">Desde (ciudad o aeropuerto)</label><input id="from" placeholder="Ej. Bangkok (BKK)" value={f.from} onChange={set('from')} maxLength={60} /></div>
                <div className="field"><label htmlFor="to">Hacia</label><input id="to" placeholder="Ej. Singapur (SIN)" value={f.to} onChange={set('to')} maxLength={60} /></div>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="dep">Fecha de salida</label><input id="dep" type="date" min={today} value={f.dep} onChange={set('dep')} /></div>
                {f.round && <div className="field"><label htmlFor="ret">Fecha de regreso</label><input id="ret" type="date" min={f.dep || today} value={f.ret} onChange={set('ret')} /></div>}
                <div className="field" style={{ flex: '1 1 160px' }}><label htmlFor="pax">Pasajeros</label>
                  <select id="pax" value={f.pax} onChange={set('pax')}>{Array.from({ length: MAX_PAX }, (_, i) => <option key={i} value={i + 1}>{i + 1} pasajero{i ? 's' : ''}</option>)}</select>
                </div>
              </div>
              <fieldset style={{ border: '1px solid var(--line)', borderRadius: 14, padding: '16px 18px', margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <legend style={{ fontSize: 14, fontWeight: 600, padding: '0 6px' }}>Extras opcionales</legend>
                <div className="check"><input id="later" type="checkbox" checked={f.later} onChange={set('later')} /><label htmlFor="later"><strong>Activar más tarde · +${PRICES.later}</strong><br />Pide hoy y la reserva se activa el día que tú digas.</label></div>
                {f.later && <div className="field" style={{ paddingLeft: 32, maxWidth: 320 }}><label htmlFor="act">Fecha de activación</label><input id="act" type="date" min={today} value={f.act} onChange={set('act')} /></div>}
                <div className="check"><input id="flex" type="checkbox" checked={f.flex} onChange={set('flex')} /><label htmlFor="flex"><strong>Cambio flexible · +${PRICES.flex}</strong><br />Un cambio de fecha, ruta o nombre mientras la reserva esté vigente.</label></div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 style={{ fontSize: 30 }}>Datos del pasajero</h1>
                <p style={{ color: 'var(--muted)' }}>Escribe los nombres tal como aparecen en el pasaporte.</p>
              </div>
              {people.slice(0, pax).map((p, i) => (
                <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3 style={{ fontSize: 17 }}>Pasajero {i + 1}</h3>
                  <div className="row" style={{ gap: 14 }}>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`first${i}`}>Nombre(s)</label><input id={`first${i}`} autoComplete="given-name" value={p.first} onChange={setPerson(i, 'first')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`last${i}`}>Apellido(s)</label><input id={`last${i}`} autoComplete="family-name" value={p.last} onChange={setPerson(i, 'last')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`nat${i}`}>Nacionalidad</label><input id={`nat${i}`} placeholder="Ej. Venezolana" value={p.nat} onChange={setPerson(i, 'nat')} maxLength={30} /></div>
                  </div>
                </div>
              ))}
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="email">Correo (aquí llega la reserva)</label><input id="email" type="email" autoComplete="email" placeholder="tu@correo.com" value={f.email} onChange={set('email')} maxLength={80} /></div>
                <div className="field"><label htmlFor="wa">WhatsApp (opcional)</label><input id="wa" type="tel" autoComplete="tel" placeholder="+58 412 000 0000" value={f.wa} onChange={set('wa')} maxLength={25} /></div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 style={{ fontSize: 30 }}>Revisa y paga</h1>
                <p style={{ color: 'var(--muted)' }}>El pago se hace en Stripe. No guardamos los datos de tu tarjeta.</p>
              </div>
              <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  ['Ruta', `${f.from} → ${f.to}${f.round ? ' (ida y vuelta)' : ''}`],
                  ['Fechas', `${f.dep}${f.round ? ' / ' + f.ret : ''}${f.later ? ' · se activa ' + f.act : ''}`],
                  ['Pasajeros', names],
                  ['Enviar a', f.email],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><dt style={{ color: 'var(--soft)' }}>{k}</dt><dd style={{ margin: 0, fontWeight: 600 }}>{v}</dd></div>
                ))}
              </dl>
              <div className="check" style={{ background: 'var(--bg)', borderRadius: 12, padding: '14px 16px' }}>
                <input id="terms" type="checkbox" checked={f.terms} onChange={set('terms')} />
                <label htmlFor="terms">Entiendo que esto es una <strong>reserva temporal</strong>, no un boleto emitido, que no sirve para volar y que se cancela sola. La aceptación final depende de la aerolínea y de migración.</label>
              </div>
              <p style={{ fontSize: 14, color: 'var(--soft)' }}>Tarjeta · Apple Pay · Google Pay — procesado por Stripe</p>
            </>
          )}

          {error && <p role="alert" className="err">{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', borderTop: '1px solid #EEF0F4', paddingTop: 20 }}>
            {step > 1 ? <button type="button" className="btn btn-ghost" onClick={() => { setStep(step - 1); setError(''); }}>Atrás</button> : <span />}
            <button type="button" className="btn btn-primary" onClick={next} disabled={loading}>
              {loading ? 'Abriendo pago…' : step === 3 ? `Pagar $${total} con Stripe` : 'Continuar'}
            </button>
          </div>
        </section>

        <aside className="card" aria-label="Resumen del pedido" style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}>
          <h2 style={{ fontSize: 20 }}>Tu pedido</h2>
          <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 14, padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'var(--font-grotesk)', fontSize: 22, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{f.from || 'Origen'}</span>
            <svg width="32" height="20" viewBox="0 0 40 24" fill="none" stroke="#8FB0FF" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 12h34M28 5l8 7-8 7" /></svg>
            <span style={{ fontFamily: 'var(--font-grotesk)', fontSize: 22, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, textAlign: 'right' }}>{f.to || 'Destino'}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>{f.round ? 'Ida y vuelta' : 'Solo ida'} × {pax}</span><strong>${base * pax}</strong></div>
            {f.later && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>Activar más tarde</span><strong>${PRICES.later * pax}</strong></div>}
            {f.flex && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>Cambio flexible</span><strong>${PRICES.flex * pax}</strong></div>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #EEF0F4', paddingTop: 14 }}>
            <span style={{ fontWeight: 600 }}>Total</span><span style={{ fontFamily: 'var(--font-grotesk)', fontSize: 30, fontWeight: 700 }}>${total}</span>
          </div>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: 'var(--muted)' }}>
            {['PNR verificable en la aerolínea', 'Válida 48 h, se cancela sola', 'Sin crear cuenta'].map((t) => (
              <li key={t} style={{ display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)', fontWeight: 700 }} aria-hidden="true">✓</span>{t}</li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}

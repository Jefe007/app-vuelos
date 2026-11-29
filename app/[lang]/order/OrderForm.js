'use client';
import { useEffect, useRef, useState } from 'react';
import { PRICES, MAX_PAX, calcTotal } from '@/lib/config';
import { normalizePhone } from '@/lib/phone';
import { getDict } from '@/lib/i18n';

const emptyPerson = { first: '', last: '', nat: '', born: '', gender: '' };
const STORE_KEY = 'vp-order';

// "2026-12-03" → "3 dic 2026" / "Dec 3, 2026" (sin desfase de zona horaria)
function fmtDate(iso, locale) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

// Sugerencias de aeropuertos (Duffel, vía /api/places). Si Duffel no está activo, no muestra nada.
function PlaceList({ id, query, allLabel }) {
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
  return <datalist id={id}>{opts.map((p) => <option key={p.code + p.type} value={p.label}>{p.type === 'airport' ? p.name : allLabel}</option>)}</datalist>;
}

export default function OrderForm({ lang, initialRound, initialFrom = '', initialTo = '' }) {
  const t = getDict(lang);
  const T = t.order;
  const fd = (iso) => fmtDate(iso, t.dateLocale);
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
      if (!f.from.trim()) return [T.err.from, 'from'];
      if (!f.to.trim()) return [T.err.to, 'to'];
      if (!f.dep) return [T.err.dep, 'dep'];
      if (f.round && !f.ret) return [T.err.ret, 'ret'];
      if (f.round && f.ret < f.dep) return [T.err.retBefore, 'ret'];
      if (f.later && !f.act) return [T.err.act, 'act'];
    }
    if (step === 2) {
      for (let i = 0; i < pax; i++) {
        const p = people[i];
        for (const k of ['first', 'last', 'born', 'gender', 'nat']) {
          if (!String(p[k] || '').trim()) return [T.err.missing(T.err.field[k], i + 1), `${k}${i}`];
        }
      }
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return [T.err.email, 'email'];
      if (!normalizePhone(f.wa)) return [t.errors.phone, 'wa'];
    }
    if (step === 3 && !f.terms) return [T.err.terms, 'terms'];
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
        body: JSON.stringify({ ...f, pax, people: people.slice(0, pax), lang }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || T.err.pay);
      window.location.href = data.url;
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  // Props comunes de accesibilidad para un campo
  const a = (id) => ({ id, 'aria-invalid': bad === id || undefined, 'aria-describedby': bad === id ? 'form-error' : undefined });

  const names = people.slice(0, pax).map((p) => `${p.first} ${p.last}`.trim()).filter(Boolean).join(', ');
  const cta = loading ? T.opening : step === 3 ? T.pay(total) : T.next;

  return (
    <>
      <ol className="steps" aria-label={T.stepsAria} style={{ marginBottom: 24 }}>
        {T.labels.map((l, i) => (
          <li key={l} className={step === i + 1 ? 'on' : step > i + 1 ? 'done' : ''} aria-current={step === i + 1 ? 'step' : undefined}>
            <span aria-hidden="true">{step > i + 1 ? '✓' : i + 1}</span>
            <span className="sr-only">{T.stepSr(i + 1, step > i + 1)}</span>{l}
          </li>
        ))}
      </ol>

      <div className="row" style={{ gap: 28, alignItems: 'flex-start' }}>
        <form id="order-form" noValidate onSubmit={submit} className="card order-card" style={{ flex: '999 1 560px', minWidth: 0 }}>
          <div key={step} className="step-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {step === 1 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">{T.s1.h}</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>{T.s1.p}</p>
              </div>
              <div className="seg" role="group" aria-label={T.s1.type} style={{ '--i': f.round ? 1 : 0 }}>
                <button type="button" aria-pressed={!f.round} onClick={() => { setF((s) => ({ ...s, round: false })); clearErr(); }}>{T.s1.oneWay} · ${PRICES.oneWay}</button>
                <button type="button" aria-pressed={f.round} onClick={() => { setF((s) => ({ ...s, round: true })); clearErr(); }}>{T.s1.round} · ${PRICES.roundTrip}</button>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="from">{T.s1.from}</label><input {...a('from')} list="places-from" placeholder={T.s1.fromPh} value={f.from} onChange={set('from')} maxLength={60} autoComplete="off" enterKeyHint="next" /><PlaceList id="places-from" query={f.from} allLabel={T.allAirports} /></div>
                <div className="field"><label htmlFor="to">{T.s1.to}</label><input {...a('to')} list="places-to" placeholder={T.s1.toPh} value={f.to} onChange={set('to')} maxLength={60} autoComplete="off" enterKeyHint="next" /><PlaceList id="places-to" query={f.to} allLabel={T.allAirports} /></div>
              </div>
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="dep">{T.s1.dep}</label><input {...a('dep')} type="date" min={today} value={f.dep} onChange={set('dep')} /></div>
                {f.round && <div className="field"><label htmlFor="ret">{T.s1.ret}</label><input {...a('ret')} type="date" min={f.dep || today} value={f.ret} onChange={set('ret')} /></div>}
                <div className="field" style={{ flex: '1 1 160px' }}><label htmlFor="pax">{T.s1.pax}</label>
                  <select id="pax" value={f.pax} onChange={set('pax')}>{Array.from({ length: MAX_PAX }, (_, i) => <option key={i} value={i + 1}>{T.s1.paxN(i + 1)}</option>)}</select>
                </div>
              </div>
              <fieldset className="extras">
                <legend>{T.s1.extras}</legend>
                <div className="check"><input id="later" type="checkbox" checked={f.later} onChange={set('later')} /><label htmlFor="later"><strong>{T.s1.later} · +${PRICES.later}</strong><br /><span className="hint">{T.s1.laterHint}</span></label></div>
                {f.later && <div className="field" style={{ paddingLeft: 32, maxWidth: 320 }}><label htmlFor="act">{T.s1.act}</label><input {...a('act')} type="date" min={today} value={f.act} onChange={set('act')} /></div>}
                <div className="check"><input id="flex" type="checkbox" checked={f.flex} onChange={set('flex')} /><label htmlFor="flex"><strong>{T.s1.flex} · +${PRICES.flex}</strong><br /><span className="hint">{T.s1.flexHint}</span></label></div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">{T.s2.h(pax)}</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>{T.s2.p[0]}<strong>{T.s2.p[1]}</strong>{T.s2.p[2]}</p>
              </div>
              {people.slice(0, pax).map((p, i) => (
                <fieldset key={i} className="pax-box">
                  <legend>{T.s2.paxN(i + 1)}</legend>
                  <div className="row" style={{ gap: 14 }}>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`first${i}`}>{T.s2.first}</label><input {...a(`first${i}`)} autoComplete={i === 0 ? 'given-name' : 'off'} autoCapitalize="words" spellCheck={false} value={p.first} onChange={setPerson(i, 'first')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`last${i}`}>{T.s2.last}</label><input {...a(`last${i}`)} autoComplete={i === 0 ? 'family-name' : 'off'} autoCapitalize="words" spellCheck={false} value={p.last} onChange={setPerson(i, 'last')} maxLength={40} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`born${i}`}>{T.s2.born}</label><input {...a(`born${i}`)} type="date" max={today} min="1900-01-01" autoComplete={i === 0 ? 'bday' : 'off'} value={p.born} onChange={setPerson(i, 'born')} /></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`gender${i}`}>{T.s2.gender}</label><select {...a(`gender${i}`)} value={p.gender} onChange={setPerson(i, 'gender')}><option value="">{T.s2.choose}</option><option value="f">{T.s2.f}</option><option value="m">{T.s2.m}</option></select></div>
                    <div className="field" style={{ flexBasis: 200 }}><label htmlFor={`nat${i}`}>{T.s2.nat}</label><input {...a(`nat${i}`)} placeholder={T.s2.natPh} autoCapitalize="words" value={p.nat} onChange={setPerson(i, 'nat')} maxLength={30} /></div>
                  </div>
                </fieldset>
              ))}
              <div className="row" style={{ gap: 16 }}>
                <div className="field"><label htmlFor="email">{T.s2.email}</label><input {...a('email')} type="email" inputMode="email" autoCapitalize="none" spellCheck={false} autoComplete="email" placeholder={T.s2.emailPh} value={f.email} onChange={set('email')} maxLength={80} /></div>
                <div className="field"><label htmlFor="wa">{T.s2.wa}</label><input {...a('wa')} type="tel" inputMode="tel" autoComplete="tel" placeholder={T.s2.waPh} value={f.wa} onChange={set('wa')} maxLength={25} /></div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <h1 ref={headingRef} tabIndex={-1} className="step-h">{T.s3.h}</h1>
                <p style={{ color: 'var(--muted)', lineHeight: 1.5 }}>{T.s3.p}</p>
              </div>
              <dl className="review">
                {[
                  [T.s3.route, `${f.from} → ${f.to}${f.round ? T.s3.roundTag : ''}`, 1],
                  [T.s3.dates, `${fd(f.dep)}${f.round ? ' – ' + fd(f.ret) : ''}${f.later ? T.s3.activates + fd(f.act) : ''}`, 1],
                  [pax > 1 ? T.s3.paxN : T.s3.pax1, names, 2],
                  [T.s3.sendTo, f.email, 2],
                ].map(([k, v, s]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                    <button type="button" className="link-btn" onClick={() => { setStep(s); clearErr(); }}>{T.s3.edit}<span className="sr-only"> {k.toLowerCase()}</span></button>
                  </div>
                ))}
              </dl>
              <div className="check terms-box">
                <input {...a('terms')} type="checkbox" checked={f.terms} onChange={set('terms')} />
                <label htmlFor="terms">{T.s3.terms[0]}<strong>{T.s3.terms[1]}</strong>{T.s3.terms[2]}</label>
              </div>
              <p className="small">{T.s3.payNote}</p>
            </>
          )}

          </div>
          <div aria-live="polite" style={{ marginTop: error ? 20 : 0 }}>{error && <p id="form-error" role="alert" className="err">{error}</p>}</div>

          <div className="form-actions" style={{ marginTop: 24 }}>
            {step > 1 ? <button type="button" className="btn btn-ghost" onClick={() => { setStep(step - 1); clearErr(); }}>{T.back}</button> : <span />}
            <button type="submit" className="btn btn-primary hide-sm" disabled={loading}>{cta}</button>
          </div>
        </form>

        <aside className="card" aria-label={T.summary.aria} style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: 24, position: 'sticky', top: 20 }}>
          <h2 style={{ fontSize: '1.2rem' }}>{T.summary.title}</h2>
          <div className="summary-route">
            <span>{f.from || T.summary.origin}</span>
            <svg width="32" height="20" viewBox="0 0 40 24" fill="none" stroke="var(--sign)" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 12h34M28 5l8 7-8 7" /></svg>
            <span style={{ textAlign: 'right' }}>{f.to || T.summary.dest}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <div className="line-item"><span>{f.round ? T.s1.round : T.s1.oneWay} × {pax}</span><strong>${base * pax}</strong></div>
            {f.later && <div className="line-item"><span>{T.summary.later}</span><strong>${PRICES.later * pax}</strong></div>}
            {f.flex && <div className="line-item"><span>{T.summary.flex}</span><strong>${PRICES.flex * pax}</strong></div>}
          </div>
          <div className="total"><b>{T.summary.total}</b><b>${total}</b></div>
          <ul className="ticks">
            {T.ticks.map((t) => (
              <li key={t}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>{t}</li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Barra fija en móvil: total y acción principal siempre a la vista */}
      <div className="mbar">
        <div>
          <div style={{ fontSize: 13, color: 'var(--soft)' }}>{T.mbar(pax)}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 750 }}>${total}</div>
        </div>
        <button type="submit" form="order-form" className="btn btn-primary" disabled={loading} style={{ flex: '1 1 auto', maxWidth: 240 }}>{cta}</button>
      </div>
    </>
  );
}

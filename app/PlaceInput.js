'use client';
import { useEffect, useId, useRef, useState } from 'react';

// Campo de ciudad o aeropuerto con sugerencias mientras se escribe (Duffel, vía /api/places).
// Antes usábamos <datalist>, pero el navegador no abre la lista cuando las opciones llegan tarde
// y además oculta las que no contienen el texto exacto ("Londres" → "London (LHR)"), así que
// a la primera no salía nada. Esta lista propia aparece en cuanto llegan los resultados.
// Sin JS sigue siendo un <input> normal dentro del formulario.

const cache = new Map(); // búsquedas ya hechas en esta visita: la lista sale al instante
const hasCode = (v) => /\([A-Z]{3}\)\s*$/.test(v);

export default function PlaceInput({ value, defaultValue = '', onValue, allLabel, className, ...input }) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(defaultValue);
  const text = controlled ? value : own;
  const [opts, setOpts] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef(false); // solo buscamos cuando escribe el usuario, no al restaurar el pedido
  const listId = useId();
  const listRef = useRef(null);

  const change = (v) => { if (!controlled) setOwn(v); onValue?.(v); };

  useEffect(() => {
    if (!typed.current) return;
    const q = text.trim();
    if (q.length < 2 || hasCode(q)) { setOpts([]); setOpen(false); return; }
    const key = q.toLowerCase();
    if (cache.has(key)) { setOpts(cache.get(key)); setActive(-1); setOpen(true); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/places?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => { const list = d.places || []; cache.set(key, list); setOpts(list); setActive(-1); setOpen(true); })
        .catch(() => {});
    }, 120);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [text]);

  const pick = (p) => { typed.current = false; change(p.label); setOpen(false); setOpts([]); };
  const show = open && opts.length > 0;

  // En el móvil el teclado puede tapar la lista: la traemos a la vista al abrirla.
  useEffect(() => { if (show) listRef.current?.scrollIntoView({ block: 'nearest' }); }, [show]);

  function onKeyDown(e) {
    if (!show) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % opts.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i <= 0 ? opts.length - 1 : i - 1)); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(opts[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
  }

  return (
    <div className="place">
      <input
        {...input}
        className={className}
        value={text}
        onChange={(e) => { typed.current = true; change(e.target.value); }}
        onKeyDown={onKeyDown}
        onFocus={() => opts.length && !hasCode(text) && setOpen(true)}
        onBlur={() => setOpen(false)}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <ul ref={listRef} id={listId} role="listbox" className="place-list" hidden={!show}>
        {opts.map((p, i) => (
          <li
            key={p.type + p.code}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            className="place-opt"
            onMouseDown={(e) => e.preventDefault()} /* que el campo no pierda el foco antes del clic */
            onClick={() => pick(p)}
            onMouseEnter={() => setActive(i)}
          >
            <span className="place-code">{p.code}</span>
            <span className="place-txt">
              <b>{p.type === 'airport' ? p.city || p.name : p.name}</b>
              <small>{p.type === 'airport' ? p.name : allLabel}{p.country ? ` · ${p.country}` : ''}</small>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

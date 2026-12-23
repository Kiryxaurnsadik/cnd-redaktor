// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useRef, useState } from 'react';
import { Diamond } from 'lucide-react';
import { kfAt } from '../../lib/video/model.js';

export function Num({ value, onChange, step = 1, min, max, suffix, digits = 0, title }) {
  const [txt, setTxt] = useState('');
  const [edit, setEdit] = useState(false);
  const drag = useRef(null);
  const shown = Number.isFinite(value) ? Number(value).toFixed(digits).replace(/\.0+$/, '') : '';
  const clamp = (v) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));
  const down = (e) => {
    if (edit || e.button !== 0) return;
    drag.current = { x: e.clientX, v: Number(value) || 0, moved: false };
    const move = (ev) => {
      const d = ev.clientX - drag.current.x;
      if (Math.abs(d) > 3) drag.current.moved = true;
      if (drag.current.moved) onChange(clamp(+(drag.current.v + Math.round(d / 2) * step).toFixed(4)));
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (!drag.current.moved) { setTxt(shown); setEdit(true); }
      drag.current = null;
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const commit = () => { setEdit(false); const v = parseFloat(String(txt).replace(',', '.')); if (Number.isFinite(v)) onChange(clamp(v)); };
  return edit ? (
    <input className="ve-num" autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEdit(false); e.stopPropagation(); }} />
  ) : (
    <span className="ve-num ve-scrub" onPointerDown={down} title={title || 'Потяните влево-вправо или нажмите, чтобы ввести'}>{shown}{suffix || ''}</span>
  );
}

export function KfBtn({ clip, prop, u, onToggle }) {
  const has = (clip.kf?.[prop] || []).length > 0;
  const on = has && kfAt(clip, prop, u) >= 0;
  return (
    <button className={`icon ghost ve-kf${on ? ' on' : has ? ' has' : ''}`} title={on ? 'Убрать ключевой кадр' : 'Поставить ключевой кадр в этом месте'}
      onClick={() => onToggle(prop, on)}>
      <Diamond size={13} />
    </button>
  );
}

export function Field({ label, children, kf }) {
  return (
    <div className="ve-field">
      <span className="ve-flabel">{label}</span>
      <div className="ve-fctl">{children}</div>
      {kf || null}
    </div>
  );
}

export function Range({ value, min, max, step, onChange, fmt }) {
  return (
    <div className="ve-range">
      <input type="range" min={min} max={max} step={step} value={value ?? 0} onChange={(e) => onChange(parseFloat(e.target.value))} />
      <span className="ve-rval">{fmt ? fmt(value ?? 0) : value}</span>
    </div>
  );
}

export function Color({ value, onChange }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#ffffff';
  return (
    <div className="ve-color">
      <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} />
      <input className="ve-hex" value={value || ''} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
    </div>
  );
}

export function Toggle({ on, onChange, children }) {
  return (
    <label className="row ve-toggle">
      <input type="checkbox" checked={!!on} onChange={(e) => onChange(e.target.checked)} /> {children}
    </label>
  );
}

export function Select({ value, onChange, options }) {
  return (
    <select value={value ?? ''} onChange={(e) => { onChange(e.target.value); e.target.blur(); }} onKeyDown={(e) => e.stopPropagation()}>
      {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{typeof v === 'string' ? v : v.label}</option>)}
    </select>
  );
}

export function useOutside(ref, onClose) {
  useEffect(() => {
    const on = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('pointerdown', on, true);
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', on, true); window.removeEventListener('keydown', key, true); };
  }, [ref, onClose]);
}

export function useEngineTime(engine, live = false) {
  const [state, set] = useState({ t: engine?.time || 0, playing: engine?.playing || false });
  useEffect(() => {
    if (!engine) return undefined;
    let last = 0, was = engine.playing;
    set({ t: engine.time, playing: engine.playing });
    const off = engine.subscribe((t, playing) => {
      const now = performance.now();
      if (!playing || live || now - last > 250 || playing !== was) { last = now; was = playing; set({ t, playing }); }
    });
    return () => { off(); };
  }, [engine, live]);
  return state;
}

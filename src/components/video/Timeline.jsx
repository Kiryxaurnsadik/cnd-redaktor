// Если крадёте, то крадите ради реально хороших людей
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight, AudioLines, Combine, Copy, Eye, EyeOff, Image, Lock, Magnet, Mic, MoreVertical, Plus, Scissors, Shapes,
  Snowflake, Trash2, Type, Unlock, Video, Volume2, VolumeX, ZoomIn, ZoomOut, Maximize2, SlidersHorizontal, X, Film,
} from 'lucide-react';
import {
  canMerge, clipEnd, clipVolume, findClip, fmtShort, fmtTime, mergeClips, newTimeline, snapPoints, sortTrack, srcTime, tlDuration, trackFits, trimClip,
} from '../../lib/video/model.js';
import { addTrack, deleteTrack, moveTrack, pruneEmptyTracks, resolveOverlap } from '../../lib/video/ops.js';
import { TRANSITIONS } from '../../lib/video/presets.js';
import { useOutside } from './ui.jsx';
import Recorder from './Recorder.jsx';

const HEAD = 172;
const RULER = 28;
const ROW = { v: 62, a: 50 };
const STEPS = [1 / 30, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
const ICON = { video: Video, image: Image, text: Type, shape: Shapes, audio: AudioLines, adjust: SlidersHorizontal };

function Ruler({ pps, left, width, dur, fps }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.max(1, Math.round(width * dpr)); c.height = RULER * dpr;
    c.style.width = `${width}px`; c.style.left = `${left}px`;
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, RULER);
    const step = STEPS.find((s) => s * pps >= 80) || 600;
    const minor = step / (step >= 1 ? 5 : 4);
    const css = getComputedStyle(c);
    g.strokeStyle = css.getPropertyValue('--ve-tick') || '#5a6478';
    g.fillStyle = css.getPropertyValue('--ve-tick-text') || '#aab4c4';
    g.font = '11px Inter, sans-serif';
    g.textBaseline = 'top';
    const t0 = Math.floor(left / pps / minor) * minor, t1 = (left + width) / pps;
    g.beginPath();
    for (let t = t0; t <= t1 + minor; t += minor) {
      const x = Math.round(t * pps - left) + 0.5;
      const major = Math.abs(t / step - Math.round(t / step)) < 1e-6;
      g.moveTo(x, major ? 10 : 19); g.lineTo(x, RULER);
      if (major) g.fillText(step < 1 ? fmtTime(t, fps).slice(3) : fmtShort(t), x + 4, 3);
    }
    g.stroke();
    if (dur > 0) {
      const xe = dur * pps - left;
      g.fillStyle = 'rgba(11,124,252,0.9)'; g.fillRect(Math.round(xe) - 1, 0, 2, RULER);
    }
  }, [pps, left, width, dur, fps]);
  return <canvas ref={ref} className="ve-ruler-canvas" />;
}

function Wave({ c, m, a, pps, x0, x1, h, color }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !a?.peaks) return;
    const w = Math.max(1, Math.round(x1 - x0));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = `${w}px`; cv.style.height = `${h}px`; cv.style.left = `${x0}px`;
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = color;
    const pk = a.peaks, n = pk.length, ps = a.pps || 50;
    for (let x = 0; x < w; x++) {
      const u0 = (x0 + x) / pps, u1 = (x0 + x + 1) / pps;
      let i0 = Math.floor(srcTime(c, u0) * ps), i1 = Math.floor(srcTime(c, u1) * ps);
      if (i0 > i1) [i0, i1] = [i1, i0];
      let v = 0;
      for (let i = Math.max(0, i0); i <= Math.min(n - 1, i1); i++) if (pk[i] > v) v = pk[i];
      const amp = Math.min(1, (v / 255) * Math.min(2, clipVolume(c, u0)) * 1.15);
      const bh = Math.max(1, amp * h);
      g.fillRect(x, (h - bh) / 2, 1, bh);
    }
    if (c.fadeIn > 0 || c.fadeOut > 0) {
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.2; g.beginPath();
      const fx = (u) => u * pps - x0;
      if (c.fadeIn > 0) { g.moveTo(fx(0), h); g.lineTo(fx(c.fadeIn), 1); }
      if (c.fadeOut > 0) { g.moveTo(fx(c.dur - c.fadeOut), 1); g.lineTo(fx(c.dur), h); }
      g.stroke();
    }
  }, [c, a, pps, x0, x1, h, color, m]);
  return <canvas ref={ref} className="ve-wave" />;
}

function ClipView({ ed, c, tr, pps, view, selected, onDown, onMenu, kfs }) {
  const m = c.mediaId ? ed.media[c.mediaId] : null;
  const a = c.mediaId ? ed.assets[c.mediaId] : null;
  const x = c.start * pps, w = Math.max(2, c.dur * pps);
  const H = ROW[tr.kind] - 8;
  const vx0 = Math.max(0, view.left - x - 40), vx1 = Math.min(w, view.left + view.width - x + 40);
  const Icon = ICON[c.type] || Film;
  const tiles = [];
  if ((c.type === 'video' || c.type === 'image') && a?.thumbs?.length && vx1 > vx0) {
    const ar = m?.w && m?.h ? m.w / m.h : 16 / 9;
    const th = c.type === 'video' && m?.hasAudio !== false && a.peaks ? H * 0.62 : H;
    const tw = Math.max(24, th * ar);
    const first = Math.floor(vx0 / tw);
    for (let i = first; i * tw < vx1 && tiles.length < 120; i++) {
      let idx = 0;
      if (c.type === 'video') {
        const st = srcTime(c, (i * tw + tw / 2) / pps);
        const n = a.thumbs.length, td = a.tdur || m?.dur || 1;
        idx = Math.max(0, Math.min(n - 1, Math.floor((st / td) * n)));
      }
      tiles.push(<div key={i} className="ve-tile" style={{ left: i * tw, width: tw, height: th, backgroundImage: `url(${a.thumbs[idx]})` }} />);
    }
  }
  const showWave = (c.type === 'audio' || (c.type === 'video' && m?.hasAudio !== false)) && a?.peaks && vx1 > vx0;
  const waveH = c.type === 'audio' ? H - 16 : H * 0.38;
  const label = c.type === 'text' ? (c.text || '').split('\n')[0] : c.name || m?.name || '';
  return (
    <div className={`ve-clip ve-clip-${c.type}${selected ? ' sel' : ''}${c.mute ? ' muted' : ''}`} style={{ left: x, width: w, height: H }}
      data-clip={c.id} onPointerDown={(e) => onDown(e, c, tr, 'move')} onContextMenu={(e) => onMenu(e, c)} title={label}>
      {tiles.length > 0 && <div className="ve-tiles">{tiles}</div>}
      {showWave && <div className="ve-wavebox" style={{ height: waveH }}><Wave c={c} m={m} a={a} pps={pps} x0={vx0} x1={vx1} h={waveH} color={c.type === 'audio' ? 'rgba(160,255,200,0.9)' : 'rgba(190,220,255,0.85)'} /></div>}
      <div className="ve-clip-label">
        <Icon size={12} />
        <span>{label || 'Клип'}</span>
        {c.speed !== 1 && <b className="ve-tag">{+(c.speed || 1).toFixed(2)}×</b>}
        {c.curve && <b className="ve-tag">〰</b>}
        {c.reverse && <b className="ve-tag">↺</b>}
        {c.mute && <VolumeX size={11} />}
        {(c.fx || []).length > 0 && <b className="ve-tag">fx</b>}
      </div>
      {c.trans && <div className="ve-trans" style={{ width: Math.max(10, c.trans.dur * pps), left: -Math.max(10, c.trans.dur * pps) / 2 }} title={`Переход: ${TRANSITIONS[c.trans.type] || c.trans.type}`}><ArrowLeftRight size={11} /></div>}
      {selected && kfs.map((k) => <span key={k} className="ve-kfdot" style={{ left: k * pps }} />)}
      <div className="ve-handle l" onPointerDown={(e) => onDown(e, c, tr, 'l')} />
      <div className="ve-handle r" onPointerDown={(e) => onDown(e, c, tr, 'r')} />
    </div>
  );
}

function Menu({ at, items, onClose }) {
  const ref = useRef(null);
  useOutside(ref, onClose);
  const style = { left: Math.min(at.x, window.innerWidth - 240), top: Math.min(at.y, window.innerHeight - items.length * 32 - 20) };
  return (
    <div className="ve-menu" ref={ref} style={style}>
      {items.map((it, i) => (it === '-' ? <div key={i} className="ve-menu-sep" /> : (
        <button key={i} className="ghost" disabled={it.disabled} onClick={() => { onClose(); it.on(); }}>
          {it.icon || null}<span className="grow">{it.label}</span>{it.key && <kbd>{it.key}</kbd>}
        </button>
      )))}
    </div>
  );
}

function TrackHead({ ed, tr, idx }) {
  const [name, setName] = useState(null);
  const [menu, setMenu] = useState(null);
  const upd = (fn) => ed.commit((p, tl) => { const t = tl.tracks.find((x) => x.id === tr.id); if (t) fn(t); });
  return (
    <div className={`ve-head ${tr.kind}`} style={{ height: ROW[tr.kind] }}>
      <div className="ve-head-name">
        {tr.kind === 'v' ? <Video size={13} /> : <AudioLines size={13} />}
        {name != null ? (
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); }}
            onBlur={() => { upd((t) => { t.name = name || t.name; }); setName(null); }} />
        ) : <span onDoubleClick={() => setName(tr.name)} title="Дважды нажмите, чтобы переименовать">{tr.name}</span>}
      </div>
      <div className="ve-head-btns">
        <button className={`icon ghost${tr.locked ? ' on' : ''}`} title={tr.locked ? 'Разблокировать' : 'Заблокировать дорожку'} onClick={() => upd((t) => { t.locked = !t.locked; })}>{tr.locked ? <Lock size={14} /> : <Unlock size={14} />}</button>
        {tr.kind === 'v' && <button className={`icon ghost${tr.hidden ? ' on' : ''}`} title={tr.hidden ? 'Показать' : 'Скрыть картинку дорожки'} onClick={() => upd((t) => { t.hidden = !t.hidden; })}>{tr.hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>}
        <button className={`icon ghost${tr.muted ? ' on' : ''}`} title={tr.muted ? 'Включить звук' : 'Выключить звук дорожки'} onClick={() => upd((t) => { t.muted = !t.muted; })}>{tr.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}</button>
        <button className="icon ghost" title="Ещё" onClick={(e) => setMenu({ x: e.clientX, y: e.clientY })}><MoreVertical size={14} /></button>
      </div>
      {menu && (
        <Menu at={menu} onClose={() => setMenu(null)} items={[
          { label: 'Переименовать', on: () => setName(tr.name) },
          { label: 'Поднять выше', disabled: idx === 0, on: () => ed.commit((p) => moveTrack(p, tr.id, -1)) },
          { label: 'Опустить ниже', on: () => ed.commit((p) => moveTrack(p, tr.id, 1)) },
          '-',
          { label: tr.clips.length ? 'Удалить дорожку вместе с клипами' : 'Удалить дорожку', icon: <Trash2 size={14} />, on: () => ed.commit((p) => deleteTrack(p, tr.id)) },
        ]} />
      )}
    </div>
  );
}

export default function Timeline({ ed, height }) {
  const { P, tl, engine } = ed;
  const scrollRef = useRef(null);
  const lineRef = useRef(null);
  const headRef = useRef(null);
  const cornerRef = useRef(null);
  const [view, setView] = useState({ left: 0, width: 800 });
  const [pps, setPps] = useState(40);
  const ppsRef = useRef(40);
  ppsRef.current = pps;
  const fpsRef = useRef(30);
  fpsRef.current = P.fps;
  const [snapAt, setSnapAt] = useState(null);
  const [menu, setMenu] = useState(null);
  const [dropAt, setDropAt] = useState(null);
  const [recOpen, setRecOpen] = useState(null);
  const [tabName, setTabName] = useState(null);
  const fitted = useRef(false);
  const dur = tlDuration(tl);
  const contentW = Math.max(view.width - HEAD, (Math.max(dur, 10) + 20) * pps);

  const fit = useCallback(() => {
    const el = scrollRef.current; if (!el) return;
    const d = Math.max(5, tlDuration(tl));
    setPps(Math.max(2, Math.min(400, (el.clientWidth - HEAD - 60) / d)));
    el.scrollLeft = 0;
  }, [tl]);
  useEffect(() => { if (!fitted.current && scrollRef.current) { fitted.current = true; if (dur > 0) fit(); } }, [fit, dur]);

  useEffect(() => {
    const el = scrollRef.current; if (!el) return undefined;
    const upd = () => setView({ left: el.scrollLeft, width: el.clientWidth });
    upd();
    const ro = new ResizeObserver(upd); ro.observe(el);
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); };
    el.addEventListener('scroll', on);
    return () => { ro.disconnect(); el.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    if (!engine) return undefined;
    const place = (t, playing) => {
      const x = t * ppsRef.current;
      if (lineRef.current) lineRef.current.style.transform = `translateX(${x}px)`;
      if (headRef.current) headRef.current.style.transform = `translateX(${x}px)`;
      if (cornerRef.current) cornerRef.current.textContent = fmtTime(t, fpsRef.current);
      const el = scrollRef.current;
      if (playing && el) {
        const vx = x + HEAD - el.scrollLeft;
        if (vx > el.clientWidth - 30 || vx < HEAD) el.scrollLeft = Math.max(0, x - 60);
      }
    };
    place(engine.time, false);
    return engine.subscribe(place);
  }, [engine, pps]);

  const timeAt = (clientX) => {
    const el = scrollRef.current;
    const r = el.getBoundingClientRect();
    return Math.max(0, (clientX - r.left + el.scrollLeft - HEAD) / ppsRef.current);
  };

  const scrub = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const was = engine.playing;
    if (was) engine.pause();
    const go = (ev) => engine.seek(timeAt(ev.clientX));
    go(e);
    const up = () => { window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', go); window.addEventListener('pointerup', up);
  };

  const zoomAt = (factor, clientX) => {
    const el = scrollRef.current;
    const r = el.getBoundingClientRect();
    const px = clientX != null ? clientX - r.left - HEAD : (el.clientWidth - HEAD) / 2;
    const t = (el.scrollLeft + px) / ppsRef.current;
    const np = Math.max(2, Math.min(600, ppsRef.current * factor));
    setPps(np);
    requestAnimationFrame(() => { el.scrollLeft = Math.max(0, t * np - px); });
  };

  const onWheel = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX); return; }
    const el = scrollRef.current;
    if (!e.shiftKey && el.scrollHeight <= el.clientHeight + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; }
  };
  useEffect(() => {
    const el = scrollRef.current; if (!el) return undefined;
    const block = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) e.preventDefault(); };
    el.addEventListener('wheel', block, { passive: false });
    return () => el.removeEventListener('wheel', block);
  }, []);

  const onClipDown = (e, c, tr, mode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (tr.locked) { ed.setSel([c.id]); return; }
    const multi = e.shiftKey || e.ctrlKey || e.metaKey;
    let ids = ed.sel;
    if (multi) { ids = ids.includes(c.id) ? ids.filter((x) => x !== c.id) : [...ids, c.id]; ed.setSel(ids); if (mode === 'move') return; }
    else if (!ids.includes(c.id) || mode !== 'move') { ids = [c.id]; ed.setSel(ids); }
    const merge = `drag-${Date.now()}`;
    const x0 = e.clientX;
    const orig = new Map(ids.map((id) => [id, structuredClone(findClip(tl, id)?.c)]).filter(([, v]) => v));
    const m = ed.media[c.mediaId];
    let moved = false;
    let curTrack = tr.id;
    const tol = 9 / ppsRef.current;
    const pts = snapPoints(tl, engine.time, null).filter((p) => !ids.some((id) => { const o = orig.get(id); return o && (Math.abs(p - o.start) < 1e-6 || Math.abs(p - clipEnd(o)) < 1e-6); }));
    const snap1 = (v) => {
      if (!ed.snap) return [v, null];
      let best = v, bd = tol, at = null;
      for (const p of pts) { const d = Math.abs(p - v); if (d < bd) { bd = d; best = p; at = p; } }
      return [best, at];
    };
    const move = (ev) => {
      const dx = ev.clientX - x0;
      if (!moved && Math.abs(dx) < 4 && Math.abs(ev.clientY - e.clientY) < 4) return;
      moved = true;
      const dt = dx / ppsRef.current;
      const o = orig.get(c.id);
      if (mode === 'move') {
        let d = dt;
        let line = null;
        if (ed.snap) {
          const [s1, a1] = snap1(o.start + dt);
          const [s2, a2] = snap1(clipEnd(o) + dt);
          if (a1 != null && (a2 == null || Math.abs(s1 - (o.start + dt)) <= Math.abs(s2 - (clipEnd(o) + dt)))) { d = s1 - o.start; line = a1; }
          else if (a2 != null) { d = s2 - clipEnd(o); line = a2; }
        }
        const minStart = Math.min(...[...orig.values()].map((x) => x.start));
        d = Math.max(d, -minStart);
        let target = curTrack;
        if (ids.length === 1) {
          const lane = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.ve-lane');
          const tid = lane?.dataset?.track;
          const ttr = tl.tracks.find((t) => t.id === tid);
          if (ttr && !ttr.locked && trackFits(ttr, c)) target = tid;
        }
        setSnapAt(line);
        ed.commit((p, l) => {
          for (const [id, ov] of orig) {
            const f = findClip(l, id); if (!f) continue;
            f.c.start = Math.max(0, ov.start + d);
            if (id === c.id && target !== f.tr.id) {
              const nt = l.tracks.find((t) => t.id === target);
              if (nt) { f.tr.clips = f.tr.clips.filter((x) => x.id !== id); nt.clips.push(f.c); sortTrack(nt); }
            } else sortTrack(f.tr);
          }
        }, merge);
        curTrack = target;
      } else {
        const edgeT = mode === 'l' ? o.start + dt : clipEnd(o) + dt;
        const [sv, at] = snap1(edgeT);
        let d = sv - (mode === 'l' ? o.start : clipEnd(o));
        const f0 = findClip(tl, c.id);
        const others = (f0?.tr.clips || []).filter((x) => x.id !== c.id);
        if (mode === 'l') { const prev = Math.max(0, ...others.filter((x) => clipEnd(x) <= o.start + 1e-3).map(clipEnd)); d = Math.max(d, prev - o.start); }
        else { const next = Math.min(Infinity, ...others.filter((x) => x.start >= clipEnd(o) - 1e-3).map((x) => x.start)); d = Math.min(d, next - clipEnd(o)); }
        setSnapAt(at);
        ed.commit((p, l) => {
          const f = findClip(l, c.id); if (!f) return;
          const n = trimClip(structuredClone(o), mode, d, m);
          Object.assign(f.c, { start: n.start, dur: n.dur, in: n.in, kf: n.kf });
          if (f.c.fadeIn > f.c.dur) f.c.fadeIn = f.c.dur;
          if (f.c.fadeOut > f.c.dur) f.c.fadeOut = f.c.dur;
        }, merge);
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      setSnapAt(null);
      if (moved && mode === 'move') ed.commit((p) => { for (const id of orig.keys()) resolveOverlap(p, id); }, merge);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  const laneDown = (e) => {
    if (e.button !== 0 || e.target.closest('.ve-clip')) return;
    if (!e.shiftKey) ed.setSel([]);
    scrub(e);
  };

  const itemFrom = (e) => {
    const raw = e.dataTransfer.getData('application/x-cnd-ve');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  };
  const laneOver = (e) => {
    const types = e.dataTransfer?.types || [];
    if (!types.includes('application/x-cnd-ve') && !types.includes('Files')) return;
    e.preventDefault();
    setDropAt(timeAt(e.clientX));
  };
  const laneDrop = (e, tr) => {
    setDropAt(null);
    const t = timeAt(e.clientX);
    const clipEl = e.target.closest?.('.ve-clip');
    if (e.dataTransfer.files?.length) { e.preventDefault(); e.stopPropagation(); ed.actions.importFiles(e.dataTransfer.files, { t, track: tr.id }); return; }
    const item = itemFrom(e);
    if (!item) return;
    e.preventDefault(); e.stopPropagation();
    ed.actions.dropItem(item, t, tr.id, clipEl?.dataset?.clip);
  };

  const clipMenu = (e, c) => {
    e.preventDefault(); e.stopPropagation();
    if (!ed.sel.includes(c.id)) ed.setSel([c.id]);
    setMenu({ x: e.clientX, y: e.clientY, c });
  };

  const a = ed.actions;
  const menuItems = (c) => {
    const isAV = c.type === 'video' || c.type === 'audio';
    return [
      { label: 'Разрезать по курсору', icon: <Scissors size={14} />, key: 'S', on: () => a.split() },
      { label: 'Копировать', icon: <Copy size={14} />, key: 'Ctrl+C', on: () => a.copy() },
      { label: 'Вставить', key: 'Ctrl+V', on: () => a.paste() },
      { label: 'Дублировать', key: 'Ctrl+D', on: () => a.duplicate() },
      { label: 'Склеить со следующим', icon: <Combine size={14} />, disabled: !canMerge(tl, c.id), on: () => ed.commit((p, l) => { mergeClips(l, c.id); }) },
      '-',
      c.type === 'video' && { label: 'Стоп-кадр (2 сек.)', icon: <Snowflake size={14} />, on: () => a.freeze() },
      c.type === 'video' && { label: 'Отделить звук', icon: <AudioLines size={14} />, on: () => a.detach() },
      isAV && { label: c.mute ? 'Включить звук клипа' : 'Выключить звук клипа', icon: c.mute ? <Volume2 size={14} /> : <VolumeX size={14} />, on: () => ed.commit((p, l) => { const f = findClip(l, c.id); if (f) f.c.mute = !f.c.mute; }) },
      isAV && { label: c.reverse ? 'Обычное направление' : 'Задом наперёд', on: () => ed.commit((p, l) => { const f = findClip(l, c.id); if (f) f.c.reverse = !f.c.reverse; }) },
      { label: 'Свойства клипа', on: () => ed.setItab('main') },
      '-',
      { label: 'Удалить', icon: <Trash2 size={14} />, key: 'Del', on: () => a.remove() },
      { label: 'Удалить и сдвинуть остальное', key: 'Shift+Del', on: () => a.remove(true) },
    ].filter(Boolean);
  };

  const kfTimes = (c) => {
    const s = new Set();
    for (const list of Object.values(c.kf || {})) for (const k of list) s.add(Math.round(k.t * 1000) / 1000);
    return [...s];
  };

  const tabs = P.timelines;
  const tlIdx = Math.min(P.tl || 0, tabs.length - 1);

  return (
    <div className="ve-tl" style={{ height }}>
      <div className="ve-tl-bar">
        <button className="icon ghost" title="Разрезать по курсору (S)" onClick={() => a.split()}><Scissors size={17} /></button>
        <button className="icon ghost" title="Удалить (Delete)" onClick={() => a.remove()} disabled={!ed.sel.length}><Trash2 size={17} /></button>
        <button className="ghost ve-small" title="Удалить и сдвинуть остальные клипы (Shift+Delete)" onClick={() => a.remove(true)} disabled={!ed.sel.length}>Удалить со сдвигом</button>
        <span className="ve-sep" />
        <button className={`icon ghost${ed.snap ? ' on' : ''}`} title={`Прилипание ${ed.snap ? 'включено' : 'выключено'} (N)`} onClick={() => ed.setSnap(!ed.snap)}><Magnet size={17} /></button>
        <button className="icon ghost" title="Добавить текст (T)" onClick={() => a.addText('title')}><Type size={17} /></button>
        <button className="icon ghost" title="Записать озвучку с микрофона" onClick={() => setRecOpen('mic')}><Mic size={17} /></button>
        <button className="icon ghost" title="Стоп-кадр из видео" onClick={() => a.freeze()}><Snowflake size={17} /></button>
        <button className="icon ghost" title="Отделить звук от видео" onClick={() => a.detach()}><AudioLines size={17} /></button>
        <span className="ve-sep" />
        <button className="ghost ve-small" onClick={() => ed.commit((p) => { addTrack(p, 'v'); })}><Plus size={14} /> Видеодорожка</button>
        <button className="ghost ve-small" onClick={() => ed.commit((p) => { addTrack(p, 'a'); })}><Plus size={14} /> Аудиодорожка</button>
        <button className="ghost ve-small" title="Убрать пустые дорожки" onClick={() => ed.commit((p) => pruneEmptyTracks(p))}>Убрать пустые</button>
        <div className="grow" />
        <button className="icon ghost" title="Отдалить (Ctrl + колесо)" onClick={() => zoomAt(1 / 1.4)}><ZoomOut size={17} /></button>
        <input className="ve-zoom" type="range" min={0} max={100} value={Math.round((Math.log(pps / 2) / Math.log(300)) * 100)}
          onChange={(e) => { const np = 2 * 300 ** (e.target.value / 100); setPps(np); }} title="Масштаб таймлайна" />
        <button className="icon ghost" title="Приблизить (Ctrl + колесо)" onClick={() => zoomAt(1.4)}><ZoomIn size={17} /></button>
        <button className="icon ghost" title="Весь проект на экране" onClick={fit}><Maximize2 size={17} /></button>
      </div>
      <div className="ve-tl-tabs">
        {tabs.map((t, i) => (
          <div key={t.id} className={`ve-tab${i === tlIdx ? ' on' : ''}`} onClick={() => { if (i !== tlIdx) { ed.setSel([]); ed.commit((p) => { p.tl = i; }); } }}
            onDoubleClick={() => setTabName({ i, v: t.name })}>
            {tabName?.i === i ? (
              <input autoFocus value={tabName.v} onChange={(e) => setTabName({ i, v: e.target.value })} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); }}
                onBlur={() => { ed.commit((p) => { p.timelines[i].name = tabName.v || p.timelines[i].name; }); setTabName(null); }} />
            ) : <span>{t.name}</span>}
            {tabs.length > 1 && i === tlIdx && (
              <button className="icon ghost" title="Удалить таймлайн" onClick={(e) => { e.stopPropagation(); if (window.confirm(`Удалить таймлайн «${t.name}»?`)) ed.commit((p) => { p.timelines.splice(i, 1); p.tl = Math.max(0, i - 1); }); }}><X size={12} /></button>
            )}
          </div>
        ))}
        <button className="ghost ve-small" title="Новый таймлайн" onClick={() => ed.commit((p) => { p.timelines.push(newTimeline(`Таймлайн ${p.timelines.length + 1}`)); p.tl = p.timelines.length - 1; })}><Plus size={14} /></button>
        <button className="ghost ve-small" title="Копия текущего таймлайна" onClick={() => ed.commit((p) => { const c = structuredClone(p.timelines[tlIdx]); c.id = `${c.id}-c${Date.now()}`; c.name = `${c.name} (копия)`; p.timelines.push(c); p.tl = p.timelines.length - 1; })}><Copy size={13} /> Копия</button>
        <div className="grow" />
        <span className="muted small">Длительность: {fmtTime(dur, P.fps)}</span>
      </div>
      <div className="ve-tl-scroll" ref={scrollRef} onWheel={onWheel} onDragLeave={() => setDropAt(null)}>
        <div className="ve-tl-inner" style={{ width: HEAD + contentW }}>
          <div className="ve-rulerrow">
            <div className="ve-corner" ref={cornerRef}>{fmtTime(engine?.time || 0, P.fps)}</div>
            <div className="ve-ruler" style={{ width: contentW }} onPointerDown={scrub}>
              <Ruler pps={pps} left={Math.max(0, view.left)} width={Math.max(10, view.width - HEAD)} dur={dur} fps={P.fps} />
              <div className="ve-ph-head" ref={headRef} />
            </div>
          </div>
          {tl.tracks.map((tr, i) => (
            <div key={tr.id} className={`ve-row ${tr.kind}${tr.locked ? ' locked' : ''}${tr.hidden ? ' hidden' : ''}`} style={{ height: ROW[tr.kind] }}>
              <TrackHead ed={ed} tr={tr} idx={i} />
              <div className="ve-lane" data-track={tr.id} style={{ width: contentW }} onPointerDown={laneDown} onDragOver={laneOver} onDrop={(e) => laneDrop(e, tr)}>
                {tr.clips.map((c) => (
                  <ClipView key={c.id} ed={ed} c={c} tr={tr} pps={pps} view={{ left: view.left, width: view.width }} selected={ed.sel.includes(c.id)}
                    onDown={onClipDown} onMenu={clipMenu} kfs={ed.sel.includes(c.id) ? kfTimes(c) : []} />
                ))}
              </div>
            </div>
          ))}
          <div className="ve-tl-tail" />
          <div className="ve-ph-line" ref={lineRef} style={{ left: HEAD }} />
          {snapAt != null && <div className="ve-snapline" style={{ left: HEAD + snapAt * pps }} />}
          {dropAt != null && <div className="ve-dropline" style={{ left: HEAD + dropAt * pps }} />}
        </div>
      </div>
      {menu && <Menu at={menu} items={menuItems(menu.c)} onClose={() => setMenu(null)} />}
      {recOpen && <Recorder ed={ed} mode={recOpen} onClose={() => setRecOpen(null)} />}
    </div>
  );
}


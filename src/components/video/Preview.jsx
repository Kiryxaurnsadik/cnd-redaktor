// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Camera, ChevronFirst, ChevronLast, Grid3x3, Maximize, Pause, Play, Repeat, StepBack, StepForward, Upload } from 'lucide-react';
import { clipEnd, findClip, fmtTime, propValue, tlDuration } from '../../lib/video/model.js';
import { clipBox, hitTest } from '../../lib/video/render.js';
import { QUALITY } from '../../lib/video/engine.js';
import { setProp } from '../../lib/video/ops.js';
import { useEngineTime } from './ui.jsx';

function Meter({ engine }) {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const lv = [0, 0];
    const draw = () => {
      const c = ref.current;
      if (c && engine) {
        const m = engine.meter();
        const g = c.getContext('2d');
        g.clearRect(0, 0, c.width, c.height);
        m.forEach((v, i) => {
          lv[i] = Math.max(v, lv[i] * 0.9);
          const w = Math.min(1, lv[i]) * c.width;
          const grad = g.createLinearGradient(0, 0, c.width, 0);
          grad.addColorStop(0, '#2ecc71'); grad.addColorStop(0.75, '#f1c40f'); grad.addColorStop(1, '#e74c3c');
          g.fillStyle = grad; g.fillRect(0, i * 6, w, 4);
        });
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [engine]);
  return <canvas ref={ref} width={70} height={10} className="ve-meter" title="Уровень звука" />;
}

export default function Preview({ ed, canvasRef }) {
  const { P, tl, engine } = ed;
  const areaRef = useRef(null);
  const stageRef = useRef(null);
  const tcRef = useRef(null);
  const [box, setBox] = useState({ w: 640, h: 360 });
  const [grid, setGrid] = useState(false);
  const [guides, setGuides] = useState({ v: false, h: false });
  const { t, playing } = useEngineTime(engine);
  const dur = tlDuration(tl);

  useLayoutEffect(() => {
    const el = areaRef.current; if (!el) return undefined;
    const fit = () => {
      const W = el.clientWidth - 24, H = el.clientHeight - 24;
      const k = Math.min(W / P.w, H / P.h);
      const w = Math.max(40, Math.floor(P.w * k)), h = Math.max(40, Math.floor(P.h * k));
      setBox({ w, h });
      engine?.setView(w);
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [P.w, P.h, engine]);

  useEffect(() => {
    if (!engine) return undefined;
    const on = (tt) => { if (tcRef.current) tcRef.current.textContent = fmtTime(tt, P.fps); };
    on(engine.time);
    return engine.subscribe(on);
  }, [engine, P.fps]);

  const k = box.w / P.w;
  const c = ed.sel1;
  const visual = c && c.type !== 'audio' && c.type !== 'adjust';
  const trOf = c ? findClip(tl, c.id)?.tr : null;
  const show = !playing && visual && t >= c.start && t < clipEnd(c) && trOf && !trOf.hidden;
  const geom = (cl, tt) => {
    const u = tt - cl.start;
    const b = clipBox(P, cl, u);
    const s = Math.abs(b.s);
    let lx = (b.x + b.w / 2) * b.s, ly = (b.y + b.h / 2) * b.s;
    if (b.flipX) lx = -lx;
    if (b.flipY) ly = -ly;
    const rad = (b.r * Math.PI) / 180;
    return { cx: b.cx + lx * Math.cos(rad) - ly * Math.sin(rad), cy: b.cy + lx * Math.sin(rad) + ly * Math.cos(rad), w: b.w * s, h: b.h * s, r: b.r, s: b.s, u };
  };
  const ov = show ? geom(c, t) : null;

  const drag = (e, mode, cl = c) => {
    if (e.button !== 0 || !cl) return;
    e.preventDefault(); e.stopPropagation();
    const g = geom(cl, engine.time);
    const id = cl.id, u = g.u;
    const x0 = propValue(cl, 'x', u), y0 = propValue(cl, 'y', u), s0 = propValue(cl, 'scale', u), r0 = propValue(cl, 'rot', u);
    const rect = stageRef.current.getBoundingClientRect();
    const toP = (ev) => ({ x: (ev.clientX - rect.left) / k, y: (ev.clientY - rect.top) / k });
    const p0 = toP(e);
    const d0 = Math.hypot(p0.x - g.cx, p0.y - g.cy) || 1;
    const a0 = Math.atan2(p0.y - g.cy, p0.x - g.cx);
    const merge = `ov-${Date.now()}`;
    const halfW = g.w / 2, halfH = g.h / 2;
    const offX = g.cx - x0, offY = g.cy - y0;
    const move = (ev) => {
      const p = toP(ev);
      ed.commit((pp, l) => {
        const f = findClip(l, id); if (!f) return;
        if (mode === 'move') {
          let nx = x0 + (p.x - p0.x), ny = y0 + (p.y - p0.y);
          const tol = 10 / k;
          let gv = false, gh = false;
          const ccx = nx + offX, ccy = ny + offY;
          if (Math.abs(ccx - P.w / 2) < tol) { nx += P.w / 2 - ccx; gv = true; }
          else if (Math.abs(ccx - halfW) < tol) nx += halfW - ccx;
          else if (Math.abs(ccx + halfW - P.w) < tol) nx += P.w - halfW - ccx;
          if (Math.abs(ccy - P.h / 2) < tol) { ny += P.h / 2 - ccy; gh = true; }
          else if (Math.abs(ccy - halfH) < tol) ny += halfH - ccy;
          else if (Math.abs(ccy + halfH - P.h) < tol) ny += P.h - halfH - ccy;
          setGuides({ v: gv, h: gh });
          setProp(f.c, 'x', Math.round(nx * 10) / 10, u);
          setProp(f.c, 'y', Math.round(ny * 10) / 10, u);
        } else if (mode === 'scale') {
          const d = Math.hypot(p.x - g.cx, p.y - g.cy);
          let ns = Math.max(0.02, Math.min(20, s0 * (d / d0)));
          if (Math.abs(ns - 1) < 0.03) ns = 1;
          setProp(f.c, 'scale', Math.round(ns * 1000) / 1000, u);
        } else if (mode === 'rot') {
          const a = Math.atan2(p.y - g.cy, p.x - g.cx);
          let nr = r0 + ((a - a0) * 180) / Math.PI;
          if (ev.shiftKey) nr = Math.round(nr / 15) * 15;
          else { const near = Math.round(nr / 90) * 90; if (Math.abs(nr - near) < 3) nr = near; }
          setProp(f.c, 'rot', Math.round(nr * 10) / 10, u);
        }
      }, merge);
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); setGuides({ v: false, h: false }); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  const stageDown = (e) => {
    if (e.button !== 0 || e.target.closest('.ve-sel')) return;
    const rect = stageRef.current.getBoundingClientRect();
    const hit = hitTest(P, tl, engine.time, (e.clientX - rect.left) / k, (e.clientY - rect.top) / k);
    if (hit) {
      ed.setSel([hit.id]);
      if (!engine.playing) drag(e, 'move', hit);
    } else ed.setSel([]);
  };

  const fps = P.fps || 30;
  const empty = !tl.tracks.some((tr) => tr.clips.length);

  return (
    <div className="ve-preview">
      <div className="ve-stage-area" ref={areaRef}>
        <div className="ve-stage" ref={stageRef} style={{ width: box.w, height: box.h }} onPointerDown={stageDown}
          onDoubleClick={() => { if (c?.type === 'text') { ed.setItab('text'); setTimeout(() => window.dispatchEvent(new Event('ve-edit-text')), 30); } }}>
          <canvas ref={canvasRef} className="ve-canvas" style={{ width: box.w, height: box.h }} />
          {grid && <div className="ve-grid" />}
          {guides.v && <div className="ve-guide v" />}
          {guides.h && <div className="ve-guide h" />}
          {ov && (
            <div className="ve-sel" style={{ left: ov.cx * k, top: ov.cy * k, width: ov.w * k, height: ov.h * k, transform: `translate(-50%, -50%) rotate(${ov.r}deg)` }}
              onPointerDown={(e) => drag(e, 'move')}>
              <span className="ve-sel-label" style={{ transform: `rotate(${-ov.r}deg)` }}>{Math.round(Math.abs(ov.s) * 100)}% · {Math.round(ov.r)}°</span>
              {['nw', 'ne', 'sw', 'se'].map((h) => <i key={h} className={`ve-hdl ${h}`} onPointerDown={(e) => drag(e, 'scale')} />)}
              <i className="ve-rot" onPointerDown={(e) => drag(e, 'rot')} title="Повернуть (Shift — шаг 15°)" />
            </div>
          )}
          {empty && (
            <div className="ve-empty">
              <Upload size={30} />
              <b>Перетащите сюда видео, фото или музыку</b>
              <span>или нажмите «Импорт» слева. Всё хранится только в этом браузере.</span>
            </div>
          )}
        </div>
      </div>
      <div className="ve-transport">
        <span className="ve-tc" ref={tcRef}>{fmtTime(t, fps)}</span>
        <span className="muted small">/ {fmtTime(dur, fps)}</span>
        <div className="grow" />
        <button className="icon ghost" title="В начало (Home)" onClick={() => engine.seek(0)}><ChevronFirst size={18} /></button>
        <button className="icon ghost" title="Кадр назад (←)" onClick={() => engine.seek(engine.time - 1 / fps)}><StepBack size={18} /></button>
        <button className="ve-play" title="Пуск / пауза (пробел)" onClick={() => engine.toggle()}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button className="icon ghost" title="Кадр вперёд (→)" onClick={() => engine.seek(engine.time + 1 / fps)}><StepForward size={18} /></button>
        <button className="icon ghost" title="В конец (End)" onClick={() => engine.seek(dur)}><ChevronLast size={18} /></button>
        <button className={`icon ghost${engine?.loop ? ' on' : ''}`} title="Повтор по кругу" onClick={() => { engine.setLoop(!engine.loop); ed.refresh(); }}><Repeat size={16} /></button>
        <div className="grow" />
        <Meter engine={engine} />
        <select className="ve-q" value={engine?.quality || 'auto'} onChange={(e) => { engine.setQuality(e.target.value); ed.refresh(); }} title="Качество предпросмотра (на экспорт не влияет)">
          {Object.entries(QUALITY).map(([key, v]) => <option key={key} value={key}>{v}</option>)}
        </select>
        <button className={`icon ghost${grid ? ' on' : ''}`} title="Сетка третей" onClick={() => setGrid(!grid)}><Grid3x3 size={16} /></button>
        <button className="icon ghost" title="Сохранить кадр картинкой" onClick={() => ed.openExport('png')}><Camera size={16} /></button>
        <button className="icon ghost" title="Во весь экран" onClick={() => areaRef.current?.requestFullscreen?.()}><Maximize size={16} /></button>
      </div>
    </div>
  );
}

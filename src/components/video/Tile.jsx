// Если крадёте, то крадите ради реально хороших людей
import { useCallback, useEffect, useRef } from 'react';
import { drawFrame } from '../../lib/video/render.js';
import { miniEnv, miniFonts } from '../../lib/video/minis.js';

export default function Tile({ scene, label, on, onPick, res = [176, 99], drag, hint, badge }) {
  const ref = useRef(null);
  const raf = useRef(0);
  const live = useRef(false);
  const draw = useCallback((t) => {
    const cv = ref.current;
    if (!cv || !scene) return;
    try { drawFrame(cv.getContext('2d'), scene.P, scene.tl, t, miniEnv(cv, scene)); } catch {}
  }, [scene]);
  useEffect(() => {
    let off = false;
    if (!live.current) draw(scene.still);
    miniFonts(scene.tl).then(() => { if (!off && !live.current) draw(scene.still); });
    return () => { off = true; };
  }, [scene, draw]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    live.current = true;
    const w0 = performance.now();
    const step = () => {
      draw((scene.t0 || 0) + (((performance.now() - w0) / 1000) % scene.len));
      raf.current = requestAnimationFrame(step);
    };
    step();
  };
  const halt = () => { cancelAnimationFrame(raf.current); live.current = false; draw(scene.still); };
  return (
    <button type="button" className={`ve-atile${on ? ' on' : ''}`} onPointerEnter={play} onPointerLeave={halt} onFocus={play} onBlur={halt} onClick={onPick} title={hint || label} {...(drag || {})}>
      <canvas ref={ref} width={res[0]} height={res[1]} />
      <span>{label}</span>
      {badge && <i className="ve-atile-badge">{badge}</i>}
    </button>
  );
}

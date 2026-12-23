// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import {
  ANIM_IN, ANIM_LOOP, ANIM_OUT, TEXT_IN, TEXT_LOOP, TEXT_OUT, TEXT_UNITS, TRANSITIONS, textAnimDur,
} from '../../lib/video/presets.js';
import { textDurs } from '../../lib/video/render.js';
import { animScene, sampleOf, sampleSig, transScene } from '../../lib/video/minis.js';
import Tile from './Tile.jsx';
import { Color, Field, Num } from './ui.jsx';

const SUBS = { in: 'Появление', out: 'Исчезание', loop: 'Постоянно', trans: 'Переход' };
const TKEY = { in: 'textIn', out: 'textOut', loop: 'textLoop' };
const CKEY = { in: 'animIn', out: 'animOut', loop: 'animLoop' };
const TMETA = { in: TEXT_IN, out: TEXT_OUT, loop: TEXT_LOOP };
const CMETA = { in: ANIM_IN, out: ANIM_OUT, loop: ANIM_LOOP };
const TKIND = { in: 'tin', out: 'tout', loop: 'tloop' };

export function useThumb(url) {
  const [img, setImg] = useState(null);
  useEffect(() => {
    if (!url) { setImg(null); return undefined; }
    let off = false;
    const im = new Image();
    im.onload = () => { if (!off) setImg(im); };
    im.src = url;
    return () => { off = true; };
  }, [url]);
  return img;
}

export function previewAnim(ed, c, kind) {
  const e = ed.engine;
  if (!e || !c) return;
  const end = c.start + c.dur;
  if (kind === 'in') {
    const d = Math.max(textDurs(c).di, c.animIn?.dur || 0, 0.3);
    const b = Math.min(end - 0.02, c.start + d + 0.6);
    e.playRange(c.start, b, b);
  } else if (kind === 'out') {
    const d = Math.max(textDurs(c).dout, c.animOut?.dur || 0, 0.3);
    const a = Math.max(c.start, end - d - 0.6);
    e.playRange(a, end, a + 0.25);
  } else if (kind === 'loop') {
    if (c.textLoop?.type === 'karaoke') { e.playRange(c.start, Math.min(end, c.start + 8), c.start + Math.min(c.dur * 0.4, 3)); return; }
    const per = Math.max(c.textLoop?.period || 0, c.animLoop?.period || 0, 1.2);
    const t = e.time;
    const a = t >= c.start && t < end - 0.6 ? t : c.start + Math.min(0.5, c.dur * 0.2);
    e.playRange(a, Math.min(end, a + Math.max(2.5, per * 2)), a);
  } else {
    const d = c.trans?.dur || 0.6;
    const a = Math.max(0, c.start - d / 2 - 0.6);
    e.playRange(a, Math.min(end, c.start + d / 2 + 0.7), Math.min(end - 0.02, c.start + d / 2 + 0.4));
  }
}

export default function AnimPanel({ ed, c, upd }) {
  const [sub, setSub] = useState('in');
  const th = c.mediaId ? ed.assets[c.mediaId]?.thumbs : null;
  const thumb = useThumb(th?.length ? th[Math.floor(th.length / 3)] || th[0] : null);
  const sig = sampleSig(c, thumb);
  const sample = useMemo(() => sampleOf(c, thumb), [sig]);
  const images = useMemo(() => (thumb ? { thumb } : undefined), [thumb]);
  const isText = c.type === 'text';
  const legacy = c.animIn?.type === 'type';

  const tScenes = useMemo(() => {
    if (!isText || sub === 'trans') return [];
    const meta = TMETA[sub];
    const probe = { ...sample, dur: 6 };
    return [['none', { label: 'Нет' }], ...Object.entries(meta)].map(([k, m]) => {
      const o = sub === 'loop' ? { period: 1.6, by: m.by } : { dur: k === 'none' ? 0.6 : textAnimDur(sub, k, probe), by: m.by };
      const scene = animScene(sample, TKIND[sub], k, o);
      scene.images = images;
      return { k, label: m.label, scene };
    });
  }, [sample, sub, images, isText]);

  const cScenes = useMemo(() => {
    if (sub === 'trans') return [];
    const list = Object.entries(CMETA[sub]).filter(([k]) => k !== 'type' || (sub === 'in' && legacy));
    return [['none', 'Нет'], ...list].map(([k, label]) => {
      const scene = animScene(sample, sub, k, { dur: 0.6, period: 1.2 });
      scene.images = images;
      return { k, label, scene };
    });
  }, [sample, sub, images, legacy]);

  const trScenes = useMemo(() => (sub === 'trans' ? [['none', 'Нет'], ...Object.entries(TRANSITIONS)].map(([k, label]) => ({ k, label, scene: transScene(k, 0.8) })) : []), [sub]);

  const tk = TKEY[sub], ck = CKEY[sub];
  const tv = tk ? c[tk] : null, cv = ck ? c[ck] : null;

  const pickText = (k) => {
    const cur = c[tk];
    let val = null;
    if (k !== 'none') {
      const m = TMETA[sub][k];
      if (cur?.type === k) val = cur;
      else if (sub === 'loop') val = { type: k, period: cur?.period || 1.6, by: m.by };
      else val = { type: k, dur: textAnimDur(sub, k, c), by: m.by };
    }
    if (val !== cur) upd((x) => { x[tk] = val; });
    if (val) previewAnim(ed, { ...c, [tk]: val }, sub);
  };
  const pickClip = (k) => {
    const cur = c[ck];
    let val = null;
    if (k !== 'none') val = cur?.type === k ? cur : sub === 'loop' ? { type: k, period: cur?.period || 1.2 } : { type: k, dur: cur?.dur || 0.5 };
    if (val !== cur) upd((x) => { x[ck] = val; });
    if (val) previewAnim(ed, { ...c, [ck]: val }, sub);
  };
  const pickTrans = (k) => {
    ed.actions.applyTransition(k, c.id);
    if (k !== 'none') previewAnim(ed, { ...c, trans: { type: k, dur: c.trans?.dur || 0.6 } }, 'trans');
  };

  return (
    <>
      <div className="seg ve-seg ve-asub">
        {Object.entries(SUBS).map(([k, l]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => setSub(k)}>{l}</button>)}
      </div>
      <button className="ve-aplay" onClick={() => previewAnim(ed, c, sub)}><Play size={14} /> Показать на клипе</button>

      {sub !== 'trans' && isText && tv && (
        <div className="ve-actl">
          <span className="muted small">Текст: {TMETA[sub][tv.type]?.label || tv.type}</span>
          {sub === 'loop'
            ? tv.type !== 'karaoke' && <Field label="Период"><Num value={tv.period || 1.6} step={0.05} min={0.2} max={20} digits={2} suffix=" с" onChange={(v) => upd((x) => { x[tk] = { ...x[tk], period: v }; }, `${tk}p`)} /></Field>
            : <Field label="Длина"><Num value={tv.dur} step={0.05} min={0.1} max={30} digits={2} suffix=" с" onChange={(v) => upd((x) => { x[tk] = { ...x[tk], dur: v }; }, `${tk}d`)} /></Field>}
          {tv.type !== 'count' && tv.type !== 'karaoke' && (
            <Field label="Делить на">
              <select value={tv.by || 'letter'} onChange={(e) => upd((x) => { x[tk] = { ...x[tk], by: e.target.value }; })}>
                {Object.entries(TEXT_UNITS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </Field>
          )}
          {tv.type === 'karaoke' && <Field label="Подсветка"><Color value={c.hl || '#FFD400'} onChange={(v) => upd((x) => { x.hl = v; }, 'hl')} /></Field>}
          {tv.type === 'karaoke' && <p className="muted small">Слова подсвечиваются по очереди за всю длину клипа. Подгоните длину клипа под речь.</p>}
          {tv.type === 'count' && <p className="muted small">Первое число в тексте растёт от нуля. Например: 1 000 000, 98%, 4,5.</p>}
        </div>
      )}
      {sub !== 'trans' && cv && (
        <div className="ve-actl">
          <span className="muted small">{isText ? 'Весь текст' : 'Клип'}: {CMETA[sub][cv.type] || cv.type}</span>
          {sub === 'loop'
            ? <Field label="Период"><Num value={cv.period || 1.2} step={0.05} min={0.1} max={20} digits={2} suffix=" с" onChange={(v) => upd((x) => { x[ck] = { ...x[ck], period: v }; }, `${ck}p`)} /></Field>
            : <Field label="Длина"><Num value={cv.dur || 0.5} step={0.05} min={0.05} max={10} digits={2} suffix=" с" onChange={(v) => upd((x) => { x[ck] = { ...x[ck], dur: v }; }, `${ck}d`)} /></Field>}
        </div>
      )}
      {sub === 'trans' && c.trans && (
        <div className="ve-actl">
          <span className="muted small">Переход: {TRANSITIONS[c.trans.type] || c.trans.type}</span>
          <Field label="Длина"><Num value={c.trans.dur} step={0.05} min={0.1} max={4} digits={2} suffix=" с" onChange={(v) => upd((x) => { x.trans = { ...x.trans, dur: v }; }, 'tdur')} /></Field>
        </div>
      )}

      {sub !== 'trans' && isText && (
        <>
          <h4>Буквы и слова</h4>
          <div className="ve-atiles">
            {tScenes.map(({ k, label, scene }) => <Tile key={k} scene={scene} label={label} on={(tv?.type || 'none') === k} onPick={() => pickText(k)} />)}
          </div>
        </>
      )}
      {sub !== 'trans' && (
        <>
          <h4>{isText ? 'Весь текст целиком' : 'Весь клип'}</h4>
          <div className="ve-atiles">
            {cScenes.map(({ k, label, scene }) => <Tile key={k} scene={scene} label={label} on={(cv?.type || 'none') === k} onPick={() => pickClip(k)} />)}
          </div>
        </>
      )}
      {sub === 'trans' && (
        <>
          <p className="muted small">Переход встаёт в начало клипа и смешивает его с предыдущим на той же дорожке. Если клипы не стоят встык, клип просто проявится.</p>
          <div className="ve-atiles">
            {trScenes.map(({ k, label, scene }) => <Tile key={k} scene={scene} label={label} on={(c.trans?.type || 'none') === k} onPick={() => pickTrans(k)} />)}
          </div>
        </>
      )}
      <p className="muted small">Наведите на плитку, чтобы посмотреть анимацию. Нажмите, чтобы применить и проиграть её на клипе.</p>
    </>
  );
}

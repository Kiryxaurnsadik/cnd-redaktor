// Если крадёте, то крадите ради реально хороших людей
import { uid } from '../util.js';

export const ASPECTS = [
  { key: '16x9', label: 'Горизонтальное 16:9', w: 1920, h: 1080 },
  { key: '9x16', label: 'Вертикальное 9:16', w: 1080, h: 1920 },
  { key: '1x1', label: 'Квадрат 1:1', w: 1080, h: 1080 },
  { key: '4x5', label: 'Пост 4:5', w: 1080, h: 1350 },
];
export const FPS_LIST = [24, 25, 30, 60];
export const KF_PROPS = { x: 'Позиция X', y: 'Позиция Y', scale: 'Масштаб', rot: 'Поворот', opacity: 'Непрозрачность', volume: 'Громкость' };
export const EPS = 1e-4;

export const newTrack = (kind, name) => ({ id: uid(), kind, name: name || (kind === 'a' ? 'Аудио' : 'Видео'), locked: false, hidden: false, muted: false, clips: [] });
export const newTimeline = (name = 'Основной') => ({ id: uid(), name, tracks: [newTrack('v', 'Текст'), newTrack('v', 'Видео'), newTrack('a', 'Аудио')] });

export function newProject({ name = 'Новый проект', w = 1920, h = 1080, fps = 30 } = {}) {
  return { id: uid(), v: 1, name, w, h, fps, bg: '#000000', media: [], timelines: [newTimeline()], tl: 0, created: Date.now(), updated: Date.now() };
}

const BASE = {
  opacity: 1, scale: 1, rot: 0, flipX: false, flipY: false, blend: 'source-over', mask: 'none', filter: 'none', adj: {}, fx: [],
  chroma: null, crop: null, animIn: null, animOut: null, animLoop: null, kf: {}, trans: null,
  in: 0, speed: 1, reverse: false, volume: 1, fadeIn: 0, fadeOut: 0, voice: 'none', mute: false,
};

export function fitBox(mw, mh, p, mode = 'contain') {
  if (!mw || !mh) return { w: p.w, h: p.h };
  if (mode === 'stretch') return { w: p.w, h: p.h };
  const k = mode === 'cover' ? Math.max(p.w / mw, p.h / mh) : Math.min(p.w / mw, p.h / mh);
  return { w: mw * k, h: mh * k };
}

export function makeClip(type, p, o = {}) {
  return { id: uid(), type, name: '', start: 0, dur: 5, x: p.w / 2, y: p.h / 2, w: p.w, h: p.h, ...structuredClone(BASE), ...o };
}

export function mediaClip(m, p, start = 0) {
  const type = m.kind === 'audio' ? 'audio' : m.kind === 'video' ? 'video' : 'image';
  const box = fitBox(m.w, m.h, p);
  const dur = type === 'image' ? 4 : Math.max(0.1, m.dur || 4);
  return makeClip(type, p, { mediaId: m.id, name: m.name, start, dur, ...box });
}

export const clipEnd = (c) => c.start + c.dur;
export const isVisual = (c) => c.type !== 'audio';
export const hasSource = (c) => c.type === 'video' || c.type === 'audio';
export const tlOf = (p) => p.timelines[Math.min(p.tl || 0, p.timelines.length - 1)];

export function tlDuration(tl) {
  let d = 0;
  for (const tr of tl.tracks) for (const c of tr.clips) d = Math.max(d, clipEnd(c));
  return d;
}

export function findClip(tl, id) {
  for (const tr of tl.tracks) {
    const c = tr.clips.find((x) => x.id === id);
    if (c) return { tr, c };
  }
  return null;
}

export const CURVES = {
  montage: { label: 'Монтаж', f: [[0.15, -0.6, 0.12], [0.5, 1.2, 0.1], [0.85, -0.6, 0.12]] },
  hero: { label: 'Герой', f: [[0.5, -0.85, 0.16]] },
  bullet: { label: 'Пуля', f: [[0.5, -0.92, 0.08], [0.1, 1, 0.12], [0.9, 1, 0.12]] },
  jump: { label: 'Рывок', f: [[0.5, 2.5, 0.07]] },
  flashIn: { label: 'Влёт', f: [[0, 2.5, 0.25]] },
  flashOut: { label: 'Вылет', f: [[1, 2.5, 0.25]] },
};
const curveTab = new Map();
const shapeAt = (spec, x) => Math.max(0.06, 1 + spec.f.reduce((a, [cx, amp, w]) => a + amp * Math.exp(-(((x - cx) / w) ** 2)), 0));
function curveTable(key) {
  let t = curveTab.get(key);
  if (t) return t;
  const spec = CURVES[key], n = 256;
  t = new Float32Array(n + 1);
  for (let i = 1; i <= n; i++) t[i] = t[i - 1] + (shapeAt(spec, (i - 0.5) / n)) / n;
  const tot = t[n];
  for (let i = 0; i <= n; i++) t[i] /= tot;
  t.mean = tot;
  curveTab.set(key, t);
  return t;
}
export function curveMap(key, x) {
  const t = curveTable(key), n = t.length - 1;
  const f = Math.max(0, Math.min(1, x)) * n, i = Math.min(n - 1, Math.floor(f));
  return t[i] + (t[i + 1] - t[i]) * (f - i);
}
export function rateAt(c, u) {
  const sp = c.speed || 1;
  if (!c.curve || !CURVES[c.curve]) return sp;
  return (sp * shapeAt(CURVES[c.curve], u / Math.max(0.01, c.dur))) / curveTable(c.curve).mean;
}

export function srcTime(c, u) {
  const sp = c.speed || 1;
  const q = c.curve && CURVES[c.curve] ? curveMap(c.curve, u / Math.max(0.01, c.dur)) * c.dur : u;
  return c.reverse ? c.in + (c.dur - q) * sp : c.in + q * sp;
}

export function sortTrack(tr) { tr.clips.sort((a, b) => a.start - b.start); return tr; }

export const overlaps = (tr, start, dur, skip) => tr.clips.some((c) => c.id !== skip && start < clipEnd(c) - EPS && start + dur > c.start + EPS);

export function trackFits(tr, c) {
  if (c.type === 'audio') return tr.kind === 'a';
  if (c.type === 'video' || c.type === 'image' || c.type === 'text' || c.type === 'shape' || c.type === 'adjust') return tr.kind === 'v';
  return false;
}

export function placeClip(tl, c, trackId, start) {
  let ti = tl.tracks.findIndex((t) => t.id === trackId);
  let tr = tl.tracks[ti];
  c.start = Math.max(0, start);
  if (!tr || !trackFits(tr, c)) {
    const kind = c.type === 'audio' ? 'a' : 'v';
    tr = tl.tracks.find((t) => t.kind === kind && !t.locked && !overlaps(t, c.start, c.dur, c.id));
    if (!tr) {
      tr = newTrack(kind, kind === 'a' ? `Аудио ${tl.tracks.filter((t) => t.kind === 'a').length + 1}` : `Видео ${tl.tracks.filter((t) => t.kind === 'v').length + 1}`);
      if (kind === 'a') tl.tracks.push(tr); else tl.tracks.splice(0, 0, tr);
    }
  } else if (overlaps(tr, c.start, c.dur, c.id)) {
    const nt = newTrack(tr.kind, `${tr.kind === 'a' ? 'Аудио' : 'Видео'} ${tl.tracks.filter((t) => t.kind === tr.kind).length + 1}`);
    tl.tracks.splice(tr.kind === 'a' ? ti + 1 : ti, 0, nt);
    tr = nt;
  }
  tr.clips.push(c); sortTrack(tr);
  return tr;
}

export function removeClip(tl, id) {
  for (const tr of tl.tracks) {
    const i = tr.clips.findIndex((c) => c.id === id);
    if (i >= 0) return tr.clips.splice(i, 1)[0];
  }
  return null;
}

export function rippleDelete(tl, id) {
  const f = findClip(tl, id); if (!f) return;
  const { tr, c } = f;
  tr.clips = tr.clips.filter((x) => x.id !== id);
  for (const x of tr.clips) if (x.start >= clipEnd(c) - EPS) x.start = Math.max(0, x.start - c.dur);
}

export function closeGaps(tr) {
  let t = 0;
  for (const c of sortTrack(tr).clips) { c.start = t; t = clipEnd(c); }
}

function splitKf(kf, at) {
  const a = {}, b = {};
  for (const [k, list] of Object.entries(kf || {})) {
    if (!list?.length) continue;
    const mid = kfValue({ kf }, k, at, list[0].v);
    a[k] = [...list.filter((x) => x.t < at - EPS), { t: at, v: mid, e: 'linear' }];
    b[k] = [{ t: 0, v: mid, e: 'linear' }, ...list.filter((x) => x.t > at + EPS).map((x) => ({ ...x, t: x.t - at }))];
  }
  return [a, b];
}

export function splitClip(tl, id, t) {
  const f = findClip(tl, id); if (!f) return null;
  const { tr, c } = f;
  const s = t - c.start;
  if (s <= 0.05 || s >= c.dur - 0.05) return null;
  const b = structuredClone(c);
  b.id = uid();
  const [ka, kb] = splitKf(c.kf, s);
  c.kf = ka; b.kf = kb;
  const sp = c.speed || 1;
  if (hasSource(c) && c.curve) {
    const mid = srcTime(c, s), lo = c.in, hi = c.in + c.dur * sp, rest = c.dur - s;
    if (c.reverse) { c.in = mid; c.speed = (hi - mid) / s; b.in = lo; b.speed = (mid - lo) / rest; }
    else { c.speed = (mid - lo) / s; b.in = mid; b.speed = (hi - mid) / rest; }
    c.speed = Math.max(0.05, c.speed); b.speed = Math.max(0.05, b.speed);
    c.curve = null; b.curve = null;
  } else if (hasSource(c)) {
    if (c.reverse) { b.in = c.in; c.in = c.in + (c.dur - s) * sp; } else b.in = c.in + s * sp;
  }
  b.start = t; b.dur = c.dur - s; c.dur = s;
  b.trans = null; b.animIn = null; c.animOut = null;
  b.fadeIn = 0; c.fadeOut = 0;
  tr.clips.push(b); sortTrack(tr);
  return b;
}

export function canMerge(tl, id) {
  const f = findClip(tl, id); if (!f) return null;
  const { tr, c } = f;
  const n = tr.clips.find((x) => Math.abs(x.start - clipEnd(c)) < 0.01);
  if (!n || n.type !== c.type) return null;
  if (hasSource(c)) {
    if (n.mediaId !== c.mediaId || n.speed !== c.speed || n.reverse || c.reverse) return null;
    if (Math.abs(n.in - (c.in + c.dur * c.speed)) > 0.05) return null;
  } else if (c.type !== 'image' || n.mediaId !== c.mediaId) return null;
  return n;
}

export function mergeClips(tl, id) {
  const n = canMerge(tl, id); if (!n) return false;
  const { tr, c } = findClip(tl, id);
  c.dur += n.dur; c.fadeOut = n.fadeOut; c.animOut = n.animOut;
  tr.clips = tr.clips.filter((x) => x.id !== n.id);
  return true;
}

export function trimClip(c, edge, d, media) {
  const sp = c.speed || 1;
  const maxSrc = hasSource(c) && media?.dur ? media.dur : Infinity;
  if (edge === 'l') {
    d = Math.max(d, -c.start);
    d = Math.min(d, c.dur - 0.1);
    if (hasSource(c) && !c.reverse) d = Math.max(d, -c.in / sp);
    if (hasSource(c) && c.reverse) d = Math.max(d, -(maxSrc - (c.in + c.dur * sp)) / sp);
    if (hasSource(c) && !c.reverse) c.in += d * sp;
    c.start += d; c.dur -= d;
    shiftKf(c, -d);
  } else {
    d = Math.max(d, 0.1 - c.dur);
    if (hasSource(c) && !c.reverse) d = Math.min(d, (maxSrc - (c.in + c.dur * sp)) / sp);
    if (hasSource(c) && c.reverse) d = Math.min(d, c.in / sp);
    if (hasSource(c) && c.reverse) c.in -= d * sp;
    c.dur += d;
  }
  return c;
}

function shiftKf(c, d) {
  for (const k of Object.keys(c.kf || {})) c.kf[k] = c.kf[k].map((x) => ({ ...x, t: x.t + d })).filter((x) => x.t >= -EPS && x.t <= c.dur + EPS);
}

export function setSpeed(c, sp, media) {
  sp = Math.min(8, Math.max(0.1, sp));
  const srcLen = c.dur * (c.speed || 1);
  c.speed = sp;
  c.dur = Math.max(0.1, srcLen / sp);
  if (media?.dur) c.dur = Math.min(c.dur, (media.dur - c.in) / sp);
  return c;
}

const EASE = {
  linear: (x) => x,
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) ** 3,
  inout: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  hold: () => 0,
};
export const EASE_NAMES = { linear: 'Линейно', inout: 'Плавно', in: 'Разгон', out: 'Торможение', hold: 'Скачком' };

export function kfValue(c, prop, u, base) {
  const ks = c.kf?.[prop];
  if (!ks?.length) return base;
  if (u <= ks[0].t) return ks[0].v;
  const last = ks[ks.length - 1];
  if (u >= last.t) return last.v;
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1];
    if (u >= a.t && u <= b.t) return a.v + (b.v - a.v) * (EASE[a.e] || EASE.inout)((u - a.t) / Math.max(EPS, b.t - a.t));
  }
  return base;
}

export const kfAt = (c, prop, u, tol = 0.02) => (c.kf?.[prop] || []).findIndex((k) => Math.abs(k.t - u) <= tol);

export function setKf(c, prop, u, v, e) {
  const list = [...(c.kf?.[prop] || [])];
  const i = kfAt(c, prop, u);
  if (i >= 0) list[i] = { ...list[i], v, ...(e ? { e } : {}) }; else list.push({ t: u, v, e: e || 'inout' });
  list.sort((a, b) => a.t - b.t);
  c.kf = { ...(c.kf || {}), [prop]: list };
}

export function delKf(c, prop, u) {
  const i = kfAt(c, prop, u);
  if (i < 0) return;
  const list = c.kf[prop].filter((_, j) => j !== i);
  c.kf = { ...c.kf }; if (list.length) c.kf[prop] = list; else delete c.kf[prop];
}

export function propValue(c, prop, u) {
  return kfValue(c, prop, u, c[prop] ?? (prop === 'scale' || prop === 'opacity' || prop === 'volume' ? 1 : 0));
}

export function clipVolume(c, u) {
  if (c.mute) return 0;
  let v = propValue(c, 'volume', u);
  if (c.fadeIn > 0 && u < c.fadeIn) v *= Math.max(0, u / c.fadeIn);
  if (c.fadeOut > 0 && u > c.dur - c.fadeOut) v *= Math.max(0, (c.dur - u) / c.fadeOut);
  return Math.max(0, v);
}

export function snapPoints(tl, t, skip) {
  const pts = [0, t];
  for (const tr of tl.tracks) for (const c of tr.clips) if (c.id !== skip) pts.push(c.start, clipEnd(c));
  return pts;
}

export function snapTo(v, pts, tol) {
  let best = v, bd = tol;
  for (const p of pts) { const d = Math.abs(p - v); if (d < bd) { bd = d; best = p; } }
  return best;
}

export function prevAdjacent(tr, c) {
  return tr.clips.find((x) => x.id !== c.id && Math.abs(clipEnd(x) - c.start) < 0.02) || null;
}

export function fmtTime(t, fps = 30) {
  t = Math.max(0, t);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60), f = Math.floor((t - Math.floor(t)) * fps + 1e-6);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}:${p(f)}`;
}

export function fmtShort(t) {
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function usedMedia(p) {
  const ids = new Set();
  for (const tl of p.timelines) for (const tr of tl.tracks) for (const c of tr.clips) if (c.mediaId) ids.add(c.mediaId);
  return ids;
}

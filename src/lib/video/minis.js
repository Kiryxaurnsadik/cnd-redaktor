// Если крадёте, то крадите ради реально хороших людей
import { makeClip } from './model.js';
import { fontOf, makeBuffers, makeNoise, textLayout } from './render.js';

export const MINI = { w: 320, h: 180, fps: 30, bg: '#0f1a2c' };
const BARE = {
  animIn: null, animOut: null, animLoop: null, textIn: null, textOut: null, textLoop: null, kf: {}, trans: null, fx: [],
  opacity: 1, scale: 1, rot: 0, mask: 'none', crop: null, chroma: null, blend: 'source-over', flipX: false, flipY: false,
};

let cards = null;
function paintCard(colors, label, city) {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 180;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 320, 180);
  g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]);
  x.fillStyle = g; x.fillRect(0, 0, 320, 180);
  if (city) {
    for (let i = 0; i < 14; i++) {
      const w = 18 + ((i * 37) % 23), h = 40 + ((i * 53) % 80), bx = i * 24 - 6;
      x.fillStyle = 'rgba(5,8,16,0.75)'; x.fillRect(bx, 180 - h, w, h);
      x.fillStyle = 'rgba(255,214,120,0.55)';
      for (let yy = 180 - h + 6; yy < 172; yy += 9) for (let xx = bx + 4; xx < bx + w - 4; xx += 7) if ((xx * 7 + yy * 3 + i) % 5 < 2) x.fillRect(xx, yy, 3, 4);
    }
    return cv;
  }
  x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(244, 58, 24, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.moveTo(0, 180); x.lineTo(0, 132); x.quadraticCurveTo(80, 92, 160, 128); x.quadraticCurveTo(240, 162, 320, 118); x.lineTo(320, 180); x.fill();
  x.font = '700 70px Montserrat, Arial, sans-serif'; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(label, 104, 84);
  return cv;
}
export function miniCards() {
  return (cards ||= { A: paintCard(['#0B7CFC', '#03316F'], 'A'), B: paintCard(['#FF8A3D', '#B8326E'], 'B'), C: paintCard(['#2a3550', '#0d121c'], '', true) });
}

const one = (clips) => ({ tracks: [{ id: 'm', kind: 'v', hidden: false, clips }] });

const TEXT_KEYS = ['text', 'font', 'size', 'bold', 'italic', 'color', 'color2', 'stroke', 'strokeW', 'shadow', 'shadowColor', 'glow', 'bgOn', 'bgColor', 'bgPad', 'bgRadius', 'upper', 'ls', 'lh', 'align', 'hl'];
const SHAPE_KEYS = ['shape', 'fill', 'fill2', 'gradAngle', 'outline', 'outlineW', 'w', 'h', 'radius', 'shadow'];
export function sampleSig(c, thumb) {
  if (!c) return '';
  const keys = c.type === 'text' ? TEXT_KEYS : c.type === 'shape' ? SHAPE_KEYS : ['mediaId', 'filter'];
  return JSON.stringify([c.type, thumb ? 1 : 0, ...keys.map((k) => c[k] ?? null)]);
}

export function fitText(t, P = MINI, fw = 0.8, fh = 0.55) {
  const L = textLayout(t);
  const k = Math.min((P.w * fw) / L.w, (P.h * fh) / L.h, 4);
  for (const p of ['size', 'bgPad', 'bgRadius', 'strokeW', 'glow', 'ls', 'boxW']) if (t[p]) t[p] *= k;
  return t;
}

export function sampleOf(c, thumb) {
  const P = MINI;
  const base = { ...BARE, id: 'sample', start: 0, x: P.w / 2, y: P.h / 2 };
  if (c?.type === 'text') {
    const raw = String(c.text ?? '').trim() || 'Текст';
    const lines = raw.split('\n').filter((l) => l.trim()).slice(0, 2).map((l) => (l.length > 16 ? `${l.slice(0, 15).trim()}…` : l));
    return fitText({ ...c, ...base, text: lines.join('\n'), boxW: 0 });
  }
  if ((c?.type === 'image' || c?.type === 'video') && thumb) {
    const iw = thumb.naturalWidth || thumb.width || 16, ih = thumb.naturalHeight || thumb.height || 9;
    const k = Math.min((P.w * 0.6) / iw, (P.h * 0.66) / ih);
    return makeClip('image', P, { ...base, mediaId: 'thumb', w: iw * k, h: ih * k, filter: c.filter || 'none', adj: c.adj || {} });
  }
  if (c?.type === 'shape') {
    const k = Math.min((P.w * 0.5) / Math.max(1, c.w), (P.h * 0.6) / Math.max(1, c.h));
    return { ...c, ...base, w: c.w * k, h: c.h * k, outlineW: (c.outlineW || 0) * k, radius: c.radius != null ? c.radius * k : c.radius };
  }
  return makeClip('image', P, { ...base, mediaId: 'A', w: P.w * 0.6, h: P.h * 0.6 });
}

export function animScene(sample, kind, type, o = {}) {
  const c = structuredClone(sample);
  const d = Math.max(0.1, o.dur || 0.6);
  const on = type && type !== 'none';
  let len, still;
  if (kind === 'in' || kind === 'tin') {
    c.start = 0.2; c.dur = d + 1.1; len = c.start + c.dur + 0.15; still = on ? c.start + d * 0.55 : 1;
    if (on && kind === 'in') c.animIn = { type, dur: d };
    if (on && kind === 'tin') c.textIn = { type, dur: d, by: o.by };
  } else if (kind === 'out' || kind === 'tout') {
    c.start = 0; c.dur = 0.8 + d; len = c.dur + 0.35; still = on ? 0.8 + d * 0.45 : 0.5;
    if (on && kind === 'out') c.animOut = { type, dur: d };
    if (on && kind === 'tout') c.textOut = { type, dur: d, by: o.by };
  } else {
    const per = Math.max(0.2, o.period || 1.2);
    len = Math.max(2.4, per * 2); c.start = 0; c.dur = len + 1; still = per * 0.3;
    if (on && kind === 'loop') c.animLoop = { type, period: per };
    if (on && kind === 'tloop') c.textLoop = { type, period: per, by: o.by };
    if (type === 'karaoke') { len = 3.2; c.dur = len; still = len * 0.45; }
  }
  return { P: MINI, tl: one([c]), len, still, t0: 0 };
}

export function transScene(type, d = 0.8) {
  const on = type && type !== 'none';
  const a = makeClip('image', MINI, { ...BARE, id: 'ta', mediaId: 'A', start: 0, dur: 1.2 });
  const b = makeClip('image', MINI, { ...BARE, id: 'tb', mediaId: 'B', start: 1.2, dur: 1.2, trans: on ? { type, dur: d } : null });
  return { P: MINI, tl: one([a, b]), len: d + 0.9, t0: 1.2 - d / 2 - 0.45, still: on ? 1.2 : 0.8 };
}

export function titleScene(tpl) {
  const specs = tpl.make(MINI);
  const tracks = [];
  let prev = null;
  specs.forEach((s, n) => {
    const c = makeClip(s.type, MINI, { start: s.at || 0, dur: s.dur ?? tpl.dur - (s.at || 0), ...s.o });
    if (s.join && prev) prev.clips.push(c);
    else { prev = { id: `t${n}`, kind: 'v', hidden: false, clips: [c] }; tracks.push(prev); }
  });
  tracks.reverse();
  tracks.push({ id: 'bg', kind: 'v', hidden: false, clips: [makeClip('image', MINI, { ...BARE, mediaId: 'C', start: 0, dur: tpl.dur + 1 })] });
  return { P: MINI, tl: { tracks }, len: tpl.dur + 0.4, still: Math.min(tpl.dur * 0.5, tpl.still ?? 2), t0: 0 };
}

export function textPresetScene(pr) {
  const dur = pr.dur || 4;
  const c = fitText(makeClip('text', MINI, { animIn: { type: 'fade', dur: 0.4 }, animOut: { type: 'fade', dur: 0.4 }, ...structuredClone(pr.o), start: 0.15, dur }), MINI, 0.84, 0.5);
  if (c.textLoop?.type === 'karaoke') c.dur = 3.2;
  const still = Math.min(c.dur * 0.6, 0.15 + (c.textIn?.dur || c.animIn?.dur || 0.4) + 0.3);
  const tracks = [{ id: 'x', kind: 'v', hidden: false, clips: [c] }, { id: 'bg', kind: 'v', hidden: false, clips: [makeClip('image', MINI, { ...BARE, mediaId: 'C', start: 0, dur: dur + 1 })] }];
  return { P: MINI, tl: { tracks }, len: c.start + c.dur + 0.3, still, t0: 0 };
}

let shared = null;
export function miniEnv(canvas, scene) {
  shared ||= { buf: makeBuffers(), noise: null };
  const cards2 = miniCards();
  return {
    k: canvas.width / scene.P.w, buf: shared.buf, noise: () => (shared.noise ||= makeNoise()), frame: () => null,
    image: (id) => scene.images?.[id] || cards2[id] || null,
  };
}

const fontJobs = new Map();
export function miniFonts(tl) {
  const list = [];
  for (const tr of tl.tracks) for (const c of tr.clips) if (c.type === 'text') list.push(fontOf(c, 40));
  if (!document.fonts?.load) return Promise.resolve();
  return Promise.all([...new Set(list)].map((f) => {
    if (!fontJobs.has(f)) fontJobs.set(f, document.fonts.load(f, 'АаЯяAa★').catch(() => {}));
    return fontJobs.get(f);
  }));
}

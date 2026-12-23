// Если крадёте, то крадите ради реально хороших людей
import { clipEnd, prevAdjacent, propValue, srcTime } from './model.js';
import { FILTERS, FX, TEXT_IN, TEXT_LOOP, TEXT_OUT } from './presets.js';

const PI = Math.PI;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const bounce = (x) => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
};
const elastic = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * ((2 * PI) / 3)) + 1);
export const rnd = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const wobble = (t) => Math.sin(t * 13.1) * 0.5 + Math.sin(t * 7.3 + 1.3) * 0.3 + Math.sin(t * 23.7 + 2.1) * 0.2;

function applyAnim(st, type, p, P) {
  const q = clamp01(p), e = easeOut(q);
  const D = P.w * 0.35, V = P.h * 0.35;
  switch (type) {
    case 'fade': st.op *= e; break;
    case 'slideL': st.dx -= (1 - e) * D; st.op *= Math.min(1, e * 1.6); break;
    case 'slideR': st.dx += (1 - e) * D; st.op *= Math.min(1, e * 1.6); break;
    case 'slideU': st.dy += (1 - e) * V; st.op *= Math.min(1, e * 1.6); break;
    case 'slideD': st.dy -= (1 - e) * V; st.op *= Math.min(1, e * 1.6); break;
    case 'zoomIn': st.s *= 0.4 + 0.6 * e; st.op *= e; break;
    case 'zoomOut': st.s *= 1.6 - 0.6 * e; st.op *= e; break;
    case 'pop': st.s *= Math.max(0.01, back(q)); st.op *= Math.min(1, q * 3); break;
    case 'spin': st.r -= (1 - e) * 180; st.s *= 0.3 + 0.7 * e; st.op *= e; break;
    case 'blur': st.blur += (1 - e) * 30; st.op *= e; break;
    case 'wipe': st.wipe = Math.min(st.wipe, e); break;
    case 'drop': st.dy -= (1 - bounce(q)) * V * 1.4; st.op *= Math.min(1, q * 4); break;
    case 'type': st.frac = Math.min(st.frac, q); break;
    case 'rise': st.dy += (1 - e) * V * 0.3; st.op *= e; break;
    case 'bounceIn': st.s *= Math.max(0.01, elastic(q)); st.op *= Math.min(1, q * 4); break;
    case 'roll': st.dx -= (1 - e) * D; st.r -= (1 - e) * 360; st.op *= Math.min(1, e * 1.5); break;
    case 'swingIn': st.r += (1 - elastic(q)) * 35; st.op *= Math.min(1, q * 3); break;
    case 'zoomBlur': st.s *= 1.6 - 0.6 * e; st.blur += (1 - e) * 28; st.op *= Math.min(1, e * 2); break;
    case 'shakeIn': st.dx += Math.sin(q * 42) * (1 - q) * P.w * 0.03; st.s *= 1 + (1 - e) * 0.25; st.op *= Math.min(1, q * 5); break;
    case 'fall': st.dy += (1 - q) ** 2 * V * 1.8; st.r += (1 - q) * 12; st.op *= Math.min(1, q * 3); break;
    default:
  }
}

export function animState(c, u, P) {
  const st = { op: 1, dx: 0, dy: 0, s: 1, r: 0, blur: 0, wipe: 1, frac: 1 };
  const ai = c.animIn, ao = c.animOut, al = c.animLoop;
  if (ai?.type && ai.type !== 'none') applyAnim(st, ai.type, u / Math.max(0.05, ai.dur || 0.5), P);
  if (ao?.type && ao.type !== 'none') applyAnim(st, ao.type, (c.dur - u) / Math.max(0.05, ao.dur || 0.5), P);
  if (al?.type && al.type !== 'none') {
    const per = Math.max(0.1, al.period || 1), ph = (u / per) * PI * 2;
    switch (al.type) {
      case 'pulse': st.s *= 1 + 0.05 * Math.sin(ph); break;
      case 'float': st.dy += Math.sin(ph) * P.h * 0.012; break;
      case 'shake': st.dx += Math.sin(ph * 3) * P.w * 0.006; st.r += Math.sin(ph * 3) * 1.5; break;
      case 'swing': st.r += Math.sin(ph) * 6; break;
      case 'blink': st.op *= Math.sin(ph) > -0.3 ? 1 : 0.15; break;
      case 'spin': st.r += (u / per) * 360; break;
      case 'kenburns': st.s *= 1 + 0.15 * clamp01(u / Math.max(0.1, c.dur)); break;
      case 'heartbeat': st.s *= 1 + 0.08 * Math.max(0, Math.sin(ph)) ** 4; break;
      case 'hop': st.dy -= Math.abs(Math.sin(ph / 2)) * P.h * 0.03; break;
      case 'wiggle': st.r += Math.sin(ph * 2) * 4; break;
      case 'breathe': st.s *= 1 + 0.035 * Math.sin(ph); break;
      case 'orbit': st.dx += Math.cos(ph) * P.w * 0.01; st.dy += Math.sin(ph) * P.h * 0.014; break;
      default:
    }
  }
  return st;
}

export function clipXform(c, u, P) {
  const st = animState(c, u, P);
  let x = propValue(c, 'x', u), y = propValue(c, 'y', u), s = propValue(c, 'scale', u), r = propValue(c, 'rot', u);
  const op = propValue(c, 'opacity', u);
  for (const f of c.fx || []) {
    const a = f.v ?? 1;
    if (f.type === 'shake') { x += wobble(u * 9) * P.w * 0.012 * a; y += wobble(u * 9 + 40) * P.h * 0.012 * a; r += wobble(u * 7 + 9) * 1.2 * a; }
    if (f.type === 'zoompulse') s *= 1 + 0.07 * a * (0.5 + 0.5 * Math.sin(u * PI * 4));
    if (f.type === 'drift') s *= 1 + 0.18 * a * clamp01(u / Math.max(0.1, c.dur));
  }
  return { x: x + st.dx, y: y + st.dy, s: s * st.s, r: r + st.r, op: op * st.op, blur: st.blur, wipe: st.wipe, frac: st.frac, u };
}

let mctx = null;
const measure = () => (mctx ||= document.createElement('canvas').getContext('2d'));
export const fontOf = (c, size = c.size) => `${c.italic ? 'italic ' : ''}${c.bold ? '700' : '400'} ${size}px "${c.font || 'Inter'}", sans-serif`;
const tcache = new Map();
export const clearTextCache = () => tcache.clear();

export function textLayout(c) {
  const key = [c.text, c.font, c.size, c.bold, c.italic, c.ls, c.lh, c.boxW, c.upper, c.bgOn, c.bgPad].join('|');
  const hit = tcache.get(key);
  if (hit) return hit;
  const m = measure();
  m.font = fontOf(c);
  if ('letterSpacing' in m) m.letterSpacing = `${c.ls || 0}px`;
  const raw = String(c.text ?? '');
  const txt = c.upper ? raw.toUpperCase() : raw;
  const lines = [];
  for (const para of txt.split('\n')) {
    if (!c.boxW) { lines.push(para); continue; }
    let cur = '';
    for (const word of para.split(' ')) {
      const test = cur ? `${cur} ${word}` : word;
      if (m.measureText(test).width > c.boxW && cur) { lines.push(cur); cur = word; } else cur = test;
    }
    lines.push(cur);
  }
  const widths = lines.map((l) => m.measureText(l).width);
  const tw = c.boxW || Math.max(1, ...widths);
  const lhp = c.size * (c.lh || 1.15);
  const th = lhp * lines.length;
  const pad = c.bgOn ? (c.bgPad ?? 20) : 0;
  const out = { lines, widths, tw, th, lhp, pad, w: tw + pad * 2, h: th + pad * 2 };
  if (tcache.size > 600) tcache.clear();
  tcache.set(key, out);
  return out;
}

function starPts(p, n, w, h, inner) {
  for (let i = 0; i < n * 2; i++) {
    const a = -PI / 2 + (i * PI) / n, k = i % 2 ? inner : 1;
    const X = Math.cos(a) * (w / 2) * k, Y = Math.sin(a) * (h / 2) * k;
    if (i) p.lineTo(X, Y); else p.moveTo(X, Y);
  }
  p.closePath();
}

export function shapePath(kind, w, h, o = {}) {
  const p = new Path2D();
  const x0 = -w / 2, y0 = -h / 2;
  switch (kind) {
    case 'round': case 'roundrect': {
      const r = Math.min(o.radius ?? Math.min(w, h) * 0.15, Math.min(w, h) / 2);
      if (p.roundRect) p.roundRect(x0, y0, w, h, r); else p.rect(x0, y0, w, h);
      break;
    }
    case 'ellipse': case 'circle': p.ellipse(0, 0, w / 2, h / 2, 0, 0, PI * 2); break;
    case 'triangle': p.moveTo(0, y0); p.lineTo(w / 2, h / 2); p.lineTo(x0, h / 2); p.closePath(); break;
    case 'diamond': p.moveTo(0, y0); p.lineTo(w / 2, 0); p.lineTo(0, h / 2); p.lineTo(x0, 0); p.closePath(); break;
    case 'star': starPts(p, 5, w, h, 0.45); break;
    case 'hex': for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; const X = (Math.cos(a) * w) / 2, Y = (Math.sin(a) * h) / 2; if (i) p.lineTo(X, Y); else p.moveTo(X, Y); } p.closePath(); break;
    case 'heart':
      p.moveTo(0, h * 0.45);
      p.bezierCurveTo(-w * 0.55, h * 0.05, -w * 0.5, -h * 0.5, 0, -h * 0.22);
      p.bezierCurveTo(w * 0.5, -h * 0.5, w * 0.55, h * 0.05, 0, h * 0.45);
      p.closePath();
      break;
    case 'arrow': {
      const hw = Math.min(w * 0.4, h * 1.2);
      p.moveTo(x0, -h * 0.18); p.lineTo(w / 2 - hw, -h * 0.18); p.lineTo(w / 2 - hw, y0); p.lineTo(w / 2, 0);
      p.lineTo(w / 2 - hw, h / 2); p.lineTo(w / 2 - hw, h * 0.18); p.lineTo(x0, h * 0.18); p.closePath();
      break;
    }
    case 'arch': p.moveTo(x0, h / 2); p.lineTo(x0, y0 + w / 2); p.arc(0, y0 + w / 2, w / 2, PI, 0); p.lineTo(w / 2, h / 2); p.closePath(); break;
    case 'bubble': {
      const bh = h * 0.78, r = Math.min(w, bh) * 0.2;
      if (p.roundRect) p.roundRect(x0, y0, w, bh, r); else p.rect(x0, y0, w, bh);
      p.moveTo(x0 + w * 0.18, y0 + bh - 2); p.lineTo(x0 + w * 0.12, h / 2); p.lineTo(x0 + w * 0.36, y0 + bh - 2); p.closePath();
      break;
    }
    default: p.rect(x0, y0, w, h);
  }
  return p;
}

export function visibleRect(c, w, h) {
  const cr = c.crop || {};
  const l = cr.l || 0, t = cr.t || 0, r = cr.r || 0, b = cr.b || 0;
  return { x: -w / 2 + l * w, y: -h / 2 + t * h, w: Math.max(1, w * (1 - l - r)), h: Math.max(1, h * (1 - t - b)), l, t, r, b };
}

export function clipSize(c) {
  if (c.type === 'text') { const L = textLayout(c); return { w: L.w, h: L.h, L }; }
  return { w: c.w, h: c.h };
}

export function clipBox(P, c, u) {
  const X = clipXform(c, u, P);
  const { w, h } = clipSize(c);
  const vr = c.type === 'video' || c.type === 'image' ? visibleRect(c, w, h) : { x: -w / 2, y: -h / 2, w, h };
  return { cx: X.x, cy: X.y, s: X.s, r: X.r, x: vr.x, y: vr.y, w: vr.w, h: vr.h, flipX: c.flipX, flipY: c.flipY };
}

function filterCss(c, blurPx, u) {
  const parts = [];
  const f = FILTERS[c.filter];
  if (f?.css) parts.push(f.css);
  const a = c.adj || {};
  if (a.bright) parts.push(`brightness(${1 + a.bright})`);
  if (a.contrast) parts.push(`contrast(${1 + a.contrast})`);
  if (a.sat) parts.push(`saturate(${1 + a.sat})`);
  if (a.hue) parts.push(`hue-rotate(${a.hue}deg)`);
  let blur = blurPx + (a.blur || 0);
  for (const x of c.fx || []) {
    const v = x.v ?? 1;
    if (x.type === 'blurfx') blur += 14 * v;
    if (x.type === 'invert') parts.push(`invert(${v})`);
    if (x.type === 'posterize') parts.push(`contrast(${1 + 0.9 * v}) saturate(${1 + 0.8 * v})`);
    if (x.type === 'film') parts.push(`sepia(${0.55 * v}) brightness(${1 + (rnd(Math.floor(u * 24)) - 0.5) * 0.12 * v})`);
  }
  return { css: parts.join(' '), blur };
}

const cssWithBlur = (f, k) => `${f.css}${f.blur > 0.01 ? ` blur(${(f.blur * k).toFixed(2)}px)` : ''}`.trim() || 'none';

export function makeNoise() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d'); const d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  return c;
}

function noiseFill(ctx, env, x, y, w, h, alpha, u, comp = 'overlay') {
  const n = env.noise();
  const pat = ctx.createPattern(n, 'repeat');
  if (!pat) return;
  const f = Math.floor(u * 24);
  if (pat.setTransform) pat.setTransform(new DOMMatrix().translateSelf(rnd(f) * 256, rnd(f + 7) * 256).scaleSelf(1 / Math.max(0.25, env.k), 1 / Math.max(0.25, env.k)));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.globalCompositeOperation = comp; ctx.fillStyle = pat; ctx.fillRect(x, y, w, h); ctx.restore();
}

function overlays(ctx, c, r, u, env, atop) {
  const comp = (m) => (atop ? 'source-atop' : m);
  const a = c.adj || {};
  const tint = FILTERS[c.filter]?.tint;
  const fill = (color, alpha, mode) => { ctx.save(); ctx.globalAlpha *= alpha; ctx.globalCompositeOperation = comp(mode); ctx.fillStyle = color; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore(); };
  if (tint) fill(tint[0], tint[1] * 1.6, 'soft-light');
  if (a.temp) fill(a.temp > 0 ? '#ff8a1c' : '#2a7bff', Math.abs(a.temp) * 0.35, 'soft-light');
  const vig = (v) => {
    const g = ctx.createRadialGradient(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.25, r.x + r.w / 2, r.y + r.h / 2, Math.hypot(r.w, r.h) / 2);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.85 * v})`);
    ctx.save(); ctx.globalCompositeOperation = comp('source-over'); ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore();
  };
  if (a.vignette) vig(a.vignette);
  if (a.grain) noiseFill(ctx, env, r.x, r.y, r.w, r.h, a.grain * 0.45, u, comp('overlay'));
  for (const x of c.fx || []) {
    const v = x.v ?? 1;
    if (x.type === 'vignette') vig(v);
    if (x.type === 'grain') noiseFill(ctx, env, r.x, r.y, r.w, r.h, v * 0.5, u, comp('overlay'));
    if (x.type === 'flash') { const f = Math.max(0, 1 - u / 0.45); if (f > 0) fill('#ffffff', f * v, 'source-over'); }
    if (x.type === 'strobe' && Math.floor(u * 8) % 2 === 0) fill('#ffffff', 0.7 * v, 'source-over');
    if (x.type === 'scan' || x.type === 'vhs') {
      const step = Math.max(3, r.h / 180);
      ctx.save(); ctx.globalAlpha *= (x.type === 'vhs' ? 0.18 : 0.3) * v; ctx.globalCompositeOperation = comp('source-over'); ctx.fillStyle = '#000';
      for (let yy = r.y; yy < r.y + r.h; yy += step * 2) ctx.fillRect(r.x, yy, r.w, step);
      ctx.restore();
      if (x.type === 'vhs') noiseFill(ctx, env, r.x, r.y, r.w, r.h, 0.25 * v, u, comp('overlay'));
    }
    if (x.type === 'film') {
      noiseFill(ctx, env, r.x, r.y, r.w, r.h, 0.35 * v, u, comp('overlay'));
      const f = Math.floor(u * 24);
      ctx.save(); ctx.globalCompositeOperation = comp('source-over'); ctx.strokeStyle = `rgba(255,255,240,${0.35 * v})`; ctx.lineWidth = Math.max(1, r.w / 900);
      for (let i = 0; i < 2; i++) if (rnd(f * 3 + i) > 0.55) { const xx = r.x + rnd(f * 5 + i) * r.w; ctx.beginPath(); ctx.moveTo(xx, r.y); ctx.lineTo(xx + (rnd(f + i) - 0.5) * 8, r.y + r.h); ctx.stroke(); }
      ctx.restore();
      vig(0.6 * v);
    }
  }
}

function drawMedia(ctx, src, c, w, h) {
  const iw = src.videoWidth || src.naturalWidth || src.width, ih = src.videoHeight || src.naturalHeight || src.height;
  if (!iw || !ih) return;
  const vr = visibleRect(c, w, h);
  const sx = vr.l * iw, sy = vr.t * ih, sw = iw * (1 - vr.l - vr.r), sh = ih * (1 - vr.t - vr.b);
  const mirror = (c.fx || []).some((f) => f.type === 'mirror');
  if (mirror) {
    ctx.drawImage(src, sx, sy, sw / 2, sh, vr.x, vr.y, vr.w / 2, vr.h);
    ctx.save(); ctx.translate(vr.x + vr.w, 0); ctx.scale(-1, 1);
    ctx.drawImage(src, sx, sy, sw / 2, sh, 0, vr.y, vr.w / 2, vr.h);
    ctx.restore();
  } else ctx.drawImage(src, sx, sy, sw, sh, vr.x, vr.y, vr.w, vr.h);
}

const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const splitG = (s) => (SEG ? Array.from(SEG.segment(s), (x) => x.segment) : Array.from(s));
const gcache = new Map();
const SCR = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#$%&@*+=?<>/';
const scr = (seed) => SCR[Math.floor(rnd(seed) * SCR.length) % SCR.length];

function glyphs(c, L) {
  const key = [fontOf(c), c.ls || 0, c.align || 'center', L.tw, L.th, ...L.lines].join('|');
  const hit = gcache.get(key);
  if (hit) return hit;
  const m = measure();
  m.font = fontOf(c);
  if ('letterSpacing' in m) m.letterSpacing = `${c.ls || 0}px`;
  const list = [];
  const wlen = [];
  let gi = 0, wi = 0, ln = 0;
  L.lines.forEach((line, n) => {
    const lw = L.widths[n];
    const x0 = c.align === 'left' ? -L.tw / 2 : c.align === 'right' ? L.tw / 2 - lw : -lw / 2;
    const y = -L.th / 2 + L.lhp * (n + 0.5);
    let pre = '', ws = -1;
    const close = () => {
      if (ws < 0) return;
      const a = list[ws].x, b = list[list.length - 1].x + list[list.length - 1].w;
      for (let j = ws; j < list.length; j++) list[j].wc = (a + b) / 2;
      wlen.push(list.length - ws);
      wi++; ws = -1;
    };
    let had = false;
    for (const s of splitG(line)) {
      const x = x0 + (pre ? m.measureText(pre).width : 0);
      pre += s;
      if (!s.trim()) { close(); continue; }
      if (ws < 0) ws = list.length;
      list.push({ s, x, w: x0 + m.measureText(pre).width - x, y, c: 0, wc: 0, lc: x0 + lw / 2, i: gi++, wi, ln });
      list[list.length - 1].c = list[list.length - 1].x + list[list.length - 1].w / 2;
      had = true;
    }
    close();
    if (had) ln++;
  });
  const out = { list, n: gi, nW: wi, nL: ln, wlen };
  if (gcache.size > 300) gcache.clear();
  gcache.set(key, out);
  return out;
}

function unitOf(G, g, by) {
  if (by === 'word') return [g.wi, G.nW, g.wc, g.y];
  if (by === 'line') return [g.ln, G.nL, g.lc, g.y];
  if (by === 'all') return [0, 1, 0, 0];
  return [g.i, G.n, g.c, g.y];
}

function stag(n, i, t, dur, k) {
  if (n <= 1) return clamp01(t / dur);
  const ud = dur / (1 + (n - 1) * k);
  return clamp01((t - i * k * ud) / ud);
}

const TFX = {
  fade: (s, q) => { s.op *= easeOut(q); },
  rise: (s, q, z) => { const e = easeOut(q); s.dy += (1 - e) * z * 0.8; s.op *= Math.min(1, e * 1.5); },
  drop: (s, q, z) => { s.dy -= (1 - bounce(q)) * z * 1.4; s.op *= Math.min(1, q * 4); },
  pop: (s, q) => { s.s *= Math.max(0.001, back(q)); s.op *= Math.min(1, q * 3); },
  spring: (s, q, z) => { s.dy += (1 - elastic(q)) * z * 0.9; s.op *= Math.min(1, q * 3); },
  zoom: (s, q, z) => { const e = easeOut(q); s.s *= 1 + (1 - e) * 2.4; s.op *= e; s.blur += (1 - e) * z * 0.06; },
  blur: (s, q, z) => { const e = easeOut(q); s.blur += (1 - e) * z * 0.28; s.op *= e; },
  flip: (s, q) => { s.sy *= Math.max(0.02, Math.min(1.25, back(q))); s.op *= Math.min(1, q * 3); },
  spin: (s, q) => { const e = easeOut(q); s.r -= (1 - e) * 240; s.s *= Math.max(0.02, e); s.op *= e; },
  slide: (s, q, z) => { const e = easeOut(q); s.dx -= (1 - e) * z * 1.5; s.op *= e; },
  spread: (s, q, z, f, px) => { const e = easeInOut(q); s.dx += px * (1 - e) * 1.4; s.op *= Math.min(1, q * 2); s.blur += (1 - e) * z * 0.05; },
  type: (s, q) => { if (q <= 0) s.op = 0; },
  scramble: (s, q, z, f, px, seed) => { if (q <= 0) s.op = 0; else if (q < 1) { s.ch = scr(seed * 31 + f); s.op *= 0.55 + 0.45 * q; } },
  glitch: (s, q, z, f, px, seed) => {
    if (q <= 0) { s.op = 0; return; }
    if (q >= 1) return;
    const a = 1 - q;
    s.dx += (rnd(seed * 7 + f) - 0.5) * z * 0.9 * a;
    s.dy += (rnd(seed * 3 + f) - 0.5) * z * 0.2 * a;
    s.rgb = Math.max(s.rgb, z * 0.09 * a);
    if (rnd(seed * 13 + f) < 0.45 * a) s.ch = scr(seed + f);
    if (rnd(seed + f * 3) < 0.3 * a) s.op *= 0.15;
  },
  mask: (s, q, z, f, px, seed, L) => { const e = easeOut(q); s.dy += (1 - e) * Math.max(L.lhp, z * 1.3); s.clip = true; },
};

const TLOOP = {
  wave: (s, ph, z, f, i) => { s.dy -= Math.sin(ph - i * 0.55) * z * 0.13; },
  bounce: (s, ph, z, f, i) => { s.dy -= Math.max(0, Math.sin(ph - i * 0.5)) ** 2 * z * 0.3; },
  jiggle: (s, ph, z, f, i) => { const g = Math.floor(f / 2); s.dx += (rnd(i * 7 + g) - 0.5) * z * 0.05; s.dy += (rnd(i * 11 + g) - 0.5) * z * 0.05; s.r += (rnd(i * 3 + g) - 0.5) * 9; },
  swing: (s, ph, z, f, i) => { s.r += Math.sin(ph - i * 0.5) * 12; },
  pulse: (s, ph, z, f, i) => { s.s *= 1 + 0.18 * Math.max(0, Math.sin(ph - i * 0.45)) ** 3; },
  rainbow: (s, ph, z, f, i) => { s.color = `hsl(${Math.round(((ph / (2 * PI)) * 360 + i * 30) % 360)},95%,62%)`; },
  flicker: (s, ph, z, f, i) => { const g = Math.floor(f / 2); if (rnd(i * 17 + g) > 0.9) s.op *= 0.18; },
  glitch: (s, ph, z, f, i) => {
    const g = Math.floor(f / 2);
    if (rnd(g * 3.7) < 0.3 && rnd(i * 5 + g) < 0.5) { s.dx += (rnd(i + g) - 0.5) * z * 0.3; s.rgb = Math.max(s.rgb, z * 0.06); if (rnd(i * 9 + g) < 0.2) s.ch = scr(i + g); }
  },
  shine: (s, ph, z, f, i, n) => { const pos = ((ph / (2 * PI)) % 1) * (n + 6) - 3; s.hi = Math.max(s.hi, 1 - Math.abs(i - pos) / 2.2); },
};

export function textDurs(c) {
  const D = c.dur || 1;
  let di = c.textIn?.type && TEXT_IN[c.textIn.type] ? Math.max(0.05, c.textIn.dur || 1) : 0;
  let dout = c.textOut?.type && TEXT_OUT[c.textOut.type] ? Math.max(0.05, c.textOut.dur || 1) : 0;
  if (di + dout > D) { const k = D / (di + dout); di *= k; dout *= k; }
  return { di, dout, D };
}

const NUM = /\d+(?:([ \u00a0\u202f.,])\d{3})*(?:([.,])\d+)?/;
export function countUp(text, q) {
  const m = NUM.exec(text);
  if (!m) return text;
  const raw = m[0], gsep = m[1] || '', dsep = m[2] || '';
  const cut = dsep ? raw.lastIndexOf(dsep) : -1;
  const ip = cut >= 0 ? raw.slice(0, cut) : raw, fp = cut >= 0 ? raw.slice(cut + 1) : '';
  const target = parseFloat(`${ip.replace(/\D/g, '')}${fp ? `.${fp}` : ''}`);
  if (!Number.isFinite(target)) return text;
  const [a, b] = (target * easeOut(clamp01(q))).toFixed(fp.length).split('.');
  const int = gsep ? a.replace(/\B(?=(\d{3})+(?!\d))/g, gsep) : a;
  return text.slice(0, m.index) + int + (fp ? dsep + b : '') + text.slice(m.index + raw.length);
}

function textForFrame(c, u) {
  if (c.textIn?.type !== 'count' || u == null) return c;
  const { di } = textDurs(c);
  return u < di ? { ...c, text: countUp(String(c.text ?? ''), u / di) } : c;
}

function textAnim(c, u) {
  if (u == null) return null;
  const { di, dout, D } = textDurs(c);
  const ti = di && u < di && c.textIn.type !== 'count' ? c.textIn : null;
  const to = dout && u > D - dout ? c.textOut : null;
  const tl = c.textLoop?.type && TEXT_LOOP[c.textLoop.type] ? c.textLoop : null;
  if (!ti && !to && !tl) return null;
  let plate = 1;
  if (ti && ti.type !== 'type') plate *= easeOut(clamp01(u / Math.max(0.12, di * 0.3)));
  if (to && to.type !== 'type') plate *= easeOut(clamp01((D - u) / Math.max(0.12, dout * 0.3)));
  return { ti, to, tl, di, dout, D, plate };
}

function textFill(ctx, c, L) {
  if (!c.color2) return c.color || '#ffffff';
  const g = ctx.createLinearGradient(0, -L.th / 2, 0, L.th / 2);
  g.addColorStop(0, c.color || '#ffffff'); g.addColorStop(1, c.color2);
  return g;
}

function paintText(ctx, c, txt, x, y, fill, ks) {
  ctx.save();
  if (c.glow) { ctx.shadowColor = c.shadowColor || '#ffffff'; ctx.shadowBlur = c.glow * ks; }
  else if (c.shadow) { ctx.shadowColor = c.shadowColor || 'rgba(0,0,0,0.55)'; ctx.shadowBlur = c.size * 0.14 * ks; ctx.shadowOffsetY = c.size * 0.05 * ks; }
  if (c.stroke && c.strokeW) { ctx.lineJoin = 'round'; ctx.lineWidth = c.strokeW * 2; ctx.strokeStyle = c.stroke; ctx.strokeText(txt, x, y); ctx.shadowColor = 'rgba(0,0,0,0)'; }
  ctx.fillStyle = fill;
  ctx.fillText(txt, x, y);
  if (c.glow) { ctx.shadowBlur = c.glow * ks * 0.5; ctx.fillText(txt, x, y); }
  ctx.restore();
}

function drawGlyphs(ctx, c, L, ks, u, A, fill) {
  const G = glyphs(c, L);
  if (!G.n) return;
  const z = c.size || 40, f = Math.floor(u * 24);
  const base = ctx.filter && ctx.filter !== 'none' ? ctx.filter : '';
  const layers = [];
  const add = (spec, meta, t, dur, out) => {
    const m = meta[spec.type];
    if (!m) return;
    const fn = TFX[m.fx || spec.type];
    if (fn) layers.push({ kind: 'anim', fn, by: spec.by || m.by || 'letter', k: m.k ?? (spec.by === 'word' || m.by === 'word' ? 0.45 : 0.3), t, dur, rev: out && !m.fwd, type: spec.type });
  };
  if (A.ti) add(A.ti, TEXT_IN, u, A.di, false);
  if (A.to) add(A.to, TEXT_OUT, A.D - u, A.dout, true);
  let kar = -1;
  if (A.tl) {
    const per = Math.max(0.1, A.tl.period || 1.6);
    if (A.tl.type === 'karaoke') {
      const total = G.wlen.reduce((a, b) => a + b + 1, 0);
      let acc = 0;
      const at = clamp01(u / Math.max(0.1, A.D)) * total;
      kar = G.wlen.findIndex((w) => { acc += w + 1; return at < acc; });
      if (kar < 0) kar = G.nW - 1;
    } else {
      const fn = TLOOP[A.tl.type];
      if (fn) layers.push({ kind: 'loop', fn, by: A.tl.by || TEXT_LOOP[A.tl.type]?.by || 'letter', ph: (u / per) * PI * 2 });
    }
  }
  const hl = c.hl || '#FFD400';
  let cur = null;
  for (const g of G.list) {
    const st = { op: 1, blur: 0, color: null, ch: null, rgb: 0, hi: 0, clip: false };
    const xf = [];
    for (const Ly of layers) {
      const [idx, n, px, py] = unitOf(G, g, Ly.by);
      const s = { dx: 0, dy: 0, s: 1, sy: 1, r: 0, op: 1, blur: 0, color: null, ch: null, rgb: 0, hi: 0, clip: false };
      if (Ly.kind === 'anim') {
        const i2 = Ly.rev ? n - 1 - idx : idx;
        const q = stag(n, i2, Ly.t, Ly.dur, Ly.k);
        Ly.fn(s, q, z, f, px, g.i + 1, L);
        if (Ly.type === 'type' && s.op > 0 && (!cur || g.i > cur.i)) cur = g;
      } else Ly.fn(s, Ly.ph, z, f, idx, n);
      st.op *= s.op; st.blur += s.blur; st.rgb = Math.max(st.rgb, s.rgb); st.hi = Math.max(st.hi, s.hi); st.clip ||= s.clip;
      if (s.color) st.color = s.color;
      if (s.ch) st.ch = s.ch;
      if (s.dx || s.dy || s.s !== 1 || s.sy !== 1 || s.r) xf.push({ px, py, dx: s.dx, dy: s.dy, s: s.s, sy: s.sy, r: s.r });
    }
    if (kar >= 0) {
      if (g.wi === kar) { st.color = hl; xf.push({ px: g.wc, py: g.y, dx: 0, dy: -z * 0.04, s: 1.1, sy: 1, r: 0 }); }
    }
    if (st.op <= 0.003) continue;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, st.op);
    if (st.clip) { const hh = Math.max(L.lhp, z * 1.3); ctx.beginPath(); ctx.rect(-L.tw / 2 - z * 3, g.y - hh / 2, L.tw + z * 6, hh); ctx.clip(); }
    for (const T of xf) {
      ctx.translate(T.px + T.dx, T.py + T.dy);
      if (T.r) ctx.rotate((T.r * PI) / 180);
      if (T.s !== 1 || T.sy !== 1) ctx.scale(T.s, T.s * T.sy);
      ctx.translate(-T.px, -T.py);
    }
    if (st.blur > 0.05) ctx.filter = `${base} blur(${(st.blur * ks).toFixed(2)}px)`.trim();
    const ch = st.ch || g.s;
    if (st.rgb > 0.3) {
      ctx.save(); ctx.globalAlpha *= 0.85;
      ctx.fillStyle = '#ff2a6d'; ctx.fillText(ch, g.x - st.rgb, g.y);
      ctx.fillStyle = '#19e6ff'; ctx.fillText(ch, g.x + st.rgb, g.y);
      ctx.restore();
    }
    paintText(ctx, c, ch, g.x, g.y, st.color || fill, ks);
    if (st.hi > 0.01) { ctx.save(); ctx.globalAlpha *= Math.min(1, st.hi) * 0.85; ctx.fillStyle = '#ffffff'; ctx.fillText(ch, g.x, g.y); ctx.restore(); }
    ctx.restore();
  }
  const typing = layers.find((l) => l.kind === 'anim' && l.type === 'type');
  if (typing) {
    const at = cur ? { x: cur.x + cur.w + z * 0.05, y: cur.y } : (() => { const g0 = G.list[0]; return { x: g0.x, y: g0.y }; })();
    const done = cur && cur.i === G.n - 1;
    if (!done || Math.floor(u * 2.6) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = typeof fill === 'string' ? fill : (c.color || '#ffffff');
      ctx.fillRect(at.x, at.y - z * 0.45, Math.max(1.5, z * 0.07), z * 0.9);
      ctx.restore();
    }
  }
}

function drawText(ctx, c, L, frac, ks, u) {
  ctx.font = fontOf(c);
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${c.ls || 0}px`;
  ctx.textBaseline = 'middle';
  const A = textAnim(c, u);
  if (c.bgOn && (!A || A.plate > 0.002)) {
    ctx.save();
    if (A) ctx.globalAlpha *= A.plate;
    ctx.fillStyle = c.bgColor || '#0B7CFC';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-L.w / 2, -L.h / 2, L.w, L.h, Math.min(c.bgRadius ?? 12, L.h / 2)); else ctx.rect(-L.w / 2, -L.h / 2, L.w, L.h);
    ctx.fill();
    ctx.restore();
  }
  const fill = textFill(ctx, c, L);
  if (A) {
    ctx.textAlign = 'left';
    drawGlyphs(ctx, c, L, ks, u, A, fill);
    return;
  }
  let left = frac < 1 ? Math.round(L.lines.join('').length * frac) : Infinity;
  ctx.textAlign = c.align || 'center';
  const x = c.align === 'left' ? -L.tw / 2 : c.align === 'right' ? L.tw / 2 : 0;
  L.lines.forEach((line, i) => {
    let txt = line;
    if (left !== Infinity) { txt = line.slice(0, Math.max(0, left)); left -= line.length; }
    if (!txt) return;
    paintText(ctx, c, txt, x, -L.th / 2 + L.lhp * (i + 0.5), fill, ks);
  });
}

function drawShape(ctx, c, w, h, ks) {
  const path = shapePath(c.shape || 'rect', w, h, { radius: c.radius });
  if (c.fill2) {
    const a = ((c.gradAngle || 0) * PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    const len = Math.abs((w / 2) * dx) + Math.abs((h / 2) * dy);
    const g = ctx.createLinearGradient(-dx * len, -dy * len, dx * len, dy * len);
    g.addColorStop(0, c.fill || '#0B7CFC'); g.addColorStop(1, c.fill2);
    ctx.fillStyle = g;
  } else ctx.fillStyle = c.fill || '#0B7CFC';
  ctx.save();
  if (c.shadow) { ctx.shadowColor = c.shadowColor || 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24 * ks; ctx.shadowOffsetY = 8 * ks; }
  ctx.fill(path);
  ctx.restore();
  if (c.outline && c.outlineW) { ctx.lineWidth = c.outlineW; ctx.strokeStyle = c.outline; ctx.lineJoin = 'round'; ctx.stroke(path); }
}

function contentPath(c, w, h, wipe) {
  const vr = c.type === 'video' || c.type === 'image' ? visibleRect(c, w, h) : { x: -w / 2, y: -h / 2, w, h };
  const masked = c.mask && c.mask !== 'none';
  if (!masked && wipe >= 1) return null;
  const p = new Path2D();
  if (masked) p.addPath(shapePath(c.mask, vr.w, vr.h), new DOMMatrix().translateSelf(vr.x + vr.w / 2, vr.y + vr.h / 2));
  else p.rect(vr.x, vr.y, vr.w, vr.h);
  if (wipe < 1) { const q = new Path2D(); q.rect(vr.x, vr.y - 2, vr.w * wipe, vr.h + 4); return { p, q }; }
  return { p };
}

function channel(env, L, color, key) {
  const C = env.buf(key, L.width, L.height), x = C.ctx;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, L.width, L.height);
  x.drawImage(L, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, L.width, L.height);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(L, 0, 0);
  x.globalCompositeOperation = 'source-over';
  return C.canvas;
}

function rgbSplit(env, L, off, key = 'fx') {
  const r = channel(env, L, '#ff0000', 'chR'), g = channel(env, L, '#00ff00', 'chG'), b = channel(env, L, '#0000ff', 'chB');
  const O = env.buf(key, L.width, L.height), x = O.ctx;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, L.width, L.height);
  x.globalCompositeOperation = 'lighter';
  x.drawImage(r, -off, 0); x.drawImage(g, 0, 0); x.drawImage(b, off, 0);
  x.globalCompositeOperation = 'source-over';
  return O.canvas;
}

function sliceShift(canvas, u, amount) {
  const x = canvas.getContext('2d');
  const f = Math.floor(u * 15);
  const n = 7;
  for (let i = 0; i < n; i++) {
    if (rnd(f * 11 + i) > 0.6) continue;
    const y = rnd(f * 3 + i * 17) * canvas.height, hh = Math.max(2, rnd(f + i * 5) * canvas.height * 0.12);
    const dx = (rnd(f * 7 + i) - 0.5) * canvas.width * 0.12 * amount;
    x.drawImage(canvas, 0, y, canvas.width, hh, dx, y, canvas.width, hh);
  }
}

function layerFx(env, L, c, u, scale) {
  let cur = L;
  for (const f of c.fx || []) {
    const v = f.v ?? 1;
    if (f.type === 'rgb') cur = rgbSplit(env, cur, Math.max(1, 10 * v * scale), cur === L ? 'fxA' : cur === env.buf('fxA', 1, 1).canvas ? 'fxB' : 'fxA');
    if (f.type === 'vhs') { cur = rgbSplit(env, cur, Math.max(1, 4 * v * scale), 'fxV'); }
    if (f.type === 'glitch') {
      const fr = Math.floor(u * 15);
      if (rnd(fr * 13) < 0.55 * v + 0.15) { cur = rgbSplit(env, cur, Math.max(1, 14 * v * scale * rnd(fr)), 'fxG'); sliceShift(cur, u, v); }
    }
    if (f.type === 'pixelate') {
      const block = Math.max(2, 26 * v * scale);
      const sw = Math.max(1, Math.round(cur.width / block)), sh = Math.max(1, Math.round(cur.height / block));
      const S = env.buf('pixS', sw, sh), O = env.buf('pixO', cur.width, cur.height);
      S.ctx.setTransform(1, 0, 0, 1, 0, 0); S.ctx.clearRect(0, 0, S.canvas.width, S.canvas.height); S.ctx.drawImage(cur, 0, 0, sw, sh);
      O.ctx.setTransform(1, 0, 0, 1, 0, 0); O.ctx.clearRect(0, 0, O.canvas.width, O.canvas.height); O.ctx.imageSmoothingEnabled = false;
      O.ctx.drawImage(S.canvas, 0, 0, sw, sh, 0, 0, cur.width, cur.height); O.ctx.imageSmoothingEnabled = true;
      cur = O.canvas;
    }
  }
  return cur;
}

function chromaKey(canvas, ch) {
  const x = canvas.getContext('2d', { willReadFrequently: true });
  const img = x.getImageData(0, 0, canvas.width, canvas.height); const d = img.data;
  const hex = (ch.color || '#00ff00').replace('#', '');
  const kr = parseInt(hex.slice(0, 2), 16), kg = parseInt(hex.slice(2, 4), 16), kb = parseInt(hex.slice(4, 6), 16);
  const kcb = -0.169 * kr - 0.331 * kg + 0.5 * kb, kcr = 0.5 * kr - 0.419 * kg - 0.081 * kb;
  const tol = (ch.tol ?? 0.3) * 180, soft = Math.max(1, (ch.soft ?? 0.1) * 180);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const cb = -0.169 * r - 0.331 * g + 0.5 * b, cr = 0.5 * r - 0.419 * g - 0.081 * b;
    const dist = Math.hypot(cb - kcb, cr - kcr);
    if (dist < tol) d[i + 3] = 0;
    else if (dist < tol + soft) {
      const a = (dist - tol) / soft;
      d[i + 3] *= a;
      if (ch.spill !== false) { const avg = (r + b) / 2; if (g > avg) d[i + 1] = avg + (g - avg) * a; }
    }
  }
  x.putImageData(img, 0, 0);
}

const overlayFx = new Set(['vignette', 'grain', 'flash', 'strobe', 'scan', 'film', 'vhs']);
const needsOverlay = (c) => !!(FILTERS[c.filter]?.tint || c.adj?.temp || c.adj?.vignette || c.adj?.grain || (c.fx || []).some((f) => overlayFx.has(f.type)));

export function drawClip(ctx, P, c, u, env, extra = {}) {
  if (c.type === 'adjust') { drawAdjust(ctx, P, c, u, env, extra); return; }
  if (c.type === 'audio') return;
  const X = clipXform(c, u, P);
  const op = X.op * (extra.op ?? 1);
  if (op <= 0.002) return;
  let src = null;
  if (c.type === 'video') src = env.frame(c, srcTime(c, u));
  else if (c.type === 'image') src = env.image(c.mediaId);
  if ((c.type === 'video' || c.type === 'image') && !src) return;
  if (c.bgFill?.type && (c.type === 'video' || c.type === 'image')) drawBgFill(ctx, P, c, src, env, op, extra);
  const size = clipSize(c);
  const w = size.w, h = size.h;
  const s = X.s * (extra.s ?? 1);
  const ks = env.k * Math.abs(s);
  const glow = (c.fx || []).find((f) => f.type === 'glow');
  const lfx = (c.fx || []).some((f) => FX[f.type]?.layer);
  const useLayer = lfx || c.chroma?.on || (needsOverlay(c) && c.type !== 'video');
  const f = filterCss(c, X.blur + (extra.blur || 0), u);
  ctx.save();
  ctx.translate(X.x + (extra.dx || 0), X.y + (extra.dy || 0));
  ctx.rotate(((X.r + (extra.r || 0)) * PI) / 180);
  ctx.scale(s * (c.flipX ? -1 : 1), s * (c.flipY ? -1 : 1));
  ctx.globalAlpha *= op;
  ctx.globalCompositeOperation = extra.comp || c.blend || 'source-over';
  const cp = contentPath(c, w, h, X.wipe);
  const r = c.type === 'video' || c.type === 'image' ? visibleRect(c, w, h) : { x: -w / 2, y: -h / 2, w, h };
  if (useLayer) {
    const lw = Math.max(1, Math.min(4096, Math.ceil(w * ks))), lh = Math.max(1, Math.min(4096, Math.ceil(h * ks)));
    const L = env.buf('layer', lw, lh), lx = L.ctx;
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
    lx.clearRect(0, 0, L.canvas.width, L.canvas.height);
    lx.setTransform(lw / w, 0, 0, lh / h, lw / 2, lh / 2);
    if (cp) { lx.save(); lx.clip(cp.p); if (cp.q) lx.clip(cp.q); }
    drawBody(lx, c, src, w, h, X, ks);
    if (cp) lx.restore();
    if (c.chroma?.on && (c.type === 'video' || c.type === 'image')) chromaKey(L.canvas, c.chroma);
    overlays(lx, c, r, u, env, true);
    lx.setTransform(1, 0, 0, 1, 0, 0);
    const out = layerFx(env, L.canvas, c, u, ks / Math.max(0.01, env.k));
    ctx.filter = cssWithBlur(f, env.k);
    ctx.drawImage(out, 0, 0, lw, lh, -w / 2, -h / 2, w, h);
    if (glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55 * (glow.v ?? 1); ctx.filter = `blur(${(18 * env.k).toFixed(1)}px)`; ctx.drawImage(out, 0, 0, lw, lh, -w / 2, -h / 2, w, h); }
    ctx.filter = 'none';
  } else {
    if (cp) { ctx.clip(cp.p); if (cp.q) ctx.clip(cp.q); }
    ctx.filter = cssWithBlur(f, env.k);
    drawBody(ctx, c, src, w, h, X, ks);
    if (glow) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55 * (glow.v ?? 1);
      ctx.filter = `${cssWithBlur(f, env.k).replace('none', '')} blur(${(18 * env.k).toFixed(1)}px)`.trim();
      drawBody(ctx, c, src, w, h, X, ks);
      ctx.restore();
    }
    ctx.filter = 'none';
    if (c.type === 'video') overlays(ctx, c, r, u, env, false);
  }
  ctx.restore();
}

function drawBgFill(ctx, P, c, src, env, op, extra) {
  const f = c.bgFill;
  ctx.save();
  ctx.globalAlpha *= op;
  ctx.translate(extra.dx || 0, extra.dy || 0);
  if (f.type === 'color') { ctx.fillStyle = f.color || '#000000'; ctx.fillRect(0, 0, P.w, P.h); ctx.restore(); return; }
  const iw = src.videoWidth || src.naturalWidth || src.width, ih = src.videoHeight || src.naturalHeight || src.height;
  if (iw && ih) {
    const k = Math.max(P.w / iw, P.h / ih) * 1.12, w = iw * k, h = ih * k;
    const v = f.v ?? 0.5;
    ctx.filter = `blur(${(8 + v * 60) * env.k}px) brightness(${f.type === 'dark' ? 0.55 : 0.9}) saturate(1.15)`;
    ctx.drawImage(src, (P.w - w) / 2, (P.h - h) / 2, w, h);
    ctx.filter = 'none';
  }
  ctx.restore();
}

function drawBody(ctx, c, src, w, h, X, ks) {
  if (c.type === 'video' || c.type === 'image') drawMedia(ctx, src, c, w, h);
  else if (c.type === 'text') { const t = textForFrame(c, X.u); drawText(ctx, t, textLayout(t), X.frac, ks, X.u); }
  else if (c.type === 'shape') drawShape(ctx, c, w, h, ks);
}

function drawAdjust(ctx, P, c, u, env, extra) {
  const X = clipXform(c, u, P);
  const op = X.op * (extra.op ?? 1);
  if (op <= 0.002) return;
  const cv = ctx.canvas;
  const T = env.buf('adj', cv.width, cv.height);
  T.ctx.setTransform(1, 0, 0, 1, 0, 0); T.ctx.globalAlpha = 1; T.ctx.globalCompositeOperation = 'copy'; T.ctx.filter = 'none';
  T.ctx.drawImage(cv, 0, 0); T.ctx.globalCompositeOperation = 'source-over';
  const out = layerFx(env, T.canvas, c, u, 1);
  const f = filterCss(c, X.blur, u);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = op;
  const s = X.s, cx = cv.width / 2, cy = cv.height / 2;
  const dx = (X.x - P.w / 2) * env.k, dy = (X.y - P.h / 2) * env.k;
  ctx.translate(cx + dx, cy + dy); ctx.rotate((X.r * PI) / 180); ctx.scale(s, s); ctx.translate(-cx, -cy);
  ctx.filter = cssWithBlur(f, env.k);
  ctx.drawImage(out, 0, 0);
  ctx.filter = 'none';
  ctx.restore();
  ctx.save();
  ctx.setTransform(env.k, 0, 0, env.k, 0, 0);
  ctx.globalAlpha = op;
  overlays(ctx, c, { x: 0, y: 0, w: P.w, h: P.h }, u, env, false);
  ctx.restore();
}

function drawTransition(ctx, P, env, type, pr, a, b, t) {
  const W = P.w, H = P.h, e = easeInOut(clamp01(pr));
  const cv = ctx.canvas;
  const T = env.buf('trans', cv.width, cv.height), x = T.ctx;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  x.clearRect(0, 0, cv.width, cv.height);
  x.setTransform(env.k, 0, 0, env.k, 0, 0);
  const A = (o = {}) => { if (a) drawClip(x, P, a, t - a.start, env, o); };
  const B = (o = {}) => drawClip(x, P, b, t - b.start, env, o);
  const clipDraw = (path, fn) => { x.save(); x.clip(path); fn(); x.restore(); };
  const rect = (rx, ry, rw, rh) => { const p = new Path2D(); p.rect(rx, ry, rw, rh); return p; };
  switch (type) {
    case 'black': case 'white':
      if (pr < 0.5) A(); else B();
      x.save(); x.globalAlpha = 1 - Math.abs(2 * pr - 1); x.fillStyle = type === 'black' ? '#000000' : '#ffffff'; x.fillRect(0, 0, W, H); x.restore();
      break;
    case 'flash':
      A({ op: 1 - e }); B({ op: e, comp: 'lighter' });
      x.save(); x.globalAlpha = (1 - Math.abs(2 * pr - 1)) * 0.9; x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.restore();
      break;
    case 'wipeL': A(); clipDraw(rect(0, 0, W * e, H), () => B()); break;
    case 'wipeR': A(); clipDraw(rect(W * (1 - e), 0, W * e, H), () => B()); break;
    case 'wipeU': A(); clipDraw(rect(0, H * (1 - e), W, H * e), () => B()); break;
    case 'wipeD': A(); clipDraw(rect(0, 0, W, H * e), () => B()); break;
    case 'slideL': A(); B({ dx: (1 - e) * W }); break;
    case 'slideR': A(); B({ dx: -(1 - e) * W }); break;
    case 'push': A({ dx: -e * W }); B({ dx: (1 - e) * W }); break;
    case 'pushU': A({ dy: -e * H }); B({ dy: (1 - e) * H }); break;
    case 'zoom': A({ s: 1 + e * 0.6, op: 1 - e }); B({ op: e, comp: 'lighter', s: 1.25 - 0.25 * e }); break;
    case 'zoomOut': A({ s: 1 - e * 0.35, op: 1 - e }); B({ op: e, comp: 'lighter', s: 0.7 + 0.3 * e }); break;
    case 'blur': A({ op: 1 - e, blur: e * 40 }); B({ op: e, comp: 'lighter', blur: (1 - e) * 40 }); break;
    case 'circle': { A(); const p = new Path2D(); p.arc(W / 2, H / 2, (e * Math.hypot(W, H)) / 2, 0, PI * 2); clipDraw(p, () => B()); break; }
    case 'diamond': { A(); const p = new Path2D(); const r = e * (W + H) / 2; p.moveTo(W / 2, H / 2 - r); p.lineTo(W / 2 + r, H / 2); p.lineTo(W / 2, H / 2 + r); p.lineTo(W / 2 - r, H / 2); p.closePath(); clipDraw(p, () => B()); break; }
    case 'spin': A({ r: e * 120, s: 1 - 0.6 * e, op: 1 - e }); B({ r: -(1 - e) * 120, s: 0.4 + 0.6 * e, op: e, comp: 'lighter' }); break;
    case 'bars': {
      A();
      const n = 8, bw = W / n, p = new Path2D();
      for (let i = 0; i < n; i++) { const k = clamp01(e * 1.6 - (i / n) * 0.6); p.rect(i * bw, 0, bw + 1, H * k); }
      clipDraw(p, () => B());
      break;
    }
    case 'glitch': {
      if (pr < 0.5) A(); else B();
      const amt = 1 - Math.abs(2 * pr - 1);
      x.setTransform(1, 0, 0, 1, 0, 0);
      sliceShift(T.canvas, t * 2, amt * 1.5);
      break;
    }
    default: A({ op: 1 - e }); B({ op: e, comp: 'lighter' });
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.drawImage(T.canvas, 0, 0);
  ctx.restore();
}

export function transitionAt(tr, t) {
  for (const b of tr.clips) {
    const d = b.trans && b.trans.type && b.trans.type !== 'none' ? Math.max(0.05, b.trans.dur || 0.6) : 0;
    if (d && t >= b.start - d / 2 && t < b.start + d / 2) {
      const a = prevAdjacent(tr, b);
      if (!a && t < b.start) continue;
      return { a, b, d, pr: a ? (t - (b.start - d / 2)) / d : (t - b.start) / (d / 2) };
    }
  }
  return null;
}

export function activeClip(tr, t) {
  return tr.clips.find((c) => t >= c.start && t < clipEnd(c)) || null;
}

function drawTrack(ctx, P, tr, t, env) {
  const tx = transitionAt(tr, t);
  if (tx) { drawTransition(ctx, P, env, tx.b.trans.type, tx.pr, tx.a, tx.b, t); return; }
  const c = activeClip(tr, t);
  if (c) drawClip(ctx, P, c, t - c.start, env);
}

export function drawFrame(ctx, P, tl, t, env) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = P.bg || '#000000'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  ctx.setTransform(env.k, 0, 0, env.k, 0, 0);
  const vis = tl.tracks.filter((tr) => tr.kind === 'v' && !tr.hidden);
  for (let i = vis.length - 1; i >= 0; i--) drawTrack(ctx, P, vis[i], t, env);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function framesNeeded(tl, t) {
  const out = [];
  for (const tr of tl.tracks) {
    if (tr.kind !== 'v' || tr.hidden) continue;
    const tx = transitionAt(tr, t);
    const list = tx ? [tx.a, tx.b].filter(Boolean) : [activeClip(tr, t)].filter(Boolean);
    for (const c of list) if (c.type === 'video') out.push([c, srcTime(c, t - c.start)]);
  }
  return out;
}

export function makeBuffers() {
  const map = new Map();
  return (name, w, h) => {
    let b = map.get(name);
    if (!b) {
      const canvas = document.createElement('canvas');
      b = { canvas, ctx: canvas.getContext('2d', { willReadFrequently: name === 'layer' }) };
      map.set(name, b);
    }
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    if (b.canvas.width !== w || b.canvas.height !== h) { b.canvas.width = w; b.canvas.height = h; }
    return b;
  };
}

export function hitTest(P, tl, t, px, py) {
  const vis = tl.tracks.filter((tr) => tr.kind === 'v' && !tr.hidden && !tr.locked);
  for (const tr of vis) {
    const c = activeClip(tr, t);
    if (!c || c.type === 'adjust') continue;
    const b = clipBox(P, c, t - c.start);
    const rad = (-b.r * PI) / 180;
    const dx = px - b.cx, dy = py - b.cy;
    let lx = (dx * Math.cos(rad) - dy * Math.sin(rad)) / b.s, ly = (dx * Math.sin(rad) + dy * Math.cos(rad)) / b.s;
    if (b.flipX) lx = -lx;
    if (b.flipY) ly = -ly;
    if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return c;
  }
  return null;
}

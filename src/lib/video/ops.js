// Если крадёте, то крадите ради реально хороших людей
import { uid } from '../util.js';
import {
  EPS, clipEnd, findClip, makeClip, mediaClip, newTrack, overlaps, placeClip, removeClip, rippleDelete, sortTrack, splitClip, tlOf, trackFits,
} from './model.js';
import { LAYOUTS, SHAPE_PRESETS, TEXT_PRESETS, WORD_STICKERS } from './presets.js';

export function pickTrack(tl, c) {
  const ok = tl.tracks.filter((t) => trackFits(t, c) && !t.locked && !overlaps(t, c.start, c.dur, c.id));
  if (!ok.length) return null;
  return c.type === 'video' || c.type === 'image' ? ok[ok.length - 1].id : ok[0].id;
}

export function insertClip(P, c, trackId) {
  const tl = tlOf(P);
  const tr = placeClip(tl, c, trackId ?? pickTrack(tl, c), c.start);
  return tr;
}

export function addMedia(P, m, t, trackId) {
  const c = mediaClip(m, P, t);
  insertClip(P, c, trackId);
  return c;
}

export function addText(P, key, t) {
  const pr = TEXT_PRESETS.find((x) => x.key === key) || TEXT_PRESETS[0];
  const c = makeClip('text', P, { animIn: { type: 'fade', dur: 0.4 }, animOut: { type: 'fade', dur: 0.4 }, ...structuredClone(pr.o), name: pr.label, start: t, dur: pr.dur || 4 });
  const k = Math.min(P.w, P.h) / 1080;
  c.size = Math.round(c.size * k);
  for (const f of ['bgPad', 'bgRadius', 'strokeW', 'glow', 'ls']) if (c[f]) c[f] = Math.round(c[f] * k * 10) / 10;
  if (pr.x != null) c.x = P.w * pr.x;
  if (pr.y != null) c.y = P.h * pr.y;
  if (pr.key === 'lower' || pr.key === 'tag' || pr.key === 'breaking') { c.x = Math.max(c.x, P.w * 0.08); }
  insertClip(P, c);
  return c;
}

export function addShape(P, key, t) {
  const pr = SHAPE_PRESETS.find((x) => x.key === key) || SHAPE_PRESETS[0];
  const { yk, ...o } = structuredClone(pr.o);
  const c = makeClip('shape', P, { ...o, name: pr.label, start: t, dur: 4 });
  if (o.w >= 1900) c.w = P.w;
  else { const k = Math.min(P.w, P.h) / 1080; c.w = o.w * k; c.h = o.h * k; }
  if (yk != null) c.y = P.h * yk;
  if (key === 'shade') { c.h = P.h * 0.5; c.y = P.h * 0.75; }
  if (key === 'bar') { c.h = Math.min(P.w, P.h) * 0.13; c.y = P.h * 0.86; }
  insertClip(P, c);
  return c;
}

export function addAdjust(P, t) {
  const c = makeClip('adjust', P, { name: 'Корректирующий слой', start: t, dur: 5, filter: 'cinema' });
  const tl = tlOf(P);
  const tr = newTrack('v', 'Коррекция');
  tl.tracks.splice(0, 0, tr);
  tr.clips.push(c);
  return c;
}

export function splitAt(P, ids, t) {
  const tl = tlOf(P);
  let list = ids?.length ? ids : [];
  if (!list.length) for (const tr of tl.tracks) if (!tr.locked) for (const c of tr.clips) if (t > c.start + EPS && t < clipEnd(c) - EPS) list.push(c.id);
  const made = [];
  for (const id of list) {
    const f = findClip(tl, id);
    if (!f || f.tr.locked) continue;
    const b = splitClip(tl, id, t);
    if (b) made.push(b.id);
  }
  return made;
}

export function deleteClips(P, ids, ripple = false) {
  const tl = tlOf(P);
  for (const id of ids) {
    const f = findClip(tl, id);
    if (!f || f.tr.locked) continue;
    if (ripple) rippleDelete(tl, id); else removeClip(tl, id);
  }
}

export function duplicateClips(P, ids) {
  const tl = tlOf(P);
  const out = [];
  for (const id of ids) {
    const f = findClip(tl, id);
    if (!f) continue;
    const c = { ...structuredClone(f.c), id: uid(), start: clipEnd(f.c) };
    if (overlaps(f.tr, c.start, c.dur, c.id)) placeClip(tl, c, null, c.start); else { f.tr.clips.push(c); sortTrack(f.tr); }
    out.push(c.id);
  }
  return out;
}

export function copyClips(P, ids) {
  const tl = tlOf(P);
  const list = ids.map((id) => findClip(tl, id)).filter(Boolean);
  if (!list.length) return null;
  const t0 = Math.min(...list.map((f) => f.c.start));
  return list.map((f) => ({ clip: structuredClone(f.c), off: f.c.start - t0, track: f.tr.id }));
}

export function pasteClips(P, data, t) {
  const tl = tlOf(P);
  const out = [];
  for (const d of data || []) {
    const c = { ...structuredClone(d.clip), id: uid(), start: t + d.off };
    const tr = tl.tracks.find((x) => x.id === d.track);
    if (tr && trackFits(tr, c) && !tr.locked && !overlaps(tr, c.start, c.dur, c.id)) { tr.clips.push(c); sortTrack(tr); } else placeClip(tl, c, pickTrack(tl, c), c.start);
    out.push(c.id);
  }
  return out;
}

export function detachAudio(P, id) {
  const tl = tlOf(P);
  const f = findClip(tl, id);
  if (!f || f.c.type !== 'video') return null;
  const v = f.c;
  const a = makeClip('audio', P, {
    mediaId: v.mediaId, name: `${v.name || 'Видео'} — звук`, start: v.start, dur: v.dur, in: v.in, speed: v.speed, reverse: v.reverse, keepPitch: v.keepPitch,
    volume: v.volume, fadeIn: v.fadeIn, fadeOut: v.fadeOut, voice: v.voice, kf: v.kf?.volume ? { volume: structuredClone(v.kf.volume) } : {},
  });
  v.mute = true;
  placeClip(tl, a, pickTrack(tl, a), a.start);
  return a;
}

export function insertGap(tr, t, d) {
  for (const c of tr.clips) if (c.start >= t - EPS) c.start += d;
}

export function insertFreeze(P, id, t, media, dur = 2) {
  const tl = tlOf(P);
  const f = findClip(tl, id);
  if (!f) return null;
  const { tr, c } = f;
  if (t > c.start + 0.05 && t < clipEnd(c) - 0.05) splitClip(tl, id, t);
  const at = t <= c.start + 0.05 ? c.start : t >= clipEnd(c) - 0.05 ? clipEnd(c) : t;
  insertGap(tr, at, dur);
  const img = makeClip('image', P, {
    mediaId: media.id, name: 'Стоп-кадр', start: at, dur, x: c.x, y: c.y, w: c.w, h: c.h, scale: c.scale, rot: c.rot,
    flipX: c.flipX, flipY: c.flipY, crop: structuredClone(c.crop), filter: c.filter, adj: structuredClone(c.adj), mask: c.mask, blend: c.blend, opacity: c.opacity,
  });
  tr.clips.push(img); sortTrack(tr);
  return img;
}

export function addTrack(P, kind) {
  const tl = tlOf(P);
  const n = tl.tracks.filter((t) => t.kind === kind).length + 1;
  const tr = newTrack(kind, kind === 'a' ? `Аудио ${n}` : `Видео ${n}`);
  if (kind === 'a') tl.tracks.push(tr);
  else { const i = tl.tracks.findIndex((t) => t.kind === 'v'); tl.tracks.splice(Math.max(0, i), 0, tr); }
  return tr;
}

export function deleteTrack(P, id) {
  const tl = tlOf(P);
  const tr = tl.tracks.find((t) => t.id === id);
  if (!tr) return;
  if (tl.tracks.filter((t) => t.kind === tr.kind).length <= 1) { tr.clips = []; return; }
  tl.tracks = tl.tracks.filter((t) => t.id !== id);
}

export function moveTrack(P, id, dir) {
  const tl = tlOf(P);
  const i = tl.tracks.findIndex((t) => t.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= tl.tracks.length || tl.tracks[j].kind !== tl.tracks[i].kind) return;
  [tl.tracks[i], tl.tracks[j]] = [tl.tracks[j], tl.tracks[i]];
}

export function resolveOverlap(P, id) {
  const tl = tlOf(P);
  const f = findClip(tl, id);
  if (!f) return;
  if (!overlaps(f.tr, f.c.start, f.c.dur, f.c.id)) return;
  f.tr.clips = f.tr.clips.filter((x) => x.id !== id);
  const i = tl.tracks.indexOf(f.tr);
  const nt = newTrack(f.tr.kind, `${f.tr.kind === 'a' ? 'Аудио' : 'Видео'} ${tl.tracks.filter((t) => t.kind === f.tr.kind).length + 1}`);
  tl.tracks.splice(f.tr.kind === 'a' ? i + 1 : i, 0, nt);
  nt.clips.push(f.c);
}

export function pruneEmptyTracks(P) {
  const tl = tlOf(P);
  const out = [];
  for (const t of tl.tracks) {
    const rest = tl.tracks.filter((x) => x.kind === t.kind && x !== t && (x.clips.length || out.includes(x)));
    if (t.clips.length || !rest.length) out.push(t);
  }
  tl.tracks = out;
}

export function selectAll(P) {
  return tlOf(P).tracks.flatMap((t) => (t.locked ? [] : t.clips.map((c) => c.id)));
}

export function clipsUnder(P, t) {
  return tlOf(P).tracks.flatMap((tr) => tr.clips.filter((c) => t >= c.start && t < clipEnd(c)));
}

export function setProp(c, prop, v, u) {
  if (c.kf?.[prop]?.length) {
    const list = [...c.kf[prop]];
    const i = list.findIndex((k) => Math.abs(k.t - u) <= 0.02);
    if (i >= 0) list[i] = { ...list[i], v }; else list.push({ t: u, v, e: 'inout' });
    list.sort((a, b) => a.t - b.t);
    c.kf = { ...c.kf, [prop]: list };
  } else c[prop] = v;
}

const TS = { type: 'text', font: 'Inter', size: 220, bold: true, italic: false, color: '#FFFFFF', align: 'center', stroke: '', strokeW: 0, shadow: false, shadowColor: 'rgba(0,0,0,0.55)', bgOn: false, bgColor: '#0B7CFC', bgPad: 24, bgRadius: 14, lh: 1.15, ls: 0, upper: false };

export function addSticker(P, s, t, loop = 'float') {
  const k = Math.min(P.w, P.h) / 1080;
  const w = typeof s === 'string' ? null : WORD_STICKERS.find((x) => x.key === s.key);
  const o = w ? { ...TS, ...w.o } : { ...TS, text: s };
  const lp = w ? w.loop : loop;
  const c = makeClip('text', P, {
    ...o, name: w ? w.label : `Стикер ${s}`, start: t, dur: 3, size: Math.round(o.size * k),
    bgPad: Math.round((o.bgPad || 0) * k), bgRadius: Math.round((o.bgRadius || 0) * k), strokeW: Math.round((o.strokeW || 0) * k * 10) / 10,
    x: w ? P.w * 0.5 : P.w * 0.72, y: w ? P.h * 0.82 : P.h * 0.3, animIn: { type: 'pop', dur: 0.45 }, animOut: { type: 'zoomIn', dur: 0.3 },
    animLoop: lp && lp !== 'none' ? { type: lp, period: lp === 'spin' ? 3 : 1.4 } : null,
  });
  insertClip(P, c);
  return c;
}

export function layoutClips(P, ids, key, media) {
  const L = LAYOUTS[key];
  const tl = tlOf(P);
  const list = ids.map((id) => findClip(tl, id)?.c).filter((c) => c && (c.type === 'video' || c.type === 'image'));
  if (list.length < 2) return 0;
  list.slice(0, L.cells.length).forEach((c, i) => {
    const [cx, cy, cw, ch] = L.cells[i];
    const W = cw * P.w, H = ch * P.h;
    const m = media[c.mediaId];
    const mw = m?.w || c.w, mh = m?.h || c.h;
    const k = Math.max(W / mw, H / mh);
    c.w = mw * k; c.h = mh * k;
    const sx = (c.w - W) / 2 / c.w, sy = (c.h - H) / 2 / c.h;
    c.crop = { l: sx, r: sx, t: sy, b: sy };
    c.x = (cx + cw / 2) * P.w; c.y = (cy + ch / 2) * P.h;
    c.scale = 1; c.rot = 0; c.mask = 'none'; c.bgFill = null;
    for (const p of ['x', 'y', 'scale', 'rot']) if (c.kf) delete c.kf[p];
  });
  return Math.min(list.length, L.cells.length);
}

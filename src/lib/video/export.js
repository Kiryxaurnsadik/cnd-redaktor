// Если крадёте, то крадите ради реально хороших людей
import {
  ALL_FORMATS, AudioBufferSource, BlobSource, BufferTarget, CanvasSink, CanvasSource, Input, Mp4OutputFormat, Output,
  QUALITY_HIGH, QUALITY_LOW, QUALITY_MEDIUM, QUALITY_VERY_HIGH, WebMOutputFormat, canEncodeAudio, getFirstEncodableAudioCodec, getFirstEncodableVideoCodec,
} from 'mediabunny';
import { clearTextCache, drawFrame, fontOf, framesNeeded, makeBuffers, makeNoise } from './render.js';
import { encodeWav, mixAudio, sliceChunk } from './audio.js';
import { getBlob, mediaUrl } from './media.js';
import { applyWatermark, cornerDark } from '../watermark.js';
import { loadImage } from '../util.js';

export const EXPORT_FORMATS = {
  mp4: { label: 'MP4', hint: 'Discord, YouTube, телефон' },
  webm: { label: 'WebM', hint: 'Лёгкий, для браузера' },
  gif: { label: 'GIF', hint: 'Без звука, до 20 с' },
  wav: { label: 'Только звук', hint: 'WAV со всем звуком' },
  png: { label: 'Кадр PNG', hint: 'Кадр под курсором' },
};
export const EXPORT_QUALITY = {
  max: { label: 'Максимум', q: QUALITY_VERY_HIGH },
  high: { label: 'Высокое', q: QUALITY_HIGH },
  medium: { label: 'Среднее', q: QUALITY_MEDIUM },
  low: { label: 'Лёгкий файл', q: QUALITY_LOW },
};
export const EXPORT_SIZES = [
  { key: 'orig', label: 'Как в проекте', k: 1 },
  { key: '1080', label: '1080p', side: 1080 },
  { key: '720', label: '720p', side: 720 },
  { key: '480', label: '480p', side: 480 },
];

export const canEncode = () => typeof VideoEncoder !== 'undefined';

export function outSize(P, key) {
  const s = EXPORT_SIZES.find((x) => x.key === key) || EXPORT_SIZES[0];
  let k = 1;
  if (s.side) k = Math.min(1, s.side / Math.min(P.w, P.h));
  const even = (v) => Math.max(2, Math.round(v / 2) * 2);
  return { w: even(P.w * k), h: even(P.h * k) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let aac = null;
const ensureAac = () => {
  aac ||= (async () => {
    if (await canEncodeAudio('aac').catch(() => false)) return;
    const { registerAacEncoder } = await import('@mediabunny/aac-encoder');
    registerAacEncoder();
  })().catch(() => {});
  return aac;
};
const seekEl = (v, t) => new Promise((res) => {
  if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) { res(); return; }
  const on = () => { v.removeEventListener('seeked', on); res(); };
  v.addEventListener('seeked', on);
  v.currentTime = t;
  setTimeout(on, 4000);
});
const loadVideo = (url) => new Promise((res, rej) => {
  const v = document.createElement('video');
  v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = url;
  v.onloadeddata = () => res(v);
  v.onerror = () => rej(new Error('Не удалось открыть видео для экспорта'));
});

async function openFrames(tl, fps, from, n, mediaOf) {
  const lists = new Map();
  for (let i = 0; i < n; i++) {
    const t = from + i / fps;
    for (const [c, st] of framesNeeded(tl, t)) {
      let l = lists.get(c.id);
      if (!l) { l = { c, ts: [] }; lists.set(c.id, l); }
      const m = mediaOf(c.mediaId);
      l.ts.push(Math.max(0, Math.min(st, (m?.dur || st + 1) - 0.5 / fps)));
    }
  }
  const srcs = new Map();
  for (const [id, { c, ts }] of lists) {
    const m = mediaOf(c.mediaId) || {};
    const blob = await getBlob(c.mediaId);
    if (!blob) continue;
    let input = null;
    try {
      input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
      const vt = await input.getPrimaryVideoTrack();
      if (!vt || !(await vt.canDecode())) throw new Error('codec');
      const k = Math.min(1, 2160 / Math.max(vt.displayWidth, vt.displayHeight));
      const sink = new CanvasSink(vt, { poolSize: 3, width: Math.round(vt.displayWidth * k), height: Math.round(vt.displayHeight * k), fit: 'fill' });
      const t0 = m.t0 || 0;
      const it = sink.canvasesAtTimestamps(ts.map((x) => x + t0))[Symbol.asyncIterator]();
      srcs.set(id, { kind: 'sink', it, input, last: null });
    } catch {
      try { input?.dispose(); } catch {}
      const url = await mediaUrl(c.mediaId);
      const el = await loadVideo(url);
      srcs.set(id, { kind: 'el', el, ts, i: 0 });
    }
  }
  return srcs;
}

async function pullFrames(tl, t, srcs, frames) {
  frames.clear();
  for (const [c] of framesNeeded(tl, t)) {
    const s = srcs.get(c.id);
    if (!s) continue;
    if (s.kind === 'sink') {
      const r = await s.it.next();
      if (!r.done && r.value) s.last = r.value.canvas;
      if (s.last) frames.set(c.id, s.last);
    } else {
      const ts = s.ts[Math.min(s.i, s.ts.length - 1)]; s.i++;
      await seekEl(s.el, ts);
      frames.set(c.id, s.el);
    }
  }
}

function closeFrames(srcs) {
  for (const s of srcs.values()) {
    if (s.kind === 'sink') { try { s.it.return?.(); } catch {} try { s.input.dispose(); } catch {} }
    else { s.el.removeAttribute('src'); try { s.el.load(); } catch {} }
  }
}

async function prepare(P, tl, onStep) {
  const images = new Map();
  const fams = new Set();
  for (const tr of tl.tracks) {
    if (tr.kind !== 'v' || tr.hidden) continue;
    for (const c of tr.clips) {
      if (c.type === 'image' && !images.has(c.mediaId)) {
        const u = await mediaUrl(c.mediaId);
        if (u) images.set(c.mediaId, await loadImage(u).catch(() => null));
      }
      if (c.type === 'text') fams.add(fontOf(c, 40));
    }
  }
  onStep?.('Загружаю шрифты…');
  await Promise.race([Promise.all([...fams].map((f) => document.fonts?.load(f, 'АаЯяAa').catch(() => null))), sleep(5000)]);
  clearTextCache();
  return images;
}

function hasSound(tl, from, to, mediaOf) {
  return tl.tracks.some((tr) => !tr.muted && tr.clips.some((c) => (c.type === 'audio' || (c.type === 'video' && mediaOf(c.mediaId)?.hasAudio !== false))
    && !c.mute && c.start < to && c.start + c.dur > from));
}

export async function exportMedia(o) {
  const { P, tl, from, to, format, quality = 'high', sizeKey = 'orig', wm, mediaOf, onProgress, signal } = o;
  const fps = format === 'gif' ? Math.min(15, P.fps) : P.fps;
  const { w, h } = format === 'gif' ? outSize(P, (o.gifSize || '480')) : outSize(P, sizeKey);
  const n = Math.max(1, Math.round((to - from) * fps));
  const step = (p, text) => onProgress?.(p, text);
  if (format === 'wav') {
    const mix = await mixAudio({ tl, from, to, mediaOf, getBlob, onStep: (s) => step(0.5, s) });
    return { blob: encodeWav(mix), ext: 'wav' };
  }
  step(0, 'Готовлю картинки и шрифты…');
  const images = await prepare(P, tl, (s) => step(0, s));
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  const frames = new Map();
  let noise = null;
  const env = { k: w / P.w, buf: makeBuffers(), noise: () => (noise ||= makeNoise()), image: (id) => images.get(id) || null, frame: (c) => frames.get(c.id) || null };
  step(0, 'Открываю видеофайлы…');
  const srcs = await openFrames(tl, fps, from, n, mediaOf);
  let dark;
  const mark = async () => {
    if (!wm) return;
    if (dark === undefined) dark = cornerDark(canvas, wm.corner);
    await applyWatermark(canvas, { ...wm, dark });
  };
  try {
    if (format === 'gif') {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
      const gif = GIFEncoder();
      for (let i = 0; i < n; i++) {
        if (signal?.aborted) throw new DOMException('Отменено', 'AbortError');
        const t = from + i / fps;
        await pullFrames(tl, t, srcs, frames);
        drawFrame(g, P, tl, t, env);
        await mark();
        const data = g.getImageData(0, 0, w, h).data;
        const palette = quantize(data, 256, { format: 'rgb565' });
        gif.writeFrame(applyPalette(data, palette, 'rgb565'), w, h, { palette, delay: Math.round(1000 / fps) });
        step((i + 1) / n, `Кадр ${i + 1} из ${n}`);
        if (i % 3 === 0) await sleep(0);
      }
      gif.finish();
      return { blob: new Blob([gif.bytes()], { type: 'image/gif' }), ext: 'gif' };
    }
    if (!canEncode()) throw new Error('Этот браузер не умеет собирать видео. Откройте редактор в Chrome, Edge или Яндекс Браузере (или в программе CND Редактор).');
    const webm = format === 'webm';
    const output = new Output({ format: webm ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    const bitrate = (EXPORT_QUALITY[quality] || EXPORT_QUALITY.high).q;
    const vcodec = await getFirstEncodableVideoCodec(output.format.getSupportedVideoCodecs(), { width: w, height: h, bitrate, frameRate: fps });
    if (!vcodec) throw new Error(`Браузер не умеет кодировать видео ${w}×${h}. Уменьшите размер или попробуйте другой формат.`);
    const vs = new CanvasSource(canvas, { codec: vcodec, bitrate, keyFrameInterval: 2 });
    output.addVideoTrack(vs, { frameRate: fps });
    let as = null, mix = null;
    if (hasSound(tl, from, to, mediaOf)) {
      mix = await mixAudio({ tl, from, to, mediaOf, getBlob, onStep: (s) => step(0, s) });
      if (!webm) { step(0, 'Готовлю кодек звука…'); await ensureAac(); }
      const acodec = await getFirstEncodableAudioCodec(output.format.getSupportedAudioCodecs(), { numberOfChannels: 2, sampleRate: 48000, bitrate });
      if (acodec) { as = new AudioBufferSource({ codec: acodec, bitrate }); output.addAudioTrack(as); }
    }
    await output.start();
    let apos = 0;
    const CH = 48000;
    try {
      for (let i = 0; i < n; i++) {
        if (signal?.aborted) throw new DOMException('Отменено', 'AbortError');
        const t = from + i / fps;
        await pullFrames(tl, t, srcs, frames);
        drawFrame(g, P, tl, t, env);
        await mark();
        await vs.add(i / fps, 1 / fps);
        while (as && apos < mix.length && apos / CH < (i + 1) / fps + 1) { await as.add(sliceChunk(mix, apos, CH)); apos += CH; }
        step((i + 1) / n, `Кадр ${i + 1} из ${n}`);
      }
      while (as && apos < mix.length) { await as.add(sliceChunk(mix, apos, CH)); apos += CH; }
      vs.close(); as?.close();
      step(1, 'Сохраняю файл…');
      await output.finalize();
    } catch (e) {
      try { await output.cancel(); } catch {}
      throw e;
    }
    return { blob: new Blob([output.target.buffer], { type: webm ? 'video/webm' : 'video/mp4' }), ext: webm ? 'webm' : 'mp4', codec: vcodec };
  } finally {
    closeFrames(srcs);
  }
}

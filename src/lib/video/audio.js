// Если крадёте, то крадите ради реально хороших людей
import { ALL_FORMATS, AudioBufferSink, BlobSource, Input } from 'mediabunny';
import { CURVES, clipEnd, clipVolume, curveMap } from './model.js';

function shapeCurve(amount) {
  const n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; c[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x)); }
  return c;
}

const irCache = new WeakMap();
function impulse(ctx, sec = 2.4, decay = 3) {
  const hit = irCache.get(ctx);
  if (hit) return hit;
  const len = Math.floor(ctx.sampleRate * sec);
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
  }
  irCache.set(ctx, b);
  return b;
}

export function voiceChain(ctx, type) {
  const input = ctx.createGain(), output = ctx.createGain();
  const stops = [];
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const filt = (t, f, q = 0.7, g = 0) => { const n = ctx.createBiquadFilter(); n.type = t; n.frequency.value = f; n.Q.value = q; n.gain.value = g; return n; };
  const shaper = (a) => { const n = ctx.createWaveShaper(); n.curve = shapeCurve(a); n.oversample = '2x'; return n; };
  const series = (...nodes) => { let prev = input; for (const n of nodes) { prev.connect(n); prev = n; } prev.connect(output); };
  const osc = (f, kind = 'sine') => { const o = ctx.createOscillator(); o.type = kind; o.frequency.value = f; o.start(0); stops.push(o); return o; };
  switch (type) {
    case 'clean': {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -26; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
      series(filt('highpass', 90), filt('lowshelf', 200, 0.7, -2), filt('peaking', 3200, 0.9, 3.5), filt('highshelf', 9000, 0.7, -3), comp, gain(1.5));
      break;
    }
    case 'tel': series(filt('highpass', 420), filt('lowpass', 3200), shaper(5), gain(0.75)); break;
    case 'radio': series(filt('highpass', 520), filt('peaking', 1800, 1.2, 6), filt('lowpass', 2600), shaper(28), gain(0.45)); break;
    case 'mega': series(filt('highpass', 700), filt('peaking', 2100, 1, 9), filt('lowpass', 4300), shaper(14), gain(0.55)); break;
    case 'robot': {
      const mod = gain(0); osc(52).connect(mod.gain);
      const mix = gain(0.25);
      input.connect(mod); mod.connect(output); input.connect(mix); mix.connect(output);
      break;
    }
    case 'echo': {
      const d = ctx.createDelay(1.5); d.delayTime.value = 0.28;
      const fb = gain(0.42), wet = gain(0.55);
      input.connect(output); input.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(output);
      break;
    }
    case 'hall': {
      const cv = ctx.createConvolver(); cv.buffer = impulse(ctx);
      const dry = gain(0.85), wet = gain(0.5);
      input.connect(dry); dry.connect(output); input.connect(cv); cv.connect(wet); wet.connect(output);
      break;
    }
    case 'under': {
      const lp = filt('lowpass', 420, 1.4);
      const lfo = osc(0.6), depth = gain(140); lfo.connect(depth); depth.connect(lp.frequency);
      series(lp, gain(1.4));
      break;
    }
    case 'deep': series(filt('lowshelf', 220, 0.7, 9), filt('highshelf', 3500, 0.7, -6)); break;
    case 'bright': series(filt('highshelf', 3000, 0.7, 8), filt('lowshelf', 180, 0.7, -5)); break;
    default: input.connect(output);
  }
  return { input, output, stop: () => stops.forEach((s) => { try { s.stop(); } catch {} }) };
}

export function stretch(buf, rate) {
  if (Math.abs(rate - 1) < 0.01) return buf;
  const sr = buf.sampleRate, chs = buf.numberOfChannels, inLen = buf.length;
  let N = Math.round(sr * 0.04); N += N % 2;
  const Hs = N / 2, Ha = Hs * rate, tol = Math.round(sr * 0.008);
  const outLen = Math.max(1, Math.floor(inLen / rate));
  const src = Array.from({ length: chs }, (_, c) => buf.getChannelData(c));
  const mono = new Float32Array(inLen);
  for (const d of src) for (let i = 0; i < inLen; i++) mono[i] += d[i] / chs;
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  const out = Array.from({ length: chs }, () => new Float32Array(outLen + N));
  const corr = (a, b) => { let s = 0; for (let i = 0; i < Hs; i += 4) s += mono[a + i] * mono[b + i]; return s; };
  let prev = 0;
  for (let k = 0; k * Hs < outLen; k++) {
    const ideal = Math.round(k * Ha);
    let best = Math.min(ideal, Math.max(0, inLen - N));
    if (k > 0) {
      const nat = prev + Hs;
      if (nat + Hs < inLen) {
        let score = -Infinity;
        for (let d = -tol; d <= tol; d += 8) {
          const p = ideal + d;
          if (p < 0 || p + N > inLen) continue;
          const s = corr(nat, p);
          if (s > score) { score = s; best = p; }
        }
        const c0 = best;
        for (let d = -7; d <= 7; d++) {
          const p = c0 + d;
          if (p < 0 || p + N > inLen || d === 0) continue;
          const s = corr(nat, p);
          if (s > score) { score = s; best = p; }
        }
      }
    }
    const o = k * Hs;
    for (let c = 0; c < chs; c++) {
      const s = src[c], dst = out[c];
      for (let i = 0; i < N; i++) { const idx = best + i; if (idx < inLen) dst[o + i] += s[idx] * win[i]; }
    }
    prev = best;
  }
  const res = new AudioBuffer({ length: outLen, numberOfChannels: chs, sampleRate: sr });
  for (let c = 0; c < chs; c++) res.copyToChannel(out[c].subarray(0, outLen), c);
  return res;
}

export function reverseBuffer(buf) {
  const res = new AudioBuffer({ length: buf.length, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) res.copyToChannel(buf.getChannelData(c).slice().reverse(), c);
  return res;
}

const whole = new Map();
async function decodeWhole(id, blob) {
  if (!whole.has(id)) {
    whole.set(id, (async () => {
      const ctx = new OfflineAudioContext(2, 1, 48000);
      return ctx.decodeAudioData(await blob.arrayBuffer());
    })().catch(() => null));
  }
  return whole.get(id);
}

function sliceBuffer(buf, start, end) {
  const sr = buf.sampleRate;
  const a = Math.max(0, Math.floor(start * sr)), b = Math.min(buf.length, Math.ceil(end * sr));
  const n = Math.max(1, b - a);
  const res = new AudioBuffer({ length: n, numberOfChannels: buf.numberOfChannels, sampleRate: sr });
  for (let c = 0; c < buf.numberOfChannels; c++) res.copyToChannel(buf.getChannelData(c).subarray(a, a + n), c);
  return res;
}

export async function decodeRange(id, blob, start, end) {
  start = Math.max(0, start);
  if (end - start < 0.01) return null;
  let input;
  try {
    input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
    const at = await input.getPrimaryAudioTrack();
    if (!at) return null;
    if (!(await at.canDecode())) throw new Error('codec');
    const sr = at.sampleRate, chs = Math.max(1, at.numberOfChannels);
    const n = Math.max(1, Math.ceil((end - start) * sr));
    const out = Array.from({ length: chs }, () => new Float32Array(n));
    const sink = new AudioBufferSink(at);
    for await (const w of sink.buffers(start, end)) {
      const off = Math.round((w.timestamp - start) * sr);
      for (let c = 0; c < chs; c++) {
        const d = w.buffer.getChannelData(Math.min(c, w.buffer.numberOfChannels - 1));
        const s0 = Math.max(0, -off), d0 = Math.max(0, off);
        const cnt = Math.min(d.length - s0, n - d0);
        if (cnt > 0) out[c].set(d.subarray(s0, s0 + cnt), d0);
      }
    }
    const res = new AudioBuffer({ length: n, numberOfChannels: chs, sampleRate: sr });
    for (let c = 0; c < chs; c++) res.copyToChannel(out[c], c);
    return res;
  } catch {
    const buf = await decodeWhole(id, blob);
    return buf ? sliceBuffer(buf, start, end) : null;
  } finally {
    try { input?.dispose(); } catch {}
  }
}

function remap(buf, c) {
  const sr = buf.sampleRate, n = Math.max(1, Math.round(c.dur * sr)), span = buf.length - 1;
  const out = new AudioBuffer({ length: n, numberOfChannels: buf.numberOfChannels, sampleRate: sr });
  const pos = new Float32Array(n);
  for (let i = 0; i < n; i++) { const q = curveMap(c.curve, i / n); pos[i] = (c.reverse ? 1 - q : q) * span; }
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch), o = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = pos[i], j = Math.min(span - 1, Math.floor(p)), f = p - j; o[i] = j < 0 ? 0 : d[j] + (d[j + 1] - d[j]) * f; }
    out.copyToChannel(o, ch);
  }
  return out;
}

const clipCache = new Map();
export async function clipBuffer(c, media, getBlob) {
  if (!media?.hasAudio && media?.kind !== 'audio') return null;
  const sp = c.speed || 1;
  const keep = c.keepPitch !== false;
  const key = [c.mediaId, c.in.toFixed(4), c.dur.toFixed(4), sp, !!c.reverse, keep, c.curve || ''].join('|');
  if (clipCache.has(key)) return clipCache.get(key);
  const blob = await getBlob(c.mediaId);
  if (!blob) return null;
  let buf = await decodeRange(c.mediaId, blob, c.in, c.in + c.dur * sp);
  if (!buf) { clipCache.set(key, null); return null; }
  if (c.curve && CURVES[c.curve]) {
    const res = { buf: remap(buf, c), rate: 1 };
    clipCache.set(key, res);
    return res;
  }
  if (c.reverse) buf = reverseBuffer(buf);
  let rate = sp;
  if (keep && Math.abs(sp - 1) > 0.01) { buf = stretch(buf, sp); rate = 1; }
  const res = { buf, rate };
  if (clipCache.size > 40) clipCache.clear();
  clipCache.set(key, res);
  return res;
}

export async function mixAudio({ tl, from, to, rate = 48000, mediaOf, getBlob, onStep }) {
  const len = Math.max(1, Math.ceil((to - from) * rate));
  const ctx = new OfflineAudioContext(2, len, rate);
  const master = ctx.createGain(); master.connect(ctx.destination);
  const list = [];
  for (const tr of tl.tracks) {
    if (tr.muted) continue;
    for (const c of tr.clips) if ((c.type === 'video' || c.type === 'audio') && !c.mute && clipEnd(c) > from && c.start < to) list.push(c);
  }
  let i = 0;
  for (const c of list) {
    onStep?.(`Звук: дорожка ${++i} из ${list.length}`);
    const cb = await clipBuffer(c, mediaOf(c.mediaId), getBlob);
    if (!cb) continue;
    const a = Math.max(c.start, from), b = Math.min(clipEnd(c), to);
    if (b - a < 0.005) continue;
    const src = ctx.createBufferSource(); src.buffer = cb.buf; src.playbackRate.value = cb.rate;
    const g = ctx.createGain();
    const n = Math.max(2, Math.ceil((b - a) * 60));
    const curve = new Float32Array(n);
    for (let k = 0; k < n; k++) curve[k] = clipVolume(c, a - c.start + ((b - a) * k) / (n - 1));
    g.gain.value = curve[0];
    g.gain.setValueCurveAtTime(curve, a - from, b - a);
    const chain = voiceChain(ctx, c.voice);
    src.connect(g); g.connect(chain.input); chain.output.connect(master);
    src.start(a - from, (a - c.start) * cb.rate, (b - a) * cb.rate);
  }
  onStep?.('Свожу звук…');
  return ctx.startRendering();
}

export function encodeWav(buf) {
  const chs = buf.numberOfChannels, sr = buf.sampleRate, n = buf.length;
  const out = new DataView(new ArrayBuffer(44 + n * chs * 2));
  const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); out.setUint32(4, 36 + n * chs * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, chs, true); out.setUint32(24, sr, true);
  out.setUint32(28, sr * chs * 2, true); out.setUint16(32, chs * 2, true); out.setUint16(34, 16, true);
  str(36, 'data'); out.setUint32(40, n * chs * 2, true);
  const data = Array.from({ length: chs }, (_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < chs; c++) { const v = Math.max(-1, Math.min(1, data[c][i])); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
  return new Blob([out.buffer], { type: 'audio/wav' });
}

export function sliceChunk(buf, start, len) {
  const n = Math.max(1, Math.min(len, buf.length - start));
  const res = new AudioBuffer({ length: n, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) res.copyToChannel(buf.getChannelData(c).subarray(start, start + n), c);
  return res;
}

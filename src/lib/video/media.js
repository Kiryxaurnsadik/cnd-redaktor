// Если крадёте, то крадите ради реально хороших людей
import { ALL_FORMATS, AudioBufferSink, BlobSource, CanvasSink, Input } from 'mediabunny';
import { uid, loadImage } from '../util.js';
import { BRAND } from '../brand.js';

let dbp = null;
function db() {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('cnd-video', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        for (const s of ['projects', 'blobs', 'assets', 'library']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error || new Error('Браузер не дал доступ к хранилищу'));
    });
  }
  return dbp;
}

async function run(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req && 'result' in req ? req.result : undefined);
    t.onerror = () => rej(t.error || new Error('Ошибка хранилища'));
    t.onabort = () => rej(t.error || new Error('Не хватает места в браузере'));
  });
}
const get = (s, id) => run(s, 'readonly', (o) => o.get(id));
const put = (s, v) => run(s, 'readwrite', (o) => o.put(v));
const del = (s, id) => run(s, 'readwrite', (o) => o.delete(id));
const all = (s) => run(s, 'readonly', (o) => o.getAll());

export async function listProjects() {
  const list = await all('projects');
  return list.map((p) => ({ id: p.id, name: p.name, w: p.w, h: p.h, fps: p.fps, updated: p.updated, poster: p.poster, dur: p.dur || 0 }))
    .sort((a, b) => b.updated - a.updated);
}
export const loadProject = (id) => get('projects', id);
export async function saveProject(p) { await put('projects', p); return p; }

export async function deleteProject(id) {
  const p = await get('projects', id);
  await del('projects', id);
  if (!p) return;
  const rest = await all('projects');
  const used = new Set(rest.flatMap((x) => x.media.map((m) => m.id)));
  for (const m of p.media) if (!used.has(m.id)) { await del('blobs', m.id); await del('assets', m.id); }
}

export async function duplicateProject(id) {
  const p = await get('projects', id);
  if (!p) return null;
  const copy = { ...structuredClone(p), id: uid(), name: `${p.name} (копия)`, created: Date.now(), updated: Date.now() };
  await put('projects', copy);
  return copy;
}

export async function storageInfo() {
  try { const e = await navigator.storage?.estimate?.(); return e ? { used: e.usage || 0, quota: e.quota || 0 } : null; } catch { return null; }
}
export const persistStorage = () => navigator.storage?.persist?.().catch(() => false);

const urls = new Map();
const blobs = new Map();
export async function getBlob(id) {
  if (blobs.has(id)) return blobs.get(id);
  const rec = await get('blobs', id);
  if (rec?.blob) blobs.set(id, rec.blob);
  return rec?.blob || null;
}
export async function mediaUrl(id) {
  if (urls.has(id)) return urls.get(id);
  const b = await getBlob(id);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  urls.set(id, u);
  return u;
}
export const cachedUrl = (id) => urls.get(id) || null;

const assets = new Map();
export async function getAssets(id) {
  if (assets.has(id)) return assets.get(id);
  const rec = await get('assets', id);
  const a = { thumbs: (rec?.thumbs || []).map((b) => URL.createObjectURL(b)), tdur: rec?.tdur || 0, peaks: rec?.peaks || null, pps: rec?.pps || 0 };
  assets.set(id, a);
  return a;
}
export const cachedAssets = (id) => assets.get(id) || null;

export const kindOf = (file) => {
  const t = file.type || '';
  if (t.startsWith('video/')) return 'video';
  if (t.startsWith('audio/')) return 'audio';
  if (t.startsWith('image/')) return 'image';
  const ext = (file.name || '').split('.').pop().toLowerCase();
  if (['mp4', 'mov', 'mkv', 'webm', 'avi', 'm4v', 'ts', 'mts'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus', 'weba'].includes(ext)) return 'audio';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'avif'].includes(ext)) return 'image';
  return null;
};

const toBlob = (c, type = 'image/jpeg', q = 0.7) => new Promise((r) => c.toBlob(r, type, q));

async function thumbsFromSink(track, dur, n) {
  const w = 192, h = Math.max(2, Math.round((192 * track.displayHeight) / Math.max(1, track.displayWidth)));
  const sink = new CanvasSink(track, { width: w, height: h, fit: 'fill', poolSize: 2 });
  const start = await track.getFirstTimestamp().catch(() => 0);
  const ts = Array.from({ length: n }, (_, i) => start + ((i + 0.5) * dur) / n);
  const out = [];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  for await (const wc of sink.canvasesAtTimestamps(ts)) {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    if (wc) x.drawImage(wc.canvas, 0, 0, w, h);
    out.push(await toBlob(c));
  }
  return out;
}

function videoEl(url) {
  return new Promise((res, rej) => {
    const v = document.createElement('video');
    v.preload = 'auto'; v.muted = true; v.playsInline = true; v.src = url;
    v.onloadeddata = () => res(v);
    v.onerror = () => rej(new Error('Браузер не может открыть это видео. Попробуйте MP4 (H.264) или WebM.'));
  });
}
const seekEl = (v, t) => new Promise((res) => { const on = () => { v.removeEventListener('seeked', on); res(); }; v.addEventListener('seeked', on); v.currentTime = t; setTimeout(on, 3000); });

async function thumbsFromElement(url, dur, n) {
  const v = await videoEl(url);
  const w = 192, h = Math.max(2, Math.round((192 * v.videoHeight) / Math.max(1, v.videoWidth)));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const out = [];
  for (let i = 0; i < n; i++) {
    await seekEl(v, Math.min(dur - 0.05, ((i + 0.5) * dur) / n));
    x.drawImage(v, 0, 0, w, h);
    out.push(await toBlob(c));
  }
  v.removeAttribute('src'); v.load();
  return { thumbs: out, w: v.videoWidth, h: v.videoHeight };
}

const PPS = 50;
async function peaksFromTrack(track, dur, onStep) {
  const n = Math.max(1, Math.ceil(dur * PPS));
  const peaks = new Uint8Array(n);
  const sink = new AudioBufferSink(track);
  const start = await track.getFirstTimestamp().catch(() => 0);
  let last = 0;
  for await (const w of sink.buffers()) {
    const b = w.buffer, sr = b.sampleRate, chs = b.numberOfChannels;
    const d0 = b.getChannelData(0), d1 = chs > 1 ? b.getChannelData(1) : d0;
    const base = (w.timestamp - start) * PPS, step = sr / PPS;
    for (let i = 0; i < b.length; i += 8) {
      const k = Math.floor(base + i / step);
      if (k < 0 || k >= n) continue;
      const v = Math.min(255, Math.round(Math.max(Math.abs(d0[i]), Math.abs(d1[i])) * 255));
      if (v > peaks[k]) peaks[k] = v;
    }
    if (w.timestamp - last > 20) { last = w.timestamp; onStep?.(`Читаю звук: ${Math.round((w.timestamp / dur) * 100)}%`); }
  }
  return peaks;
}

async function peaksFromDecode(file) {
  if (file.size > 250 * 1024 * 1024) return null;
  try {
    const ctx = new OfflineAudioContext(1, 1, 48000);
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    const n = Math.max(1, Math.ceil(buf.duration * PPS));
    const peaks = new Uint8Array(n);
    const step = buf.sampleRate / PPS;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i += 8) { const k = Math.floor(i / step); const v = Math.min(255, Math.round(Math.abs(d[i]) * 255)); if (v > peaks[k]) peaks[k] = v; }
    }
    return { peaks, dur: buf.duration };
  } catch { return null; }
}

function audioDur(url) {
  return new Promise((res) => {
    const a = document.createElement('audio'); a.preload = 'metadata'; a.src = url;
    a.onloadedmetadata = () => res(Number.isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => res(0);
  });
}

export async function importFile(file, onStep) {
  const kind = kindOf(file);
  if (!kind) throw new Error(`«${file.name}»: такой формат не поддерживается`);
  const id = uid();
  const name = (file.name || 'Файл').replace(/\.[^.]+$/, '');
  const meta = { id, kind, name, mime: file.type, size: file.size, w: 0, h: 0, dur: 0, hasAudio: kind === 'audio', added: Date.now() };
  const rec = { id, thumbs: [], peaks: null, pps: PPS, tdur: 0 };
  const url = URL.createObjectURL(file);
  try {
    if (kind === 'image') {
      const img = await loadImage(url);
      meta.w = img.naturalWidth || img.width || 1080; meta.h = img.naturalHeight || img.height || 1080;
      const k = Math.min(1, 256 / Math.max(meta.w, meta.h));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(meta.w * k)); c.height = Math.max(1, Math.round(meta.h * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      rec.thumbs = [await toBlob(c, 'image/png')];
    } else {
      let input = null, done = false;
      try {
        onStep?.(`Открываю «${name}»…`);
        input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
        const end = await input.computeDuration();
        meta.t0 = Math.max(0, await input.getFirstTimestamp().catch(() => 0));
        meta.dur = Math.max(0.05, end - meta.t0);
        const vt = kind === 'video' ? await input.getPrimaryVideoTrack() : null;
        const at = await input.getPrimaryAudioTrack();
        meta.hasAudio = !!at;
        if (vt) {
          meta.w = vt.displayWidth; meta.h = vt.displayHeight;
          const n = Math.max(6, Math.min(40, Math.round(meta.dur / 2)));
          rec.tdur = meta.dur;
          if (await vt.canDecode()) { onStep?.(`Делаю превью «${name}»…`); rec.thumbs = await thumbsFromSink(vt, meta.dur, n); } else throw new Error('codec');
        } else if (kind === 'video') throw new Error('no video');
        if (at && (await at.canDecode())) rec.peaks = await peaksFromTrack(at, meta.dur, onStep);
        done = true;
      } catch {
        done = false;
      } finally { try { input?.dispose(); } catch {} }
      if (!done) {
        onStep?.(`Читаю «${name}» запасным способом…`);
        if (kind === 'video') {
          const v = await videoEl(url);
          meta.dur = v.duration; meta.w = v.videoWidth; meta.h = v.videoHeight;
          v.removeAttribute('src'); v.load();
          const n = Math.max(6, Math.min(40, Math.round(meta.dur / 2)));
          const t = await thumbsFromElement(url, meta.dur, n);
          rec.thumbs = t.thumbs; rec.tdur = meta.dur;
          meta.hasAudio = true;
        } else meta.dur = await audioDur(url);
        const p = await peaksFromDecode(file);
        if (p) { rec.peaks = p.peaks; if (!meta.dur) meta.dur = p.dur; } else if (kind === 'video') meta.hasAudio = true;
        if (!meta.dur) throw new Error(`«${file.name}»: не удалось прочитать длительность`);
      }
    }
  } finally { URL.revokeObjectURL(url); }
  await put('blobs', { id, blob: file });
  await put('assets', rec);
  blobs.set(id, file);
  assets.delete(id);
  return meta;
}

export async function addBlobMedia(blob, name, kind, extra = {}) {
  const ext = kind === 'audio' ? 'wav' : kind === 'video' ? 'mp4' : 'png';
  const file = new File([blob], `${name}.${ext}`, { type: blob.type });
  const meta = await importFile(file);
  return { ...meta, name, ...extra };
}

async function svgToPng(src, size = 1024) {
  const img = await loadImage(src);
  const iw = img.naturalWidth || img.width || 512, ih = img.naturalHeight || img.height || 512;
  const k = size / Math.max(iw, ih);
  const c = document.createElement('canvas'); c.width = Math.round(iw * k); c.height = Math.round(ih * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return toBlob(c, 'image/png');
}

export const LOGOS = [
  { key: 'icon', label: 'Значок CND', src: BRAND.icon },
  { key: 'iconWhite', label: 'Значок белый', src: BRAND.iconWhite },
  { key: 'horizontal', label: 'Логотип в строку', src: BRAND.horizontal },
  { key: 'vertical', label: 'Логотип столбиком', src: BRAND.vertical },
];
export async function logoMedia(key) {
  const l = LOGOS.find((x) => x.key === key);
  const blob = await svgToPng(l.src, 1400);
  return addBlobMedia(blob, l.label, 'image');
}

export async function libraryAdd({ name, blob, w, h }) {
  const id = uid();
  await put('library', { id, name, blob, w, h, added: Date.now() });
  return id;
}
export async function libraryList() {
  const list = await all('library');
  return list.sort((a, b) => b.added - a.added);
}
export const libraryDelete = (id) => del('library', id);

// Если крадёте, то крадите ради реально хороших людей
import { clipEnd, makeClip, newTrack, tlOf } from './model.js';

export const CAP_STYLES = {
  plain: { label: 'Плашка', o: { font: 'Inter', size: 50, bgOn: true, bgColor: 'rgba(0,0,0,0.62)', bgPad: 16, bgRadius: 10 } },
  karaoke: { label: 'Караоке', o: { font: 'Montserrat', size: 58, bgOn: true, bgColor: 'rgba(0,0,0,0.5)', bgPad: 16, bgRadius: 12, hl: '#FFD400', textLoop: { type: 'karaoke', by: 'word' } } },
  bold: { label: 'Жирные, как в CapCut', o: { font: 'Montserrat', size: 72, upper: true, stroke: '#000000', strokeW: 7, textIn: { type: 'wordsPop', dur: 0.35, by: 'word' } } },
  words: { label: 'Слова по очереди', o: { font: 'Inter', size: 56, shadow: true, textIn: { type: 'words', dur: 0.5, by: 'word' } } },
  news: { label: 'Новостные', o: { font: 'Inter', size: 48, bgOn: true, bgColor: '#03316F', bgPad: 16, bgRadius: 6, color: '#FFFFFF' } },
};

export function speechParts(buf, from = 0) {
  const sr = buf.sampleRate, d = buf.getChannelData(0), win = Math.round(sr * 0.03);
  const n = Math.floor(d.length / win), en = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * win; j < (i + 1) * win; j += 2) s += d[j] * d[j]; en[i] = Math.sqrt(s / (win / 2)); }
  const sorted = [...en].sort((a, b) => a - b);
  const floor = sorted[Math.floor(n * 0.15)] || 0, peak = sorted[Math.floor(n * 0.95)] || 0;
  const th = Math.max(0.006, floor + (peak - floor) * 0.18);
  const out = [];
  let st = -1, quiet = 0;
  for (let i = 0; i < n; i++) {
    if (en[i] > th) { if (st < 0) st = i; quiet = 0; } else if (st >= 0 && ++quiet > 12) { out.push([st, i - quiet + 1]); st = -1; quiet = 0; }
  }
  if (st >= 0) out.push([st, n]);
  const t = (i) => from + (i * win) / sr;
  return out.map(([a, b]) => ({ start: t(a), end: t(b) })).filter((x) => x.end - x.start > 0.2);
}

export function phrases(text, max = 7) {
  const out = [];
  for (const sent of String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…;:])\s+/)) {
    let cur = [];
    const flush = () => { if (cur.length) out.push(cur.join(' ')); cur = []; };
    for (const cl of sent.split(/(?<=[,—–])\s+/)) {
      const words = cl.split(' ').filter(Boolean);
      if (cur.length && cur.length + words.length > max) flush();
      if (words.length > max) {
        const parts = Math.ceil(words.length / max), size = Math.ceil(words.length / parts);
        for (let i = 0; i < words.length; i += size) { cur = words.slice(i, i + size); if (i + size < words.length) flush(); }
      } else cur.push(...words);
    }
    flush();
  }
  return out;
}

export function timeText(list, parts, from, to) {
  const segs = parts.length ? parts : [{ start: from, end: to }];
  const total = segs.reduce((a, s) => a + (s.end - s.start), 0);
  const weight = list.map((p) => p.replace(/\s/g, '').length + 3);
  const all = weight.reduce((a, b) => a + b, 0);
  const at = (x) => {
    let acc = 0;
    for (const s of segs) { const d = s.end - s.start; if (acc + d >= x - 1e-6) return s.start + (x - acc); acc += d; }
    return segs[segs.length - 1].end;
  };
  let pos = 0;
  return list.map((text, i) => {
    const a = (pos / all) * total; pos += weight[i];
    const b = (pos / all) * total;
    const start = at(a + 1e-4);
    return { text, start, end: Math.max(start + 0.4, at(b)) };
  });
}

export function addCaptions(P, segs, style = 'plain') {
  const tl = tlOf(P);
  const st = CAP_STYLES[style] || CAP_STYLES.plain;
  const k = Math.min(P.w, P.h) / 1080;
  const tr = newTrack('v', 'Субтитры');
  tl.tracks.splice(0, 0, tr);
  const list = [...segs].sort((a, b) => a.start - b.start);
  list.forEach((s, i) => {
    const next = list[i + 1];
    const end = next ? Math.min(Math.max(s.end, s.start + 0.5), next.start) : Math.max(s.end, s.start + 0.5);
    if (end - s.start < 0.1) return;
    const o = structuredClone(st.o);
    for (const f of ['size', 'bgPad', 'bgRadius', 'strokeW']) if (o[f]) o[f] = Math.round(o[f] * k * 10) / 10;
    tr.clips.push(makeClip('text', P, {
      type: 'text', bold: true, italic: false, color: '#FFFFFF', align: 'center', stroke: '', strokeW: 0, shadow: false, shadowColor: 'rgba(0,0,0,0.6)',
      bgOn: false, bgColor: '#0B7CFC', bgPad: 20, bgRadius: 12, lh: 1.15, ls: 0, upper: false, ...o,
      text: s.text, name: s.text.slice(0, 24), start: Math.max(0, s.start), dur: end - Math.max(0, s.start), boxW: P.w * 0.84, x: P.w / 2, y: P.h * (P.h > P.w ? 0.72 : 0.85),
      animIn: { type: 'fade', dur: 0.12 }, animOut: { type: 'fade', dur: 0.12 },
    }));
  });
  return { track: tr.id, n: tr.clips.length, end: Math.max(0, ...tr.clips.map(clipEnd)) };
}

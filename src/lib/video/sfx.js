// Если крадёте, то крадите ради реально хороших людей
import { encodeWav } from './audio.js';

const SR = 44100;
const N = (sec) => Math.ceil(SR * sec);

function noiseBuf(ctx, sec) {
  const b = ctx.createBuffer(1, N(sec), SR);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function env(p, t, a, v, d) {
  p.setValueAtTime(0.0001, t);
  p.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a);
  p.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(ctx, out, { f, f2, type = 'sine', t = 0, a = 0.005, d = 0.3, v = 0.5, lp }) {
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  const g = ctx.createGain(); env(g.gain, t, a, v, d);
  let node = o;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
  node.connect(g); g.connect(out);
  o.start(t); o.stop(t + a + d + 0.05);
}

function hiss(ctx, out, { t = 0, a = 0.005, d = 0.2, v = 0.5, type = 'bandpass', f = 1000, f2, q = 1 }) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, a + d + 0.1);
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  const g = ctx.createGain(); env(g.gain, t, a, v, d);
  s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t); s.stop(t + a + d + 0.05);
}

const kick = (c, o, t, v = 0.9) => tone(c, o, { f: 150, f2: 42, t, a: 0.003, d: 0.32, v });
const snare = (c, o, t, v = 0.5) => { hiss(c, o, { t, d: 0.17, v, f: 1900, q: 0.7 }); tone(c, o, { f: 190, f2: 140, t, d: 0.1, v: v * 0.6 }); };
const hat = (c, o, t, v = 0.18) => hiss(c, o, { t, a: 0.001, d: 0.045, v, type: 'highpass', f: 7000 });
const note = (n) => 440 * 2 ** ((n - 69) / 12);

const SOUNDS = {
  whoosh: { label: 'Вжух', dur: 0.75, make: (c, o) => hiss(c, o, { a: 0.28, d: 0.42, v: 0.9, f: 280, f2: 3800, q: 2.2 }) },
  whooshDown: { label: 'Вжух вниз', dur: 0.75, make: (c, o) => hiss(c, o, { a: 0.2, d: 0.5, v: 0.9, f: 4200, f2: 260, q: 2.2 }) },
  pop: { label: 'Хлопок', dur: 0.25, make: (c, o) => tone(c, o, { f: 760, f2: 120, a: 0.002, d: 0.13, v: 0.85 }) },
  click: { label: 'Клик', dur: 0.1, make: (c, o) => hiss(c, o, { a: 0.001, d: 0.025, v: 0.8, type: 'highpass', f: 2200 }) },
  ding: { label: 'Динь', dur: 1.8, make: (c, o) => { tone(c, o, { f: 1320, d: 1.6, v: 0.45 }); tone(c, o, { f: 2640, d: 1, v: 0.18 }); tone(c, o, { f: 3960, d: 0.6, v: 0.08 }); } },
  notify: { label: 'Уведомление', dur: 0.7, make: (c, o) => { tone(c, o, { f: 880, type: 'triangle', d: 0.18, v: 0.45 }); tone(c, o, { f: 1320, type: 'triangle', t: 0.14, d: 0.4, v: 0.45 }); } },
  hit: { label: 'Удар баса', dur: 1.5, make: (c, o) => { tone(c, o, { f: 110, f2: 36, a: 0.004, d: 1.3, v: 1 }); hiss(c, o, { d: 0.3, v: 0.5, type: 'lowpass', f: 240 }); } },
  shutter: { label: 'Затвор камеры', dur: 0.3, make: (c, o) => { hiss(c, o, { d: 0.04, v: 0.8, type: 'highpass', f: 1500 }); hiss(c, o, { t: 0.09, d: 0.06, v: 0.6, type: 'highpass', f: 1200 }); } },
  typewriter: {
    label: 'Печатная машинка', dur: 2.6,
    make: (c, o) => {
      let t = 0;
      for (let i = 0; i < 12; i++) { hiss(c, o, { t, a: 0.001, d: 0.03, v: 0.7, f: 2600 + Math.random() * 900, q: 3 }); t += 0.09 + Math.random() * 0.08; }
      tone(c, o, { f: 2100, t: t + 0.1, d: 0.9, v: 0.35 });
    },
  },
  riser: {
    label: 'Нарастание', dur: 2.3,
    make: (c, o) => {
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.8, 2); g.gain.linearRampToValueAtTime(0, 2.2); g.connect(o);
      const s = c.createBufferSource(); s.buffer = noiseBuf(c, 2.3);
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(200, 0); f.frequency.exponentialRampToValueAtTime(7000, 2.1);
      s.connect(f); f.connect(g); s.start(0);
      const w = c.createOscillator(); w.type = 'sawtooth'; w.frequency.setValueAtTime(90, 0); w.frequency.exponentialRampToValueAtTime(880, 2.1);
      const wg = c.createGain(); wg.gain.value = 0.12; w.connect(wg); wg.connect(g); w.start(0); w.stop(2.25);
    },
  },
  jingle: {
    label: 'Заставка новостей', dur: 3.2,
    make: (c, o) => {
      [72, 79, 84, 88].forEach((n, i) => tone(c, o, { f: note(n), type: 'triangle', t: i * 0.16, d: 0.55, v: 0.35 }));
      [60, 64, 67, 72, 76].forEach((n) => tone(c, o, { f: note(n), type: 'sawtooth', t: 0.72, a: 0.03, d: 2.3, v: 0.07, lp: 2400 }));
      tone(c, o, { f: note(36), t: 0.72, d: 2, v: 0.7 });
      kick(c, o, 0.72, 1); hiss(c, o, { t: 0.72, d: 1.4, v: 0.25, type: 'highpass', f: 4000 });
    },
  },
  drumroll: {
    label: 'Барабанная дробь', dur: 3.2,
    make: (c, o) => {
      for (let t = 0; t < 1.9; t += 0.05) snare(c, o, t, 0.12 + (t / 1.9) * 0.4);
      kick(c, o, 1.95, 1); hiss(c, o, { t: 1.95, d: 1.2, v: 0.5, type: 'highpass', f: 3200 });
    },
  },
  error: { label: 'Ошибка', dur: 0.6, make: (c, o) => { tone(c, o, { f: 150, type: 'square', d: 0.16, v: 0.25, lp: 1800 }); tone(c, o, { f: 110, type: 'square', t: 0.2, d: 0.25, v: 0.25, lp: 1800 }); } },
  glitch: {
    label: 'Глитч', dur: 0.8,
    make: (c, o) => { for (let i = 0; i < 9; i++) tone(c, o, { f: 80 + Math.random() * 1400, type: 'square', t: i * 0.07 + Math.random() * 0.03, a: 0.001, d: 0.04, v: 0.22 }); },
  },
  heartbeat: { label: 'Сердцебиение', dur: 2, make: (c, o) => [0, 0.26, 1, 1.26].forEach((t, i) => tone(c, o, { f: 62, f2: 38, t, d: 0.18, v: i % 2 ? 0.6 : 0.9 })) },
  clock: { label: 'Тиканье часов', dur: 4, make: (c, o) => { for (let i = 0; i < 8; i++) hiss(c, o, { t: i * 0.5, a: 0.001, d: 0.03, v: 0.6, f: i % 2 ? 2600 : 3400, q: 6 }); } },
  beat: {
    label: 'Бит 100 BPM (петля)', dur: 9.6, music: true,
    make: (c, o) => {
      const b = 0.6;
      const roots = [45, 45, 41, 43];
      for (let bar = 0; bar < 4; bar++) {
        for (let i = 0; i < 4; i++) {
          const t = (bar * 4 + i) * b;
          if (i === 0 || i === 2) kick(c, o, t);
          if (i === 2 && bar % 2) kick(c, o, t + b / 2, 0.6);
          if (i === 1 || i === 3) snare(c, o, t);
          hat(c, o, t); hat(c, o, t + b / 2, 0.1);
          tone(c, o, { f: note(roots[bar]), type: 'sawtooth', t, a: 0.01, d: b * 0.8, v: 0.18, lp: 600 });
        }
      }
    },
  },
  newsbed: {
    label: 'Новостной фон (петля)', dur: 16, music: true,
    make: (c, o) => {
      const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
      chords.forEach((ch, i) => {
        const t = i * 4;
        ch.forEach((n) => [0, 7].forEach((det) => {
          const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = note(n + 12); osc.detune.value = det;
          const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
          const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.8); g.gain.setValueAtTime(0.035, t + 3.5); g.gain.linearRampToValueAtTime(0.0001, t + 4.05);
          osc.connect(f); f.connect(g); g.connect(o); osc.start(t); osc.stop(t + 4.1);
        }));
        for (let k = 0; k < 8; k++) tone(c, o, { f: note(ch[0] - 12), t: t + k * 0.5, d: 0.35, v: 0.25 });
        for (let k = 0; k < 4; k++) { kick(c, o, t + k, 0.45); hat(c, o, t + k + 0.5, 0.08); }
      });
    },
  },
};

export const SFX_LIST = Object.entries(SOUNDS).map(([key, s]) => ({ key, label: s.label, dur: s.dur, music: !!s.music }));

export async function renderSfx(key) {
  const s = SOUNDS[key];
  const ctx = new OfflineAudioContext(2, N(s.dur), SR);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.ratio.value = 4;
  comp.connect(ctx.destination);
  s.make(ctx, comp);
  const buf = await ctx.startRendering();
  return encodeWav(buf);
}

let preview = null;
export async function playSfx(key) {
  try {
    const blob = await renderSfx(key);
    if (preview) { preview.pause(); URL.revokeObjectURL(preview.src); }
    preview = new Audio(URL.createObjectURL(blob));
    await preview.play();
  } catch {}
}
export const stopSfx = () => { if (preview) preview.pause(); };

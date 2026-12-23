// Если крадёте, то крадите ради реально хороших людей
import { makeClip, mediaClip, newTrack, placeClip, sortTrack, tlDuration, tlOf } from './model.js';
import { textLayout } from './render.js';
import { AI_STYLES } from './ai.js';

const T = {
  font: 'Inter', size: 60, bold: true, italic: false, color: '#FFFFFF', align: 'center', stroke: '', strokeW: 0,
  shadow: true, shadowColor: 'rgba(0,0,0,0.45)', bgOn: false, bgColor: '#0B7CFC', bgPad: 24, bgRadius: 14, lh: 1.15, ls: 0, upper: false,
};
const ANGLES = [35, 145, 90, 215];

function lum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

function visualLayers(tl) {
  const vis = [];
  for (let i = tl.tracks.length - 1; i >= 0; i--) {
    const tr = tl.tracks[i];
    if (tr.kind === 'v' && !tr.locked && !tr.hidden) vis.push(tr);
  }
  return (n) => {
    while (vis.length <= n) {
      const tr = newTrack('v', `Видео ${tl.tracks.filter((x) => x.kind === 'v').length + 1}`);
      tl.tracks.splice(0, 0, tr);
      vis.push(tr);
    }
    return vis[n];
  };
}

function audioLayers(tl) {
  const aud = tl.tracks.filter((tr) => tr.kind === 'a' && !tr.locked && !tr.muted);
  return (n) => {
    while (aud.length <= n) {
      const tr = newTrack('a', `Аудио ${tl.tracks.filter((x) => x.kind === 'a').length + 1}`);
      tl.tracks.push(tr);
      aud.push(tr);
    }
    return aud[n];
  };
}

export function buildPlan(P, plan, opt = {}) {
  const tl = tlOf(P);
  const st = AI_STYLES[opt.style] || AI_STYLES.breaking;
  const W = P.w, H = P.h, k = Math.min(W, H) / 1080, portrait = H > W * 1.05;
  const t0 = opt.at ?? tlDuration(tl);
  const V = visualLayers(tl), A = audioLayers(tl);
  const ids = [];
  const sfxAt = [];
  const boxW = W * (portrait ? 0.86 : 0.8);
  const headBold = st.head !== 'Russo One';
  const onAccent = lum(st.accent) > 0.6 ? '#111111' : '#FFFFFF';

  const put = (layer, type, o) => {
    const c = makeClip(type, P, o);
    const tr = V(layer);
    tr.clips.push(c); sortTrack(tr);
    ids.push(c.id);
    return c;
  };
  const text = (o) => ({ ...T, font: st.body, ...o });
  const hOf = (o) => textLayout({ ...T, font: st.body, ...o }).th;
  const fit = (s, len, from, min = 0.62) => (len > from ? Math.max(min, from / len) * s : s);

  const scene = (sc, i, t, d) => {
    const nm = (x) => `${i + 1}. ${x}`;
    const fadeOut = { type: 'fade', dur: 0.3 };
    put(0, 'shape', {
      name: nm('Фон'), shape: 'rect', fill: st.bg[i % st.bg.length], fill2: st.bg2[i % st.bg2.length], gradAngle: ANGLES[i % ANGLES.length],
      w: W, h: H, x: W / 2, y: H / 2, start: t, dur: d, animLoop: { type: 'kenburns', period: d },
      trans: i > 0 ? { type: st.trans[(i - 1) % st.trans.length], dur: 0.6 } : null,
    });

    if (sc.kind === 'headline') {
      const size = fit(portrait ? 96 * k : 108 * k, sc.text.length, 50, 0.58);
      const main = text({ text: sc.text, font: st.head, bold: headBold, upper: st.upper, size, boxW });
      const sub = sc.sub ? text({ text: sc.sub, bold: false, size: 42 * k, color: st.light, boxW }) : null;
      const mh = hOf(main), sh = sub ? hOf(sub) : 0, gap = 54 * k;
      const top = H * 0.5 - (mh + (sub ? gap + sh : 0)) / 2;
      const my = top + mh / 2;
      put(2, 'text', { ...main, name: nm('Заголовок'), x: W / 2, y: my, start: t, dur: d, animIn: { type: st.headIn, dur: 0.6 }, animOut: fadeOut });
      put(1, 'shape', { name: nm('Полоса'), shape: 'rect', fill: st.accent, w: Math.min(W * 0.22, 280 * k), h: 10 * k, x: W / 2, y: my + mh / 2 + gap / 2, start: t + 0.2, dur: d - 0.2, animIn: { type: 'wipe', dur: 0.5 }, animOut: fadeOut });
      if (sub) put(3, 'text', { ...sub, name: nm('Подзаголовок'), x: W / 2, y: my + mh / 2 + gap + sh / 2, start: t + 0.35, dur: d - 0.35, animIn: { type: 'slideU', dur: 0.5 }, animOut: fadeOut });
      if (st.tag) {
        const ts = 38 * k, pad = 16 * k;
        const tw = textLayout({ ...T, text: st.tag, font: st.head, bold: headBold, size: ts }).tw;
        put(4, 'text', {
          ...T, name: nm('Метка'), text: st.tag, font: st.head, bold: headBold, size: ts, color: onAccent, shadow: false,
          bgOn: true, bgColor: st.accent, bgPad: pad, bgRadius: 10 * k, x: W * 0.06 + tw / 2 + pad, y: H * (portrait ? 0.1 : 0.12),
          start: t, dur: d, animIn: { type: 'slideD', dur: 0.5 }, animOut: fadeOut, animLoop: st.upper ? { type: 'blink', period: 1.6 } : null,
        });
      }
      return;
    }

    if (sc.kind === 'quote') {
      const size = fit(portrait ? 62 * k : 64 * k, sc.text.length, 90);
      const main = text({ text: `«${sc.text.replace(/^[«"“]+|[»"”]+$/g, '')}»`, font: 'Playfair Display', bold: false, italic: true, size, boxW });
      const by = sc.author ? text({ text: `— ${sc.author}`, bold: false, size: 40 * k, color: st.light }) : null;
      const mh = hOf(main), bh = by ? hOf(by) : 0, gap = 44 * k;
      const my = H * 0.52 - (by ? (gap + bh) / 2 : 0);
      put(1, 'text', { ...T, name: nm('Кавычки'), text: '“', font: 'Playfair Display', size: 250 * k, color: st.accent, shadow: false, x: W / 2, y: my - mh / 2 - 70 * k, start: t, dur: d, animIn: { type: 'drop', dur: 0.6 }, animOut: fadeOut });
      put(2, 'text', { ...main, name: nm('Цитата'), x: W / 2, y: my, start: t + 0.2, dur: d - 0.2, animIn: { type: 'type', dur: Math.min(2.2, d * 0.45) }, animOut: fadeOut });
      if (by) put(3, 'text', { ...by, name: nm('Автор'), x: W / 2, y: my + mh / 2 + gap + bh / 2, start: t + Math.min(1.6, d * 0.4), dur: d - Math.min(1.6, d * 0.4), animIn: { type: 'fade', dur: 0.6 }, animOut: fadeOut });
      return;
    }

    if (sc.kind === 'list') {
      const tsize = portrait ? 66 * k : 70 * k;
      const ttl = text({ text: sc.text || 'Главное', font: st.head, bold: headBold, upper: st.upper, size: tsize, boxW });
      const th = hOf(ttl);
      const items = sc.items.length ? sc.items : [sc.sub || sc.text];
      const gapT = 56 * k;
      const row = Math.min(150 * k, (H * 0.78 - th - gapT) / items.length);
      const ty = Math.max(H * 0.1, H * 0.5 - (th + gapT + row * items.length) / 2) + th / 2;
      put(2, 'text', { ...ttl, name: nm('Заголовок списка'), x: W / 2, y: ty, start: t, dur: d, animIn: { type: 'slideD', dur: 0.5 }, animOut: fadeOut });
      const y1 = ty + th / 2 + gapT;
      const isz = Math.min(48 * k, row * 0.42);
      const step = Math.min(0.55, Math.max(0.2, (d - 1.4) / items.length));
      items.forEach((it, j) => {
        const st0 = t + 0.5 + j * step;
        put(3 + j, 'text', {
          ...text({ text: `${j + 1}. ${it}`, size: isz, align: 'left', boxW: W * (portrait ? 0.78 : 0.68) }),
          name: nm(`Пункт ${j + 1}`), bgOn: true, bgColor: 'rgba(255,255,255,0.12)', bgPad: 18 * k, bgRadius: 16 * k, shadow: false,
          x: W / 2, y: y1 + row * (j + 0.5), start: st0, dur: Math.max(0.5, t + d - st0), animIn: { type: 'slideL', dur: 0.35 }, animOut: fadeOut,
        });
        sfxAt.push({ key: 'pop', t: st0 });
      });
      return;
    }

    if (sc.kind === 'fact') {
      const num = sc.number || sc.text.split(' ')[0];
      const nsize = fit(portrait ? 190 * k : 210 * k, num.length, 6, 0.45);
      const nt = text({ text: num, font: st.head, bold: headBold, size: nsize, color: st.accent });
      const cap = text({ text: sc.text, bold: false, size: portrait ? 46 * k : 48 * k, boxW });
      const nh = hOf(nt), ch = hOf(cap), gap = 40 * k;
      const top = H * 0.5 - (nh + gap + ch) / 2;
      put(2, 'text', { ...nt, name: nm('Цифра'), x: W / 2, y: top + nh / 2, start: t, dur: d, animIn: { type: 'pop', dur: 0.6 }, animOut: fadeOut, animLoop: { type: 'pulse', period: 1.8 } });
      put(3, 'text', { ...cap, name: nm('Подпись'), x: W / 2, y: top + nh + gap + ch / 2, start: t + 0.35, dur: d - 0.35, animIn: { type: 'slideU', dur: 0.5 }, animOut: fadeOut });
      sfxAt.push({ key: 'ding', t: t + 0.3 });
      return;
    }

    if (sc.kind === 'cta') {
      const main = text({ text: sc.text, font: st.head, bold: headBold, upper: st.upper, size: fit(84 * k, sc.text.length, 30), boxW });
      const mh = hOf(main);
      const my = H * 0.42;
      put(2, 'text', { ...main, name: nm('Призыв'), x: W / 2, y: my, start: t, dur: d, animIn: { type: 'zoomIn', dur: 0.6 }, animOut: fadeOut });
      put(3, 'text', {
        ...T, name: nm('Кнопка'), text: sc.sub || 'Подписывайтесь на CND', font: st.body, size: 44 * k, color: onAccent, shadow: false,
        bgOn: true, bgColor: st.accent, bgPad: 26 * k, bgRadius: 60 * k, x: W / 2, y: my + mh / 2 + 110 * k,
        start: t + 0.4, dur: d - 0.4, animIn: { type: 'pop', dur: 0.5 }, animOut: fadeOut, animLoop: { type: 'pulse', period: 1.4 },
      });
      return;
    }

    if (sc.kind === 'outro') {
      const main = text({ text: sc.text || 'Спасибо за просмотр!', font: 'Unbounded', size: fit(portrait ? 76 * k : 84 * k, (sc.text || '').length, 26), boxW });
      const sub = text({ text: sc.sub || 'California NewsDay · AtlantWorld', bold: false, size: 40 * k, color: st.light, boxW });
      const mh = hOf(main), sh = hOf(sub), gap = 36 * k;
      const lh = opt.logo ? 180 * k : 0, lgap = opt.logo ? 50 * k : 0;
      const top = H * 0.5 - (lh + lgap + mh + gap + sh) / 2;
      if (opt.logo) {
        const m = opt.logo;
        const c = mediaClip(m, P, t);
        const ar = m.w && m.h ? m.w / m.h : 1;
        Object.assign(c, { name: nm('Логотип CND'), dur: d, w: lh * ar, h: lh, x: W / 2, y: top + lh / 2, animIn: { type: 'pop', dur: 0.6 }, animOut: fadeOut });
        const tr = V(1); tr.clips.push(c); sortTrack(tr); ids.push(c.id);
      }
      const my = top + lh + lgap + mh / 2;
      put(2, 'text', { ...main, name: nm('Концовка'), x: W / 2, y: my, start: t + 0.15, dur: d - 0.15, animIn: { type: 'zoomIn', dur: 0.6 }, animOut: fadeOut });
      put(3, 'text', { ...sub, name: nm('Подпись'), x: W / 2, y: my + mh / 2 + gap + sh / 2, start: t + 0.4, dur: d - 0.4, animIn: { type: 'slideU', dur: 0.6 }, animOut: fadeOut });
      return;
    }

    const size = fit(portrait ? 64 * k : 62 * k, sc.text.length, 80, 0.7);
    const main = text({ text: sc.text, size, align: 'left', boxW });
    const sub = sc.sub ? text({ text: sc.sub, bold: false, size: 40 * k, color: st.light, align: 'left', boxW }) : null;
    const mh = hOf(main), sh = sub ? hOf(sub) : 0, gap = 34 * k;
    const top = H * 0.5 - (mh + (sub ? gap + sh : 0)) / 2;
    put(1, 'shape', { name: nm('Полоса'), shape: 'rect', fill: st.accent, w: 10 * k, h: mh + (sub ? gap + sh : 0), x: W / 2 - boxW / 2 - 34 * k, y: H / 2, start: t + 0.1, dur: d - 0.1, animIn: { type: 'wipe', dur: 0.4 }, animOut: fadeOut });
    put(2, 'text', { ...main, name: nm('Текст'), x: W / 2, y: top + mh / 2, start: t, dur: d, animIn: { type: 'slideU', dur: 0.5 }, animOut: fadeOut });
    if (sub) put(3, 'text', { ...sub, name: nm('Подпись'), x: W / 2, y: top + mh + gap + sh / 2, start: t + 0.3, dur: d - 0.3, animIn: { type: 'fade', dur: 0.5 }, animOut: fadeOut });
  };

  let t = t0;
  const starts = [];
  plan.scenes.forEach((sc, i) => {
    starts.push(t);
    scene(sc, i, t, sc.dur);
    t += sc.dur;
  });
  const end = t;

  const voices = opt.voices || [];
  voices.forEach((m, i) => {
    if (!m) return;
    const c = mediaClip(m, P, starts[i] + 0.3);
    c.name = `Голос ${i + 1}`;
    c.dur = Math.min(c.dur, Math.max(0.2, end - c.start));
    placeClip(tl, c, A(0).id, c.start); ids.push(c.id);
  });

  const fx = opt.sfx || {};
  if (Object.keys(fx).length) {
    const cues = [{ key: st.open, t: t0 }, ...starts.slice(1).map((s) => ({ key: 'whoosh', t: Math.max(t0, s - 0.25) })), ...sfxAt];
    for (const q of cues) {
      const m = fx[q.key];
      if (!m) continue;
      const c = mediaClip(m, P, q.t);
      c.volume = q.key === 'pop' ? 0.5 : 0.7;
      c.dur = Math.min(c.dur, Math.max(0.1, end - c.start));
      placeClip(tl, c, A(1).id, c.start); ids.push(c.id);
    }
  }

  if (opt.music) {
    const m = opt.music;
    const len = Math.max(1, m.dur || 8);
    const vol = voices.some(Boolean) ? 0.16 : 0.3;
    const parts = [];
    for (let s = t0; s < end - 0.05; s += len) {
      const c = mediaClip(m, P, s);
      c.name = 'Музыка';
      c.dur = Math.min(len, end - s);
      c.volume = vol;
      parts.push(c);
    }
    if (parts.length) { parts[0].fadeIn = 0.6; parts[parts.length - 1].fadeOut = Math.min(1.5, parts[parts.length - 1].dur / 2); }
    const tr = A(2);
    for (const c of parts) { tr.clips.push(c); ids.push(c.id); }
    sortTrack(tr);
  }

  return { ids, start: t0, end };
}

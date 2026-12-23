// Если крадёте, то крадите ради реально хороших людей
import { clipEnd, makeClip, newTrack, overlaps, sortTrack, tlOf } from './model.js';

const T = { type: 'text', font: 'Montserrat', size: 80, bold: true, italic: false, color: '#FFFFFF', align: 'center', stroke: '', strokeW: 0, shadow: false, shadowColor: 'rgba(0,0,0,0.55)', bgOn: false, bgColor: '#0B7CFC', bgPad: 24, bgRadius: 14, lh: 1.15, ls: 0, upper: false };
const fade = (d = 0.4) => ({ type: 'fade', dur: d });
const anim = (type, dur = 0.5) => ({ type, dur });

export const TITLES = [
  {
    key: 'breaking', label: 'Срочная новость', dur: 6,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#03316F', fill2: '#0B7CFC', gradAngle: 0, w: W, h: 150 * k, x: W / 2, y: H - 150 * k, animIn: anim('slideU', 0.5), animOut: anim('slideD', 0.4) } },
        { type: 'text', o: { ...T, text: 'СРОЧНО', font: 'Russo One', bold: false, size: 54 * k, bgOn: true, bgColor: '#E53935', bgRadius: 8, bgPad: 16 * k, x: W * 0.06 + 120 * k, y: H - 150 * k, animIn: anim('pop', 0.5), animOut: fade(), animLoop: { type: 'blink', period: 1.4 } } },
        { type: 'text', o: { ...T, text: 'Заголовок срочной новости', size: 52 * k, align: 'left', x: W * 0.06 + 300 * k + (W * 0.5) / 2, y: H - 150 * k, boxW: W * 0.5, animIn: anim('slideL', 0.6), animOut: fade() } },
      ];
    },
  },
  {
    key: 'lower', label: 'Титр с именем', dur: 5,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const x = W * 0.07;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#0B7CFC', w: 12 * k, h: 150 * k, x: x, y: H * 0.8, animIn: anim('zoomIn', 0.4), animOut: fade() } },
        { type: 'text', o: { ...T, text: 'Имя Фамилия', size: 64 * k, align: 'left', x: x + 30 * k + 330 * k, y: H * 0.8 - 34 * k, boxW: 660 * k, shadow: true, animIn: anim('slideL', 0.5), animOut: anim('slideL', 0.4) } },
        { type: 'text', o: { ...T, text: 'журналист · California NewsDay', font: 'Inter', bold: false, size: 36 * k, color: '#CFE3FF', align: 'left', x: x + 30 * k + 330 * k, y: H * 0.8 + 40 * k, boxW: 660 * k, shadow: true, animIn: { type: 'slideL', dur: 0.7 }, animOut: anim('slideL', 0.4) } },
      ];
    },
  },
  {
    key: 'intro', label: 'Заставка CND', dur: 4,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#03316F', fill2: '#0B7CFC', gradAngle: 45, w: W, h: H, x: W / 2, y: H / 2, animOut: fade(0.5) } },
        { type: 'text', o: { ...T, text: 'CND', font: 'Unbounded', size: 260 * k, x: W / 2, y: H / 2 - 60 * k, animIn: anim('pop', 0.7), animOut: anim('zoomOut', 0.5), animLoop: { type: 'pulse', period: 1.6 } } },
        { type: 'text', o: { ...T, text: 'CALIFORNIA NEWSDAY', size: 54 * k, ls: 10 * k, x: W / 2, y: H / 2 + 130 * k, animIn: { type: 'wipe', dur: 0.9 }, animOut: fade() } },
      ];
    },
  },
  {
    key: 'quote', label: 'Цитата героя', dur: 6,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'rect', fill: 'rgba(3,10,25,0.72)', w: W, h: H, x: W / 2, y: H / 2, animIn: fade(), animOut: fade() } },
        { type: 'text', o: { ...T, text: '“', font: 'Playfair Display', size: 300 * k, color: '#0B7CFC', x: W / 2, y: H / 2 - 230 * k, animIn: anim('drop', 0.7), animOut: fade() } },
        { type: 'text', o: { ...T, text: 'Мы делаем новости честно и быстро', font: 'Playfair Display', italic: true, bold: false, size: 72 * k, boxW: Math.min(W * 0.8, 1300 * k), x: W / 2, y: H / 2, animIn: { type: 'type', dur: 1.6 }, animOut: fade() } },
        { type: 'text', o: { ...T, text: '— Имя Фамилия', font: 'Inter', bold: false, size: 40 * k, color: '#9FC7FF', x: W / 2, y: H / 2 + 170 * k, animIn: { type: 'fade', dur: 1.8 }, animOut: fade() } },
      ];
    },
  },
  {
    key: 'place', label: 'Место и дата', dur: 4,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const d = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
      return [
        { type: 'text', o: { ...T, text: `📍 Лос-Сантос · ${d}`, font: 'Inter', size: 40 * k, color: '#03316F', bgOn: true, bgColor: '#FFFFFF', bgRadius: 40 * k, bgPad: 22 * k, x: W * 0.07 + 260 * k, y: H * 0.1, animIn: anim('slideD', 0.5), animOut: anim('slideU', 0.4) } },
      ];
    },
  },
  {
    key: 'question', label: 'Вопрос зрителям', dur: 5,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'bubble', fill: '#FFFFFF', w: 760 * k, h: 360 * k, x: W / 2, y: H / 2, animIn: anim('pop', 0.5), animOut: anim('zoomIn', 0.4) } },
        { type: 'text', o: { ...T, text: 'А что думаете вы?\nПишите в комментариях', size: 52 * k, color: '#03316F', boxW: 680 * k, x: W / 2, y: H / 2 - 30 * k, animIn: { type: 'fade', dur: 0.8 }, animOut: anim('zoomIn', 0.4) } },
      ];
    },
  },
  {
    key: 'outro', label: 'Концовка выпуска', dur: 5,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#071F45', fill2: '#03316F', gradAngle: 90, w: W, h: H, x: W / 2, y: H / 2, animIn: fade(0.6) } },
        { type: 'text', o: { ...T, text: 'Спасибо за просмотр!', font: 'Unbounded', size: 96 * k, boxW: W * 0.85, x: W / 2, y: H / 2 - 70 * k, animIn: anim('zoomIn', 0.7) } },
        { type: 'text', o: { ...T, text: 'California NewsDay · AtlantWorld', font: 'Inter', bold: false, size: 44 * k, color: '#9FC7FF', x: W / 2, y: H / 2 + 60 * k, animIn: { type: 'slideU', dur: 0.9 } } },
        { type: 'shape', o: { shape: 'heart', fill: '#E5484D', w: 90 * k, h: 84 * k, x: W / 2, y: H / 2 + 180 * k, animIn: anim('pop', 1.1), animLoop: { type: 'heartbeat', period: 1 } } },
      ];
    },
  },
  {
    key: 'subs', label: 'Субтитры', dur: 3,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'text', o: { ...T, text: 'Текст субтитров', font: 'Inter', size: 50 * k, bgOn: true, bgColor: 'rgba(0,0,0,0.62)', bgPad: 16 * k, bgRadius: 10 * k, boxW: W * 0.8, x: W / 2, y: H * 0.86, animIn: fade(0.15), animOut: fade(0.15) } },
      ];
    },
  },
];

export function addTitle(P, key, t) {
  const tpl = TITLES.find((x) => x.key === key);
  if (!tpl) return [];
  const tl = tlOf(P);
  const dur = tpl.dur;
  let ceiling = tl.tracks.filter((x) => x.kind === 'v').length;
  tl.tracks.forEach((tr, i) => {
    if (tr.kind === 'v' && tr.clips.some((c) => c.start < t + dur && clipEnd(c) > t)) ceiling = Math.min(ceiling, i);
  });
  const ids = [];
  const specs = tpl.make(P);
  specs.forEach((s, n) => {
    const c = makeClip(s.type, P, { name: `${tpl.label}${specs.length > 1 ? ` ${n + 1}` : ''}`, start: t, dur, ...s.o });
    let idx = -1;
    for (let i = ceiling - 1; i >= 0; i--) {
      const tr = tl.tracks[i];
      if (tr.kind === 'v' && !tr.locked && !overlaps(tr, t, dur)) { idx = i; break; }
    }
    if (idx < 0) { idx = Math.max(0, ceiling); tl.tracks.splice(idx, 0, newTrack('v', `Видео ${tl.tracks.filter((x) => x.kind === 'v').length + 1}`)); }
    tl.tracks[idx].clips.push(c);
    sortTrack(tl.tracks[idx]);
    ceiling = idx;
    ids.push(c.id);
  });
  return ids;
}

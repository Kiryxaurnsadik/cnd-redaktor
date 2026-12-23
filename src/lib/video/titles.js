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
  {
    key: 'countdown', label: 'Обратный отсчёт 3-2-1', dur: 3.8, still: 1.3,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const num = (text, at) => ({ type: 'text', at, dur: 1, join: at > 0, o: { ...T, text, font: 'Unbounded', size: 300 * k, x: W / 2, y: H / 2, animIn: anim('pop', 0.35), animOut: anim('zoomOut', 0.2) } });
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#071F45', fill2: '#0B7CFC', gradAngle: 60, w: W, h: H, x: W / 2, y: H / 2, animOut: fade(0.3) } },
        { type: 'shape', dur: 3, o: { shape: 'ellipse', fill: 'rgba(0,0,0,0)', outline: '#FFFFFF', outlineW: 12 * k, w: 470 * k, h: 470 * k, x: W / 2, y: H / 2, animIn: anim('zoomIn', 0.4), animOut: fade(0.2), animLoop: { type: 'pulse', period: 1 } } },
        num('3', 0), num('2', 1), num('1', 2),
        { type: 'text', at: 3, dur: 0.8, join: true, o: { ...T, text: 'СТАРТ!', font: 'Unbounded', size: 150 * k, color: '#FFD400', x: W / 2, y: H / 2, animIn: anim('bounceIn', 0.45), animOut: fade(0.2) } },
      ];
    },
  },
  {
    key: 'stars', label: 'Оценка звёздами', dur: 5, still: 2.2,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'round', fill: 'rgba(5,12,28,0.82)', radius: 40 * k, w: 820 * k, h: 360 * k, x: W / 2, y: H / 2, animIn: anim('pop', 0.5), animOut: fade() } },
        { type: 'text', at: 0.2, o: { ...T, text: 'ОЦЕНКА РЕДАКЦИИ', font: 'Montserrat', size: 40 * k, ls: 6 * k, color: '#9FC7FF', x: W / 2, y: H / 2 - 105 * k, animOut: fade(), textIn: { type: 'spread', dur: 0.8, by: 'letter' } } },
        { type: 'text', at: 0.4, o: { ...T, text: '★★★★☆', font: 'Inter', size: 120 * k, color: '#FFD400', x: W / 2, y: H / 2 + 5 * k, animOut: fade(), textIn: { type: 'pop', dur: 1.2, by: 'letter' }, textLoop: { type: 'shine', period: 2.4, by: 'letter' } } },
        { type: 'text', at: 0.6, o: { ...T, text: '4 из 5', font: 'Unbounded', size: 54 * k, x: W / 2, y: H / 2 + 115 * k, animOut: fade(), textIn: { type: 'count', dur: 1.2, by: 'all' } } },
      ];
    },
  },
  {
    key: 'meme', label: 'Мем-текст', dur: 4, still: 1.8,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const M = { ...T, font: 'Oswald', size: 104 * k, upper: true, stroke: '#000000', strokeW: 7 * k, boxW: W * 0.92, x: W / 2, animOut: fade(0.2) };
      return [
        { type: 'text', o: { ...M, text: 'Когда забыл выключить эфир', y: H * 0.13, textIn: { type: 'wordsPop', dur: 0.8, by: 'word' } } },
        { type: 'text', at: 0.9, o: { ...M, text: 'а все уже смотрят', y: H * 0.87, textIn: { type: 'wordsPop', dur: 0.7, by: 'word' } } },
      ];
    },
  },
  {
    key: 'credits', label: 'Финальные титры', dur: 10, still: 4,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const text = 'California NewsDay\n\nВедущий\nИмя Фамилия\n\nОператор\nИмя Фамилия\n\nМонтаж\nИмя Фамилия\n\nAtlantWorld · Лос-Сантос';
      const size = 54 * k, lh = 1.4, th = text.split('\n').length * size * lh;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#050b16', fill2: '#0b1d3a', gradAngle: 90, w: W, h: H, x: W / 2, y: H / 2, animIn: fade(0.5), animOut: fade(0.6) } },
        { type: 'text', o: { ...T, text, font: 'Inter', bold: false, size, lh, x: W / 2, y: H + th / 2, kf: { y: [{ t: 0, v: H + th / 2, e: 'linear' }, { t: 10, v: -th / 2, e: 'linear' }] } } },
      ];
    },
  },
  {
    key: 'neon', label: 'Неоновая вывеска', dur: 5, still: 2,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'round', fill: 'rgba(0,0,0,0)', outline: '#FF3FD0', outlineW: 9 * k, radius: 80 * k, w: 980 * k, h: 330 * k, x: W / 2, y: H / 2, fx: [{ type: 'glow', v: 1.2 }], animIn: anim('fade', 0.8), animOut: fade(), animLoop: { type: 'breathe', period: 2.6 } } },
        { type: 'text', at: 0.3, o: { ...T, text: 'NEWS NIGHT', font: 'Unbounded', size: 124 * k, color: '#FFE9FB', shadowColor: '#FF3FD0', glow: 34 * k, x: W / 2, y: H / 2, animOut: fade(), textIn: { type: 'fade', dur: 1.2, by: 'letter' }, textLoop: { type: 'flicker', period: 1.6, by: 'letter' } } },
      ];
    },
  },
  {
    key: 'glitch', label: 'Глитч-заголовок', dur: 4.5, still: 1.6,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'text', o: { ...T, text: 'ВЗЛОМ ЭФИРА', font: 'Russo One', bold: false, size: 150 * k, x: W / 2, y: H / 2 - 40 * k, animOut: anim('blur', 0.4), textIn: { type: 'glitch', dur: 1.2, by: 'letter' }, textLoop: { type: 'glitch', period: 1, by: 'letter' } } },
        { type: 'text', at: 0.7, o: { ...T, text: 'срочное включение', font: 'PT Mono', bold: false, size: 48 * k, color: '#7CFFB2', x: W / 2, y: H / 2 + 90 * k, animOut: fade(), textIn: { type: 'scramble', dur: 1, by: 'letter' } } },
      ];
    },
  },
  {
    key: 'typewriter', label: 'Печатная машинка', dur: 6, still: 2.4,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const bw = Math.min(W * 0.86, 1180 * k);
      return [
        { type: 'shape', o: { shape: 'round', fill: 'rgba(8,12,20,0.86)', radius: 18 * k, w: bw, h: 250 * k, x: W / 2, y: H / 2, animIn: anim('zoomIn', 0.3), animOut: fade(0.3) } },
        { type: 'text', at: 0.3, o: { ...T, text: 'Лос-Сантос, 23 декабря.\nНачинаем выпуск новостей.', font: 'JetBrains Mono', bold: false, size: 52 * k, align: 'left', boxW: bw - 90 * k, x: W / 2, y: H / 2, animOut: fade(0.3), textIn: { type: 'type', dur: 2.6, by: 'letter' } } },
      ];
    },
  },
  {
    key: 'glide', label: 'Скользящий заголовок', dur: 5, still: 1.6,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'shape', o: { shape: 'rect', fill: '#FFFFFF', w: 760 * k, h: 6 * k, x: W / 2, y: H / 2, animIn: anim('wipe', 0.6), animOut: anim('wipe', 0.4) } },
        { type: 'text', at: 0.2, o: { ...T, text: 'ГЛАВНАЯ ТЕМА', font: 'Unbounded', size: 92 * k, x: W / 2, y: H / 2 - 72 * k, textIn: { type: 'mask', dur: 0.8, by: 'line' }, textOut: { type: 'mask', dur: 0.5, by: 'line' } } },
        { type: 'text', at: 0.45, o: { ...T, text: 'выпуска California NewsDay', font: 'Inter', bold: false, size: 46 * k, color: '#CFE3FF', x: W / 2, y: H / 2 + 56 * k, textIn: { type: 'slide', dur: 0.9, by: 'word' }, textOut: { type: 'fade', dur: 0.4, by: 'word' } } },
      ];
    },
  },
  {
    key: 'split', label: 'Титр-разрез', dur: 5, still: 1.8,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      const x = W * 0.07, y = H * 0.8, pw = 720 * k;
      return [
        { type: 'shape', o: { shape: 'rect', fill: 'rgba(3,22,52,0.9)', w: pw, h: 150 * k, x: x + pw / 2, y, animIn: anim('wipe', 0.5), animOut: anim('wipe', 0.4) } },
        { type: 'shape', o: { shape: 'rect', fill: '#0B7CFC', w: 12 * k, h: 150 * k, x, y, animIn: anim('zoomIn', 0.3), animOut: fade() } },
        { type: 'text', at: 0.25, o: { ...T, text: 'Имя Фамилия', size: 62 * k, align: 'left', boxW: pw - 70 * k, x: x + 40 * k + (pw - 70 * k) / 2, y: y - 30 * k, textIn: { type: 'mask', dur: 0.6, by: 'line' }, textOut: { type: 'mask', dur: 0.4, by: 'line' } } },
        { type: 'text', at: 0.45, o: { ...T, text: 'журналист · California NewsDay', font: 'Inter', bold: false, size: 36 * k, color: '#9FC7FF', align: 'left', boxW: pw - 70 * k, x: x + 40 * k + (pw - 70 * k) / 2, y: y + 38 * k, textIn: { type: 'mask', dur: 0.6, by: 'line' }, textOut: { type: 'mask', dur: 0.4, by: 'line' } } },
      ];
    },
  },
  {
    key: 'groovy', label: 'Грув', dur: 4, still: 1.7,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'text', o: { ...T, text: 'ВЕЧЕРИНКА', font: 'Rubik Mono One', bold: false, size: 150 * k, color: '#FF5FA2', color2: '#FFD400', stroke: '#2B0B3F', strokeW: 10 * k, x: W / 2, y: H / 2 - 40 * k, animOut: anim('zoomBlur', 0.4), textIn: { type: 'spring', dur: 1.2, by: 'letter' }, textLoop: { type: 'wave', period: 1.4, by: 'letter' } } },
        { type: 'text', at: 0.7, o: { ...T, text: 'в пятницу в 20:00', font: 'Pacifico', bold: false, size: 64 * k, color: '#FFFFFF', x: W / 2, y: H / 2 + 110 * k, animOut: fade(), textIn: { type: 'words', dur: 0.8, by: 'word' } } },
      ];
    },
  },
  {
    key: 'fact', label: 'Цифра дня', dur: 5, still: 2.2,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'text', o: { ...T, text: '25 000 $', font: 'Unbounded', size: 180 * k, color: '#FFFFFF', color2: '#8CC0FF', x: W / 2, y: H / 2 - 50 * k, animIn: anim('pop', 0.5), animOut: fade(), textIn: { type: 'count', dur: 1.8, by: 'all' } } },
        { type: 'text', at: 0.6, o: { ...T, text: 'собрали на благотворительность', font: 'Inter', bold: false, size: 48 * k, color: '#CFE3FF', boxW: Math.min(W * 0.84, 1100 * k), x: W / 2, y: H / 2 + 100 * k, animOut: fade(), textIn: { type: 'words', dur: 1, by: 'word' } } },
      ];
    },
  },
  {
    key: 'punch', label: 'Слова-удары', dur: 4, still: 1.6,
    make: (P) => {
      const k = Math.min(P.w, P.h) / 1080, W = P.w, H = P.h;
      return [
        { type: 'text', o: { ...T, text: 'НЕ ПРОПУСТИТЕ ГЛАВНОЕ', font: 'Montserrat', size: 132 * k, boxW: Math.min(W * 0.84, 1400 * k), stroke: '#03316F', strokeW: 6 * k, x: W / 2, y: H / 2, animOut: anim('zoomOut', 0.3), textIn: { type: 'wordsPop', dur: 1.4, by: 'word' }, animLoop: { type: 'pulse', period: 1.2 } } },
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
  let prev = -1;
  specs.forEach((s, n) => {
    const at = t + (s.at || 0), d = s.dur ?? dur - (s.at || 0);
    const c = makeClip(s.type, P, { name: `${tpl.label}${specs.length > 1 ? ` ${n + 1}` : ''}`, start: at, dur: d, ...s.o });
    let idx = -1;
    if (s.join && prev >= 0 && !overlaps(tl.tracks[prev], at, d)) idx = prev;
    for (let i = ceiling - 1; idx < 0 && i >= 0; i--) {
      const tr = tl.tracks[i];
      if (tr.kind === 'v' && !tr.locked && !overlaps(tr, at, d)) idx = i;
    }
    if (idx < 0) { idx = Math.max(0, ceiling); tl.tracks.splice(idx, 0, newTrack('v', `Видео ${tl.tracks.filter((x) => x.kind === 'v').length + 1}`)); }
    tl.tracks[idx].clips.push(c);
    sortTrack(tl.tracks[idx]);
    ceiling = idx;
    prev = idx;
    ids.push(c.id);
  });
  return ids;
}

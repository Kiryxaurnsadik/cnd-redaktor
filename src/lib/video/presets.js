// Если крадёте, то крадите ради реально хороших людей
export const FILTERS = {
  none: { label: 'Без фильтра', css: '' },
  vivid: { label: 'Сочный', css: 'saturate(1.45) contrast(1.08)' },
  bw: { label: 'Чёрно-белый', css: 'grayscale(1) contrast(1.1)' },
  noir: { label: 'Нуар', css: 'grayscale(1) contrast(1.5) brightness(0.9)' },
  sepia: { label: 'Сепия', css: 'sepia(0.85)' },
  warm: { label: 'Тёплый', css: 'sepia(0.25) saturate(1.25) brightness(1.03)' },
  cool: { label: 'Холодный', css: 'saturate(1.05) hue-rotate(12deg) brightness(1.02)', tint: ['#4f8cff', 0.12] },
  vintage: { label: 'Винтаж', css: 'sepia(0.45) contrast(0.9) brightness(1.05) saturate(0.8)' },
  cinema: { label: 'Кино', css: 'contrast(1.2) saturate(0.85) brightness(0.95)', tint: ['#0a7f8f', 0.1] },
  fade: { label: 'Выцветший', css: 'contrast(0.82) brightness(1.1) saturate(0.75)' },
  neon: { label: 'Неон', css: 'saturate(2) contrast(1.2)', tint: ['#d02cff', 0.12] },
  night: { label: 'Ночной город', css: 'brightness(0.82) contrast(1.15) saturate(0.7)', tint: ['#1b3d9a', 0.22] },
  gold: { label: 'Золотой час', css: 'saturate(1.2) contrast(1.05)', tint: ['#ffae3c', 0.18] },
  cnd: { label: 'CND синий', css: 'contrast(1.1) saturate(0.9)', tint: ['#0B7CFC', 0.16] },
  mono: { label: 'Синий монохром', css: 'grayscale(1) contrast(1.1)', tint: ['#0B7CFC', 0.35] },
  matrix: { label: 'Матрица', css: 'saturate(0.6) contrast(1.2)', tint: ['#00ff66', 0.16] },
};

export const ADJ = {
  bright: { label: 'Яркость', min: -1, max: 1, step: 0.01 },
  contrast: { label: 'Контраст', min: -1, max: 1, step: 0.01 },
  sat: { label: 'Насыщенность', min: -1, max: 1, step: 0.01 },
  hue: { label: 'Оттенок', min: -180, max: 180, step: 1 },
  temp: { label: 'Температура', min: -1, max: 1, step: 0.01 },
  blur: { label: 'Размытие', min: 0, max: 40, step: 0.5 },
  vignette: { label: 'Виньетка', min: 0, max: 1, step: 0.01 },
  grain: { label: 'Зерно', min: 0, max: 1, step: 0.01 },
};

export const FX = {
  shake: { label: 'Тряска камеры', cat: 'Движение' },
  zoompulse: { label: 'Зум-пульс', cat: 'Движение' },
  drift: { label: 'Плавный наезд', cat: 'Движение' },
  flash: { label: 'Вспышка в начале', cat: 'Свет' },
  strobe: { label: 'Стробоскоп', cat: 'Свет' },
  glow: { label: 'Свечение', cat: 'Свет' },
  vignette: { label: 'Тёмные края', cat: 'Свет' },
  rgb: { label: 'RGB-сдвиг', cat: 'Глитч', layer: true },
  glitch: { label: 'Глитч', cat: 'Глитч', layer: true },
  vhs: { label: 'VHS-кассета', cat: 'Глитч', layer: true },
  pixelate: { label: 'Пиксели', cat: 'Стиль', layer: true },
  mirror: { label: 'Зеркало', cat: 'Стиль' },
  film: { label: 'Старая плёнка', cat: 'Стиль' },
  scan: { label: 'Строки ТВ', cat: 'Стиль' },
  grain: { label: 'Шум', cat: 'Стиль' },
  blurfx: { label: 'Размытие', cat: 'Стиль' },
  invert: { label: 'Негатив', cat: 'Стиль' },
  posterize: { label: 'Комикс', cat: 'Стиль' },
};

export const TRANSITIONS = {
  fade: 'Растворение',
  black: 'Через чёрный',
  white: 'Через белый',
  flash: 'Вспышка',
  wipeL: 'Шторка вправо',
  wipeR: 'Шторка влево',
  wipeU: 'Шторка вверх',
  wipeD: 'Шторка вниз',
  slideL: 'Наплыв справа',
  slideR: 'Наплыв слева',
  push: 'Толчок',
  pushU: 'Толчок вверх',
  zoom: 'Зум',
  zoomOut: 'Отдаление',
  blur: 'Размытие',
  circle: 'Круг',
  diamond: 'Ромб',
  spin: 'Поворот',
  glitch: 'Глитч',
  bars: 'Полосы',
};

export const ANIM_IN = {
  fade: 'Появление', slideL: 'Выезд слева', slideR: 'Выезд справа', slideU: 'Выезд снизу', slideD: 'Выезд сверху',
  zoomIn: 'Приближение', zoomOut: 'Отдаление', pop: 'Пружинка', spin: 'Вращение', blur: 'Из размытия', wipe: 'Шторка', drop: 'Падение',
  rise: 'Всплытие', bounceIn: 'Прыжок', roll: 'Выкат', swingIn: 'Качель', zoomBlur: 'Рывок с размытием', shakeIn: 'Удар', type: 'Печатная машинка (текст)',
};
export const ANIM_OUT = {
  fade: 'Исчезание', slideL: 'Уезд влево', slideR: 'Уезд вправо', slideU: 'Уезд вниз', slideD: 'Уезд вверх',
  zoomIn: 'Уменьшение', zoomOut: 'Увеличение', spin: 'Вращение', blur: 'В размытие', wipe: 'Шторка',
  rise: 'Уход вниз', pop: 'Схлопывание', roll: 'Укат', fall: 'Падение вниз', zoomBlur: 'Рывок с размытием',
};
export const ANIM_LOOP = {
  pulse: 'Пульс', float: 'Покачивание', shake: 'Тряска', swing: 'Маятник', blink: 'Мигание', spin: 'Вращение', kenburns: 'Медленный наезд', heartbeat: 'Сердцебиение',
  hop: 'Подпрыгивание', wiggle: 'Виляние', breathe: 'Дыхание', orbit: 'Кружение',
};

export const TEXT_IN = {
  type: { label: 'Печатная машинка', by: 'letter', k: 1 },
  fade: { label: 'Буквы проявляются', by: 'letter' },
  rise: { label: 'Всплытие', by: 'letter' },
  words: { label: 'Слова по очереди', fx: 'rise', by: 'word' },
  drop: { label: 'Падение с отскоком', by: 'letter' },
  pop: { label: 'Выскакивают', by: 'letter' },
  wordsPop: { label: 'Слова выпрыгивают', fx: 'pop', by: 'word' },
  spring: { label: 'Пружинки', by: 'letter' },
  zoom: { label: 'Из глубины', by: 'letter' },
  blur: { label: 'Из тумана', by: 'letter' },
  flip: { label: 'Переворот', by: 'letter' },
  spin: { label: 'Вращение', by: 'letter' },
  slide: { label: 'Наплыв', by: 'letter' },
  spread: { label: 'Сборка', by: 'letter', k: 0.12 },
  mask: { label: 'Из-под строки', by: 'line', k: 0.5 },
  scramble: { label: 'Хакер', by: 'letter', k: 0.5 },
  glitch: { label: 'Глитч', by: 'letter', k: 0.4 },
  count: { label: 'Счётчик чисел', by: 'all' },
};
export const TEXT_OUT = {
  fade: { label: 'Буквы гаснут', by: 'letter' },
  rise: { label: 'Уходят вниз', by: 'letter' },
  words: { label: 'Слова по очереди', fx: 'rise', by: 'word' },
  drop: { label: 'Улетают вверх', by: 'letter' },
  pop: { label: 'Сжимаются', by: 'letter' },
  zoom: { label: 'В глубину', by: 'letter' },
  blur: { label: 'В туман', by: 'letter' },
  flip: { label: 'Переворот', by: 'letter' },
  spin: { label: 'Вращение', by: 'letter' },
  slide: { label: 'Уплывают', by: 'letter' },
  spread: { label: 'Разлёт', by: 'letter', k: 0.12 },
  mask: { label: 'Под строку', by: 'line', k: 0.5 },
  type: { label: 'Стирание', by: 'letter', k: 1, fwd: true },
  scramble: { label: 'Хакер', by: 'letter', k: 0.5 },
  glitch: { label: 'Глитч', by: 'letter', k: 0.4 },
};
export const TEXT_LOOP = {
  wave: { label: 'Волна', by: 'letter' },
  bounce: { label: 'Прыжки', by: 'letter' },
  jiggle: { label: 'Дрожь', by: 'letter' },
  swing: { label: 'Качели', by: 'letter' },
  pulse: { label: 'Пульс', by: 'letter' },
  rainbow: { label: 'Радуга', by: 'letter' },
  flicker: { label: 'Неон мерцает', by: 'letter' },
  glitch: { label: 'Глитч', by: 'letter' },
  shine: { label: 'Блик', by: 'letter' },
  karaoke: { label: 'Караоке', by: 'word' },
};
export const TEXT_UNITS = { letter: 'Буквы', word: 'Слова', line: 'Строки', all: 'Целиком' };

export function textAnimDur(kind, type, c) {
  const n = String(c?.text || '').replace(/\s+/g, '').length || 6;
  const words = String(c?.text || '').trim().split(/\s+/).filter(Boolean).length || 1;
  const by = (kind === 'in' ? TEXT_IN : TEXT_OUT)[type]?.by;
  let d = by === 'word' ? 0.35 + words * 0.12 : by === 'line' ? 0.8 : 0.5 + n * 0.035;
  if (type === 'type') d = n * 0.06;
  if (type === 'count') d = 1.6;
  if (type === 'scramble' || type === 'glitch') d = Math.max(d, 1.1);
  return Math.round(Math.max(0.4, Math.min(3.5, d, (c?.dur || 4) * 0.45)) * 20) / 20;
}

export const BLENDS = {
  'source-over': 'Обычный', multiply: 'Умножение', screen: 'Осветление', overlay: 'Перекрытие', darken: 'Замена тёмным', lighten: 'Замена светлым',
  'color-dodge': 'Осветление основы', 'color-burn': 'Затемнение основы', 'hard-light': 'Жёсткий свет', 'soft-light': 'Мягкий свет',
  difference: 'Разница', exclusion: 'Исключение', hue: 'Цветовой тон', saturation: 'Насыщенность', color: 'Цветность', luminosity: 'Яркость',
};

export const MASKS = { none: 'Без маски', circle: 'Круг', round: 'Скруглённый', heart: 'Сердце', star: 'Звезда', hex: 'Шестиугольник', diamond: 'Ромб', arch: 'Арка' };

export const VOICES = {
  none: 'Без эффекта', clean: 'Чистый голос', tel: 'Телефон', radio: 'Рация', robot: 'Робот', echo: 'Эхо', hall: 'Большой зал', mega: 'Мегафон', under: 'Под водой', deep: 'Басы', bright: 'Звонкий',
};

export const BG_FILLS = { none: 'Нет', blur: 'Размытие', dark: 'Тёмное размытие', color: 'Цвет' };

export const LAYOUTS = {
  lr: { label: 'Рядом', n: 2, cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
  tb: { label: 'Сверху и снизу', n: 2, cells: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
  pip: { label: 'Картинка в картинке', n: 2, cells: [[0, 0, 1, 1], [0.64, 0.06, 0.32, 0.32]] },
  three: { label: 'Три в ряд', n: 3, cells: [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]] },
  big: { label: 'Один большой', n: 3, cells: [[0, 0, 0.66, 1], [0.66, 0, 0.34, 0.5], [0.66, 0.5, 0.34, 0.5]] },
  grid: { label: 'Сетка 2×2', n: 4, cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
};

export const STICKERS = [
  { cat: 'Реакции', list: ['😂', '😍', '😮', '😢', '😡', '🤯', '🥳', '😎', '🤔', '🙈', '👀', '💀'] },
  { cat: 'Жесты', list: ['👍', '👎', '👏', '🙌', '🤝', '✌️', '👉', '👈', '👆', '👇', '💪', '🫡'] },
  { cat: 'Знаки', list: ['❤️', '🔥', '⭐', '✨', '💯', '❗', '❓', '✅', '❌', '⚡', '💥', '🎯'] },
  { cat: 'Новости', list: ['📰', '🎤', '📺', '📷', '🎥', '📢', '🚨', '🚓', '🚑', '🏛️', '💰', '🏆'] },
  { cat: 'Праздник', list: ['🎉', '🎊', '🎁', '🎂', '🎈', '🍾', '🎆', '🌟', '🎄', '🎃', '💐', '🕺'] },
];
export const STICKER_LOOPS = { float: 'Покачивание', pulse: 'Пульс', swing: 'Маятник', hop: 'Подпрыгивание', spin: 'Вращение', heartbeat: 'Сердцебиение', none: 'Без движения' };
export const WORD_STICKERS = [
  { key: 'sub', label: 'ПОДПИШИСЬ', o: { text: '🔔 ПОДПИШИСЬ', bgOn: true, bgColor: '#E53935', bgRadius: 40, bgPad: 22, size: 54, font: 'Montserrat' }, loop: 'pulse' },
  { key: 'like', label: 'ЛАЙК', o: { text: '👍 ЛАЙК', bgOn: true, bgColor: '#0B7CFC', bgRadius: 40, bgPad: 22, size: 54, font: 'Montserrat' }, loop: 'hop' },
  { key: 'new', label: 'НОВОЕ', o: { text: 'NEW', bgOn: true, bgColor: '#FFD400', color: '#111111', bgRadius: 10, bgPad: 16, size: 60, font: 'Russo One', bold: false }, loop: 'swing' },
  { key: 'live', label: 'В ЭФИРЕ', o: { text: '● В ЭФИРЕ', bgOn: true, bgColor: '#E53935', bgRadius: 8, bgPad: 16, size: 44, font: 'Inter' }, loop: 'blink' },
  { key: 'wow', label: 'ВАУ!', o: { text: 'ВАУ!', size: 130, font: 'Days One', bold: false, color: '#FFD400', stroke: '#E53935', strokeW: 8 }, loop: 'heartbeat' },
  { key: 'omg', label: 'ЧТО?!', o: { text: 'ЧТО?!', size: 120, font: 'Rubik Mono One', bold: false, color: '#FFFFFF', stroke: '#111111', strokeW: 8 }, loop: 'shake' },
];

export const SHAPES = { rect: 'Прямоугольник', round: 'Скруглённый', ellipse: 'Круг', triangle: 'Треугольник', star: 'Звезда', diamond: 'Ромб', arrow: 'Стрелка', line: 'Линия', heart: 'Сердце', bubble: 'Реплика' };

const TB = { type: 'text', font: 'Montserrat', size: 96, bold: true, italic: false, color: '#FFFFFF', align: 'center', stroke: '', strokeW: 0, shadow: true, shadowColor: 'rgba(0,0,0,0.55)', bgOn: false, bgColor: '#0B7CFC', bgPad: 24, bgRadius: 14, lh: 1.15, ls: 0, upper: false };

export const TEXT_PRESETS = [
  { key: 'title', label: 'Заголовок', o: { ...TB, text: 'Заголовок', size: 120 } },
  { key: 'sub', label: 'Подзаголовок', o: { ...TB, text: 'Подзаголовок', size: 56, bold: false, font: 'Inter' } },
  { key: 'body', label: 'Обычный текст', o: { ...TB, text: 'Обычный текст', size: 44, bold: false, font: 'Inter', shadow: false } },
  { key: 'caption', label: 'Субтитры', y: 0.86, o: { ...TB, text: 'Текст субтитров', size: 52, font: 'Inter', bgOn: true, bgColor: 'rgba(0,0,0,0.6)', bgPad: 18, bgRadius: 10, shadow: false } },
  { key: 'lower', label: 'Титр с именем', y: 0.8, x: 0.3, o: { ...TB, text: 'Имя Фамилия\nдолжность · California NewsDay', size: 44, align: 'left', bgOn: true, bgColor: '#0B7CFC', shadow: false, font: 'Inter' } },
  { key: 'breaking', label: 'СРОЧНО', y: 0.12, x: 0.18, o: { ...TB, text: 'СРОЧНО', size: 64, font: 'Russo One', bold: false, bgOn: true, bgColor: '#E53935', bgRadius: 8, shadow: false } },
  { key: 'quote', label: 'Цитата', o: { ...TB, text: '«Яркая цитата героя»', size: 72, font: 'Playfair Display', italic: true, bold: false } },
  { key: 'neon', label: 'Неон', o: { ...TB, text: 'НЕОН', size: 130, font: 'Unbounded', color: '#FFFFFF', shadowColor: '#FF4FD8', stroke: '', shadow: true, glow: 30 } },
  { key: 'outline', label: 'Контур', o: { ...TB, text: 'КОНТУР', size: 130, font: 'Russo One', bold: false, color: 'rgba(0,0,0,0)', stroke: '#FFFFFF', strokeW: 4, shadow: false } },
  { key: 'mc', label: 'Minecraft', o: { ...TB, text: 'AtlantWorld', size: 90, font: 'Minecraft Ten', bold: false, color: '#FFFFFF', stroke: '#3B3B3B', strokeW: 6 } },
  { key: 'paper', label: 'Газетный', o: { ...TB, text: 'CALIFORNIA NEWSDAY', size: 84, font: 'Old Standard TT', color: '#111111', bgOn: true, bgColor: '#F1EDE4', shadow: false } },
  { key: 'tag', label: 'Плашка-рубрика', y: 0.1, x: 0.15, o: { ...TB, text: 'ЭКСКЛЮЗИВ', size: 40, font: 'Montserrat', bgOn: true, bgColor: '#FFFFFF', color: '#03316F', bgRadius: 40, shadow: false, ls: 4 } },
  { key: 'a-type', anim: true, label: 'Печатная машинка', dur: 5, o: { ...TB, text: 'Печатаю новость…', size: 64, font: 'JetBrains Mono', bold: false, shadow: false, bgOn: true, bgColor: 'rgba(8,12,20,0.84)', bgPad: 24, bgRadius: 10, animIn: null, animOut: { type: 'fade', dur: 0.3 }, textIn: { type: 'type', dur: 1.6, by: 'letter' } } },
  { key: 'a-words', anim: true, label: 'Слова по очереди', o: { ...TB, text: 'Каждое слово по очереди', size: 84, font: 'Montserrat', animIn: null, animOut: null, textIn: { type: 'words', dur: 1.2, by: 'word' }, textOut: { type: 'words', dur: 0.6, by: 'word' } } },
  { key: 'a-plunge', anim: true, label: 'Из глубины', o: { ...TB, text: 'ГЛАВНОЕ ЗА ДЕНЬ', size: 104, font: 'Montserrat', animIn: null, textIn: { type: 'zoom', dur: 1.1, by: 'letter' } } },
  { key: 'a-bounce', anim: true, label: 'Прыгающие буквы', o: { ...TB, text: 'УРА!', size: 170, font: 'Days One', bold: false, color: '#FFD400', stroke: '#03316F', strokeW: 9, animIn: null, textIn: { type: 'spring', dur: 1.2, by: 'letter' }, textLoop: { type: 'bounce', period: 1.4, by: 'letter' } } },
  { key: 'a-neon', anim: true, label: 'Неон мерцает', o: { ...TB, text: 'ОТКРЫТО', size: 130, font: 'Unbounded', color: '#FFE9FB', shadowColor: '#FF3FD0', glow: 34, animIn: null, textIn: { type: 'fade', dur: 1.1, by: 'letter' }, textLoop: { type: 'flicker', period: 1.6, by: 'letter' } } },
  { key: 'a-glitch', anim: true, label: 'Глитч', o: { ...TB, text: 'СБОЙ СИСТЕМЫ', size: 110, font: 'Russo One', bold: false, animIn: null, textIn: { type: 'glitch', dur: 1.1, by: 'letter' }, textLoop: { type: 'glitch', period: 1, by: 'letter' } } },
  { key: 'a-hacker', anim: true, label: 'Хакер', o: { ...TB, text: 'ДОСТУП ОТКРЫТ', size: 88, font: 'PT Mono', color: '#3BFF7A', shadowColor: '#00FF66', glow: 16, animIn: null, textIn: { type: 'scramble', dur: 1.5, by: 'letter' } } },
  { key: 'a-rainbow', anim: true, label: 'Радуга', o: { ...TB, text: 'ПРАЗДНИК', size: 124, font: 'Rubik Mono One', bold: false, stroke: '#16121f', strokeW: 6, animIn: null, textIn: { type: 'pop', dur: 0.9, by: 'letter' }, textLoop: { type: 'rainbow', period: 2.5, by: 'letter' } } },
  { key: 'a-wave', anim: true, label: 'Волна', o: { ...TB, text: 'Лето в Лос-Сантосе', size: 104, font: 'Lobster', bold: false, color: '#FFF3C4', animIn: null, textIn: { type: 'rise', dur: 1, by: 'letter' }, textLoop: { type: 'wave', period: 1.6, by: 'letter' } } },
  { key: 'a-shine', anim: true, label: 'Золотой блик', o: { ...TB, text: 'ЭКСКЛЮЗИВ', size: 124, font: 'Montserrat', color: '#FFE08A', color2: '#C8901A', ls: 8, animIn: null, textIn: { type: 'spread', dur: 1, by: 'letter' }, textLoop: { type: 'shine', period: 2.2, by: 'letter' } } },
  { key: 'a-mask', anim: true, label: 'Из-под строки', o: { ...TB, text: 'Две строки\nвыезжают снизу', size: 88, font: 'Oswald', animIn: null, animOut: null, textIn: { type: 'mask', dur: 0.9, by: 'line' }, textOut: { type: 'mask', dur: 0.6, by: 'line' } } },
  { key: 'a-flip', anim: true, label: 'Переворот', o: { ...TB, text: 'ПЕРЕВОРОТ', size: 116, font: 'Unbounded', color: '#9FD3FF', animIn: null, textIn: { type: 'flip', dur: 1, by: 'letter' }, textLoop: { type: 'swing', period: 2, by: 'letter' } } },
  { key: 'a-count', anim: true, label: 'Счётчик', o: { ...TB, text: '1 000 000', size: 160, font: 'Unbounded', animIn: null, textIn: { type: 'count', dur: 1.8, by: 'all' }, animLoop: null } },
  { key: 'a-karaoke', anim: true, label: 'Караоке-субтитры', y: 0.84, o: { ...TB, text: 'Слова подсвечиваются по очереди', size: 58, font: 'Montserrat', bgOn: true, bgColor: 'rgba(0,0,0,0.55)', bgPad: 18, bgRadius: 12, shadow: false, hl: '#FFD400', animIn: { type: 'fade', dur: 0.2 }, animOut: { type: 'fade', dur: 0.2 }, textLoop: { type: 'karaoke', by: 'word' } } },
];

export const SHAPE_PRESETS = [
  { key: 'bar', label: 'Полоса CND', o: { shape: 'rect', fill: '#0B7CFC', fill2: '#03316F', gradAngle: 0, w: 1920, h: 140, yk: 0.85 } },
  { key: 'plate', label: 'Плашка', o: { shape: 'round', fill: '#FFFFFF', w: 640, h: 120, radius: 60 } },
  { key: 'circle', label: 'Круг', o: { shape: 'ellipse', fill: '#0B7CFC', w: 360, h: 360 } },
  { key: 'ring', label: 'Кольцо', o: { shape: 'ellipse', fill: 'rgba(0,0,0,0)', outline: '#FFFFFF', outlineW: 10, w: 360, h: 360 } },
  { key: 'star', label: 'Звезда', o: { shape: 'star', fill: '#FFD400', w: 260, h: 260 } },
  { key: 'arrow', label: 'Стрелка', o: { shape: 'arrow', fill: '#FFFFFF', w: 360, h: 160 } },
  { key: 'line', label: 'Линия', o: { shape: 'line', fill: '#FFFFFF', w: 600, h: 8 } },
  { key: 'shade', label: 'Тень снизу', o: { shape: 'rect', fill: 'rgba(0,0,0,0)', fill2: 'rgba(0,0,0,0.85)', gradAngle: 90, fillTop: 'rgba(0,0,0,0)', w: 1920, h: 540, yk: 0.75 } },
  { key: 'bubble', label: 'Реплика', o: { shape: 'bubble', fill: '#FFFFFF', w: 520, h: 300 } },
  { key: 'heart', label: 'Сердце', o: { shape: 'heart', fill: '#E5484D', w: 260, h: 240 } },
];

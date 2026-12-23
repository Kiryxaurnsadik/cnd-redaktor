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
  zoomIn: 'Приближение', zoomOut: 'Отдаление', pop: 'Пружинка', spin: 'Вращение', blur: 'Из размытия', wipe: 'Шторка', drop: 'Падение', type: 'Печатная машинка (текст)',
};
export const ANIM_OUT = {
  fade: 'Исчезание', slideL: 'Уезд влево', slideR: 'Уезд вправо', slideU: 'Уезд вниз', slideD: 'Уезд вверх',
  zoomIn: 'Уменьшение', zoomOut: 'Увеличение', spin: 'Вращение', blur: 'В размытие', wipe: 'Шторка',
};
export const ANIM_LOOP = {
  pulse: 'Пульс', float: 'Покачивание', shake: 'Тряска', swing: 'Маятник', blink: 'Мигание', spin: 'Вращение', kenburns: 'Медленный наезд', heartbeat: 'Сердцебиение',
};

export const BLENDS = {
  'source-over': 'Обычный', multiply: 'Умножение', screen: 'Осветление', overlay: 'Перекрытие', darken: 'Замена тёмным', lighten: 'Замена светлым',
  'color-dodge': 'Осветление основы', 'color-burn': 'Затемнение основы', 'hard-light': 'Жёсткий свет', 'soft-light': 'Мягкий свет',
  difference: 'Разница', exclusion: 'Исключение', hue: 'Цветовой тон', saturation: 'Насыщенность', color: 'Цветность', luminosity: 'Яркость',
};

export const MASKS = { none: 'Без маски', circle: 'Круг', round: 'Скруглённый', heart: 'Сердце', star: 'Звезда', hex: 'Шестиугольник', diamond: 'Ромб', arch: 'Арка' };

export const VOICES = {
  none: 'Без эффекта', tel: 'Телефон', radio: 'Рация', robot: 'Робот', echo: 'Эхо', hall: 'Большой зал', mega: 'Мегафон', under: 'Под водой', deep: 'Басы', bright: 'Звонкий',
};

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

// Если крадёте, то крадите ради реально хороших людей
import { BRAND } from './brand.js';
import { BUBBLES, ICONS, LINES, SHAPES, chartSpec, tableSpec } from './elements.js';
import { tweet } from './quicktpl.js';

const base = { opacity: 1, rotation: 0 };
const T = (o) => ({ type: 'text', fontFamily: 'Inter', fontSize: 32, fill: '#111111', align: 'left', fontStyle: 'normal', lineHeight: 1.25, letterSpacing: 0, ...base, ...o });
const R = (o) => ({ type: 'rect', fill: '#0B7CFC', cornerRadius: 0, ...base, ...o });
const L = (o) => ({ type: 'line', stroke: '#111111', strokeWidth: 2, ...base, ...o });
const P = (o) => ({ type: 'placeholder', fill: '#C9C4B8', label: 'Перетащите фото', ...base, ...o });
const I = (o) => ({ type: 'image', ...base, ...o });
const E = (o) => ({ type: 'ellipse', fill: '#0B7CFC', ...base, ...o });
const ALL_SHAPES = [...SHAPES, ...LINES, ...BUBBLES, ...ICONS];
const SH = (id, o) => { const s = ALL_SHAPES.find((x) => x.id === id); return { type: 'shape', path: s.path, outline: !!s.outline, fill: '#0B7CFC', strokeWidth: s.outline ? 4 : 0, ...base, name: s.name, ...o }; };
const CH = (kind, o) => ({ ...chartSpec(kind), ...base, ...o });
const TB = (o) => ({ ...tableSpec(4, 3, o.style || 'cnd'), ...base, ...o });
const A = (type, delay, dur = 0.7) => ({ anim: { type, delay, dur } });
const LOGO_W = (x, y, s = 90, o = {}) => I({ x, y, width: s, height: s, src: BRAND.iconWhite, locked: true, name: 'Логотип CND', ...o });
const LOGO_C = (x, y, s = 90) => I({ x, y, width: s, height: s, src: BRAND.icon, locked: true, name: 'Логотип CND' });
const LOGO_H = (x, y, w = 240) => I({ x, y, width: w, height: Math.round(w * 0.246), src: BRAND.horizontal, locked: true, name: 'Логотип CND' });
const GLASS = { fill: 'rgba(255,255,255,0.08)', gradient: { type: 'linear', from: 'rgba(255,255,255,0.20)', to: 'rgba(255,255,255,0.04)', angle: 90 }, stroke: 'rgba(255,255,255,0.34)', strokeWidth: 1.5, shadow: { color: '#000000', blur: 30, x: 0, y: 10, opacity: 0.35 } };
const G = (o) => R({ ...GLASS, name: 'Стекло', ...o });
const S = { city: './samples/city.jpg', street: './samples/street.jpg', event: './samples/event.jpg', shop: './samples/shop.jpg' };
const tpl = (id, name, kind, tags, doc) => ({ id, name, kind, tags, official: true, author: 'CND', doc });

const CRIME_TXT = 'Погоня началась около полуночи на Вайнвуд-бульваре, когда патруль заметил спорткар без номеров. Водитель проигнорировал требование остановиться и ушёл в сторону центра. За ним последовали четыре экипажа полиции штата и вертолёт.\n\nПо словам очевидцев, машина несколько раз выезжала на встречную полосу и едва не сбила пешехода у светофора. Пострадавших, к счастью, нет.';
const CRIME_TXT2 = 'У здания мэрии водитель бросил автомобиль и попытался скрыться пешком, но был задержан через несколько минут. В салоне нашли сумку с наличными.\n\nВ полиции штата сообщили, что подозреваемый уже проходил по делу об ограблении магазина. Расследование продолжается, редакция CND следит за развитием событий.';

const NP_CRIME = tpl('cnd-np-crime', 'Криминальная хроника', 'Газета', ['газета', 'криминал', 'полиция', 'хроника', 'a4', 'сводка'], {
  width: 1414, height: 2000, background: '#EFEBE3',
  elements: [
    R({ x: 0, y: 0, width: 1414, height: 150, fill: '#111111', name: 'Шапка' }),
    T({ x: 57, y: 36, width: 900, text: 'КРИМИНАЛЬНАЯ ХРОНИКА', fontFamily: 'Oswald', fontSize: 70, fill: '#FFFFFF', letterSpacing: 2, lineHeight: 1.1, name: 'Рубрика' }),
    R({ x: 1000, y: 51, width: 220, height: 48, fill: '#C62828', cornerRadius: 4 }),
    T({ x: 1000, y: 62, width: 220, text: 'СВОДКА ДНЯ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 22, letterSpacing: 3, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    LOGO_W(1264, 30, 90),
    R({ x: 0, y: 150, width: 1414, height: 12, fill: '#C62828' }),
    T({ x: 57, y: 190, width: 1300, text: 'Калифорния · 4 ноября 2026 · выпуск № 12 · автор: Имя Фамилия', fontFamily: 'PT Serif', fontSize: 24, fill: '#555555' }),
    T({ x: 57, y: 236, width: 1300, text: 'Ночная погоня через весь город закончилась у здания мэрии', fontFamily: 'Old Standard TT', fontStyle: 'bold', fontSize: 70, lineHeight: 1.08, name: 'Заголовок' }),
    P({ x: 57, y: 420, width: 860, height: 560, label: 'Фото с места происшествия', fill: '#B9B3A6', fx: { grayscale: 100, contrast: 120 }, sample: { bg: S.street } }),
    R({ x: 430, y: 905, width: 480, height: 54, fill: '#F5C400', rotation: -6, shadow: { color: '#000000', blur: 10, x: 0, y: 4, opacity: 0.3 }, name: 'Лента' }),
    T({ x: 430, y: 905, width: 480, text: 'НЕ ПЕРЕСЕКАТЬ · POLICE LINE', fontFamily: 'Oswald', fontSize: 28, letterSpacing: 3, fill: '#111111', align: 'center', lineHeight: 1.93, rotation: -6, name: 'Лента: текст' }),
    T({ x: 57, y: 996, width: 860, text: 'Спорткар, на котором скрывался подозреваемый, у здания мэрии. Фото: Имя Фамилия.', fontFamily: 'PT Serif', fontStyle: 'italic', fontSize: 22, fill: '#555555' }),
    R({ x: 950, y: 420, width: 407, height: 560, fill: '#111111', name: 'Сводка' }),
    T({ x: 980, y: 446, width: 350, text: 'ПОЛИЦЕЙСКАЯ СВОДКА', fontFamily: 'Oswald', fontSize: 32, fill: '#FFFFFF', letterSpacing: 1 }),
    ...[['00:14', 'Угон спорткара на Вайнвуд-бульваре'], ['02:40', 'Задержан подозреваемый в ограблении магазина'], ['04:05', 'Драка у ночного клуба, двое в больнице'], ['06:30', 'Пожар на складе в порту потушен']].flatMap(([t, s], i) => [
      T({ x: 980, y: 516 + i * 112, width: 90, text: t, fontFamily: 'JetBrains Mono', fontSize: 24, fontStyle: 'bold', fill: '#FF6B6B' }),
      T({ x: 1076, y: 514 + i * 112, width: 260, text: s, fontFamily: 'Inter', fontSize: 23, fill: '#FFFFFF', lineHeight: 1.3 }),
    ]),
    T({ x: 57, y: 1060, width: 410, text: CRIME_TXT, fontFamily: 'PT Serif', fontSize: 26, align: 'justify', lineHeight: 1.5, name: 'Колонка 1' }),
    T({ x: 502, y: 1060, width: 410, text: CRIME_TXT2, fontFamily: 'PT Serif', fontSize: 26, align: 'justify', lineHeight: 1.5, name: 'Колонка 2' }),
    R({ x: 947, y: 1060, width: 410, height: 590, fill: '#FFFFFF', stroke: '#111111', strokeWidth: 3, name: 'Розыск' }),
    T({ x: 947, y: 1084, width: 410, text: 'РАЗЫСКИВАЕТСЯ', fontFamily: 'Oswald', fontSize: 40, fill: '#C62828', align: 'center', letterSpacing: 2 }),
    P({ x: 1052, y: 1150, width: 200, height: 200, mask: 'circle', label: 'Фото', fill: '#B9B3A6', fx: { grayscale: 100 }, frameStroke: '#111111', frameStrokeWidth: 3, sample: { bg: S.city, hero: true } }),
    T({ x: 947, y: 1372, width: 410, text: 'ИМЯ ФАМИЛИЯ', fontFamily: 'Oswald', fontSize: 34, fill: '#111111', align: 'center', letterSpacing: 2 }),
    T({ x: 977, y: 1426, width: 350, text: 'Рост около 180 см, тёмная куртка, шрам на левой руке. Был замечен в порту.', fontFamily: 'Inter', fontSize: 22, fill: '#444444', align: 'center', lineHeight: 1.35 }),
    T({ x: 947, y: 1570, width: 410, text: 'Звоните: 911', fontFamily: 'Russo One', fontSize: 40, fill: '#C62828', align: 'center' }),
    R({ x: 57, y: 1690, width: 1300, height: 150, fill: '#111111', name: 'Цифры' }),
    ...[['27', 'вызовов за сутки'], ['9', 'задержаний'], ['3', 'угона машин']].flatMap(([n, s], i) => [
      T({ x: 57 + i * 433, y: 1708, width: 433, text: n, fontFamily: 'Russo One', fontSize: 64, fill: i === 0 ? '#FF6B6B' : '#FFFFFF', align: 'center', lineHeight: 1.1 }),
      T({ x: 57 + i * 433, y: 1786, width: 433, text: s, fontFamily: 'Inter', fontSize: 22, fill: '#A9A9A9', align: 'center' }),
    ]),
    L({ x: 57, y: 1880, points: [0, 0, 1300, 0], strokeWidth: 1.5 }),
    T({ x: 57, y: 1912, width: 900, text: 'Редакция CND · AtlantWorld · Автор: Имя Фамилия', fontFamily: 'PT Serif', fontSize: 24, fill: '#444444' }),
    LOGO_H(1117, 1900),
  ],
});

const OP_TXT = 'Последний месяц показал, как быстро слухи обгоняют факты. Пока одни пересказывают чужие сообщения, жители штата ждут от прессы простого: проверенной информации и ясного языка.\n\nМы в редакции CND решили: каждую новость подтверждают минимум два источника.';
const OP_TXT2 = 'Это медленнее, но честнее. Читатель имеет право знать, откуда взялась цифра и кто сказал ту или иную фразу.\n\nКалифорнии нужна пресса, которой можно доверять, а не та, что успевает первой. Если вы с этим согласны, напишите нам. Ваше мнение тоже станет частью выпуска.';

const NP_OPINION = tpl('cnd-np-opinion', 'Колонка мнения', 'Газета', ['газета', 'мнение', 'колонка', 'редактор', 'a4', 'статья'], {
  width: 1414, height: 2000, background: '#FFFFFF',
  elements: [
    R({ x: 0, y: 0, width: 24, height: 2000, fill: '#0B7CFC', name: 'Полоса' }),
    T({ x: 100, y: 90, width: 700, text: 'МНЕНИЕ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 26, letterSpacing: 10, fill: '#0B7CFC' }),
    T({ x: 100, y: 132, width: 700, text: 'Колонка редактора California NewsDay', fontFamily: 'PT Serif', fontStyle: 'italic', fontSize: 26, fill: '#56657A' }),
    LOGO_H(1074, 92),
    L({ x: 100, y: 205, points: [0, 0, 1214, 0], stroke: '#14181F', strokeWidth: 2 }),
    P({ x: 100, y: 250, width: 220, height: 220, mask: 'circle', label: 'Фото автора', fill: '#DCE3EE', frameStroke: '#0B7CFC', frameStrokeWidth: 5, sample: { bg: S.city, hero: true } }),
    T({ x: 360, y: 282, width: 900, text: 'ИМЯ ФАМИЛИЯ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, fill: '#14181F', letterSpacing: 1 }),
    T({ x: 360, y: 340, width: 900, text: 'Главный редактор California NewsDay', fontFamily: 'Inter', fontSize: 27, fill: '#56657A' }),
    T({ x: 360, y: 390, width: 900, text: '4 ноября 2026 · 5 минут чтения', fontFamily: 'Inter', fontSize: 22, fill: '#8A96A8' }),
    T({ x: 100, y: 530, width: 1214, text: 'Почему Калифорнии нужна честная пресса именно сейчас', fontFamily: 'Playfair Display', fontStyle: 'bold', fontSize: 80, fill: '#03316F', lineHeight: 1.08, name: 'Заголовок' }),
    T({ x: 100, y: 750, width: 1214, text: 'Слухи разлетаются быстрее новостей. Рассказываю, что редакция CND меняет в своей работе и чего мы ждём от читателей.', fontFamily: 'PT Serif', fontStyle: 'italic', fontSize: 34, fill: '#2A3442', lineHeight: 1.45, name: 'Лид' }),
    T({ x: 100, y: 940, width: 580, text: OP_TXT, fontFamily: 'PT Serif', fontSize: 30, fill: '#14181F', lineHeight: 1.6, align: 'justify', name: 'Колонка 1' }),
    T({ x: 734, y: 940, width: 580, text: OP_TXT2, fontFamily: 'PT Serif', fontSize: 30, fill: '#14181F', lineHeight: 1.6, align: 'justify', name: 'Колонка 2' }),
    R({ x: 100, y: 1560, width: 1214, height: 220, fill: '#EEF4FD', cornerRadius: 16, name: 'Цитата' }),
    T({ x: 130, y: 1546, width: 120, text: '“', fontFamily: 'Playfair Display', fontSize: 180, fill: '#0B7CFC', lineHeight: 1 }),
    T({ x: 250, y: 1610, width: 1020, text: 'Лучше опоздать на пять минут, чем ошибиться на весь штат.', fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 46, fill: '#03316F', lineHeight: 1.25 }),
    L({ x: 100, y: 1870, points: [0, 0, 1214, 0], stroke: '#DCE3EE', strokeWidth: 2 }),
    T({ x: 100, y: 1904, width: 900, text: 'Мнение автора может не совпадать с позицией редакции CND', fontFamily: 'Inter', fontSize: 22, fill: '#8A96A8' }),
    T({ x: 1000, y: 1904, width: 314, text: 'californianewsday', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 22, fill: '#0B7CFC', align: 'right' }),
  ],
});

const ADS = [
  ['ПРОДАМ', 'car', '#C62828', 'Спорткар, как новый', 'Пробег 12 000 км, один владелец, полный тюнинг в мастерской Лос-Сантоса.', '$85 000'],
  ['КУПЛЮ', 'search', '#0B7CFC', 'Дом у побережья', 'Рассмотрю варианты с гаражом и видом на океан. Риелторов прошу не беспокоить.', 'до $400 000'],
  ['РАБОТА', 'user', '#2FB36D', 'Требуется водитель', 'Сменный график, оплата каждый день. Нужны права и опрятный внешний вид.', '$2 500 / нед.'],
  ['УСЛУГИ', 'gear', '#8E5CF7', 'Ремонт и тюнинг авто', 'Быстро, честно, с гарантией. Выезд по всему штату в любое время.', 'от $300'],
  ['АРЕНДА', 'home', '#FF8A00', 'Квартира в центре', 'Две комнаты, мебель, парковка во дворе. Можно с питомцами.', '$1 100 / мес.'],
  ['ПОТЕРЯНО', 'warn', '#14B8C4', 'Пропала собака', 'Хаски, отзывается на кличку Рекс. Последний раз видели у пирса.', 'награда $500'],
];

const NP_ADS = tpl('cnd-np-classifieds', 'Доска объявлений', 'Газета', ['газета', 'объявления', 'продам', 'куплю', 'работа', 'a4', 'реклама'], {
  width: 1414, height: 2000, background: '#F4EFE2',
  elements: [
    T({ x: 57, y: 56, width: 1300, text: 'ДОСКА ОБЪЯВЛЕНИЙ', fontFamily: 'Old Standard TT', fontStyle: 'bold', fontSize: 96, align: 'center', lineHeight: 1.1, name: 'Заголовок' }),
    T({ x: 57, y: 176, width: 1300, text: 'California NewsDay · частные объявления жителей штата · AtlantWorld', fontFamily: 'PT Serif', fontStyle: 'italic', fontSize: 28, fill: '#444444', align: 'center' }),
    L({ x: 57, y: 238, points: [0, 0, 1300, 0], strokeWidth: 5 }),
    L({ x: 57, y: 250, points: [0, 0, 1300, 0], strokeWidth: 1.5 }),
    ...ADS.flatMap(([cat, icon, col, title, desc, price], i) => {
      const x = 57 + (i % 2) * 670, y = 290 + Math.floor(i / 2) * 490;
      return [
        R({ x, y, width: 630, height: 470, fill: '#FFFFFF', stroke: '#111111', strokeWidth: 2, name: `Объявление ${i + 1}` }),
        R({ x, y, width: 630, height: 70, fill: col }),
        SH(icon, { x: x + 24, y: y + 15, width: 40, height: 40, fill: '#FFFFFF' }),
        T({ x: x + 80, y: y + 15, width: 520, text: cat, fontFamily: 'Oswald', fontSize: 34, fill: '#FFFFFF', letterSpacing: 3, lineHeight: 1.15 }),
        T({ x: x + 30, y: y + 100, width: 570, text: title, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 34, fill: '#111111' }),
        T({ x: x + 30, y: y + 160, width: 570, text: desc, fontFamily: 'Inter', fontSize: 24, fill: '#444444', lineHeight: 1.35 }),
        T({ x: x + 30, y: y + 300, width: 570, text: price, fontFamily: 'Russo One', fontSize: 44, fill: col }),
        T({ x: x + 30, y: y + 396, width: 570, text: 'Тел.: 555-01' + String(10 + i) + ' · Имя Фамилия', fontFamily: 'Inter', fontSize: 22, fill: '#56657A' }),
      ];
    }),
    R({ x: 0, y: 1830, width: 1414, height: 170, fill: '#111111' }),
    T({ x: 57, y: 1872, width: 1100, text: 'Подать объявление: редакция CND · канал #объявления в Discord', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 28, fill: '#FFFFFF' }),
    T({ x: 57, y: 1922, width: 1100, text: 'Размещение — $100 за выпуск. Редакция не отвечает за содержание объявлений.', fontFamily: 'Inter', fontSize: 22, fill: '#A9A9A9' }),
    LOGO_W(1257, 1865, 100),
  ],
});

const SP_BEFORE = tpl('cnd-spread-before-after', 'До и после', 'Разворот', ['разворот', 'до и после', 'сравнение', 'фото', '16:9', 'ремонт', 'город'], {
  width: 1920, height: 1080, background: '#0F141B',
  elements: [
    T({ x: 80, y: 56, width: 1400, text: 'ДО И ПОСЛЕ', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 64, fill: '#FFFFFF', lineHeight: 1.1, name: 'Заголовок' }),
    T({ x: 80, y: 150, width: 1400, text: 'Как изменился район порта за один месяц', fontFamily: 'Inter', fontSize: 30, fill: '#9DB0CC' }),
    LOGO_W(1760, 56, 80),
    P({ x: 80, y: 230, width: 860, height: 600, cornerRadius: 24, label: 'Фото «до»', fill: '#2A3442', fx: { grayscale: 100, contrast: 105 }, sample: { bg: S.street } }),
    P({ x: 980, y: 230, width: 860, height: 600, cornerRadius: 24, label: 'Фото «после»', fill: '#2A3442', sample: { bg: S.city } }),
    R({ x: 110, y: 260, width: 130, height: 52, cornerRadius: 26, fill: '#000000', opacity: 0.6 }),
    T({ x: 110, y: 273, width: 130, text: 'ДО', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 4, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    R({ x: 1010, y: 260, width: 170, height: 52, cornerRadius: 26, fill: '#0B7CFC' }),
    T({ x: 1010, y: 273, width: 170, text: 'ПОСЛЕ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 4, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    E({ x: 900, y: 470, width: 120, height: 120, fill: '#0B7CFC', stroke: '#0F141B', strokeWidth: 8, name: 'Стрелка' }),
    SH('arrow', { x: 930, y: 503, width: 60, height: 54, fill: '#FFFFFF' }),
    T({ x: 80, y: 856, width: 860, text: '1 октября 2026', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 30, fill: '#FFFFFF' }),
    T({ x: 80, y: 902, width: 860, text: 'Заброшенные склады, разбитая дорога и ни одного фонаря вдоль набережной.', fontFamily: 'Inter', fontSize: 26, fill: '#C9D3E0', lineHeight: 1.4 }),
    T({ x: 980, y: 856, width: 860, text: '1 ноября 2026', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 30, fill: '#7FB8FF' }),
    T({ x: 980, y: 902, width: 860, text: 'Новый асфальт, освещение и рынок выходного дня. Жители говорят: стало безопасно гулять.', fontFamily: 'Inter', fontSize: 26, fill: '#C9D3E0', lineHeight: 1.4 }),
    T({ x: 80, y: 1012, width: 1200, text: 'California NewsDay · фото: Имя Фамилия · AtlantWorld', fontFamily: 'Inter', fontSize: 22, fill: '#6F7F96' }),
  ],
});

const STEPS = [
  ['21:40', 'Первый вызов', 'Охрана порта сообщает о посторонних у склада № 4.'],
  ['22:05', 'Прибытие полиции', 'На месте три экипажа, территорию оцепили.'],
  ['22:30', 'Переговоры', 'Подозреваемые требуют машину и свободный выезд из штата.'],
  ['23:10', 'Штурм', 'Спецотряд заходит со стороны воды, никто не пострадал.'],
  ['23:45', 'Итог', 'Задержаны четыре человека, груз возвращён владельцу.'],
];

const SP_TIMELINE = tpl('cnd-spread-timeline', 'Хронология событий', 'Разворот', ['разворот', 'хронология', 'таймлайн', 'события', '16:9', 'репортаж'], {
  width: 1920, height: 1080, background: '#F4F7FB',
  elements: [
    P({ x: 0, y: 0, width: 640, height: 1080, label: 'Главное фото события', fill: '#22324A', sample: { bg: S.event } }),
    R({ x: 0, y: 560, width: 640, height: 520, fill: '#000000', gradient: { type: 'linear', from: 'rgba(3,10,25,0)', to: 'rgba(3,10,25,0.92)', angle: 90 }, name: 'Тень' }),
    T({ x: 50, y: 790, width: 560, text: 'ХРОНОЛОГИЯ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 6, fill: '#7FB8FF' }),
    T({ x: 50, y: 830, width: 560, text: 'Ночь, когда порт не спал', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 54, fill: '#FFFFFF', lineHeight: 1.1, name: 'Подзаголовок' }),
    LOGO_W(50, 50, 80),
    T({ x: 720, y: 66, width: 1120, text: 'Как развивались события в порту', fontFamily: 'Playfair Display', fontStyle: 'bold', fontSize: 58, fill: '#03316F', lineHeight: 1.1, name: 'Заголовок' }),
    T({ x: 720, y: 150, width: 1120, text: 'Восстановили ход событий по словам очевидцев и данным полиции штата', fontFamily: 'Inter', fontSize: 28, fill: '#56657A' }),
    L({ x: 776, y: 262, points: [0, 0, 0, 600], stroke: '#0B7CFC', strokeWidth: 4, name: 'Линия времени' }),
    ...STEPS.flatMap(([t, h, d], i) => {
      const y = 250 + i * 150;
      return [
        E({ x: 760, y, width: 32, height: 32, fill: i === STEPS.length - 1 ? '#0B7CFC' : '#FFFFFF', stroke: '#0B7CFC', strokeWidth: 6 }),
        T({ x: 820, y: y - 4, width: 130, text: t, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 32, fill: '#0B7CFC' }),
        T({ x: 970, y: y - 4, width: 870, text: h, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 30, fill: '#14181F' }),
        T({ x: 970, y: y + 42, width: 870, text: d, fontFamily: 'Inter', fontSize: 25, fill: '#56657A', lineHeight: 1.3 }),
      ];
    }),
    T({ x: 720, y: 1006, width: 800, text: 'California NewsDay · AtlantWorld · автор: Имя Фамилия', fontFamily: 'Inter', fontSize: 22, fill: '#8A96A8' }),
    LOGO_H(1620, 990),
  ],
});

const ST_QUOTE = tpl('cnd-story-quote', 'Сторис: цитата', 'Сторис', ['сторис', '9:16', 'цитата', 'интервью', 'персонаж'], {
  width: 1080, height: 1920, background: '#081A36',
  elements: [
    P({ x: 0, y: 0, width: 1080, height: 1180, label: 'Фото героя', fill: '#1D3B66', sample: { bg: S.city, hero: true } }),
    R({ x: 0, y: 680, width: 1080, height: 520, fill: '#081A36', gradient: { type: 'linear', from: 'rgba(8,26,54,0)', to: 'rgba(8,26,54,1)', angle: 90 }, name: 'Тень' }),
    LOGO_W(60, 60, 90),
    R({ x: 840, y: 76, width: 180, height: 58, cornerRadius: 29, fill: 'rgba(0,0,0,0.35)', stroke: 'rgba(255,255,255,0.5)', strokeWidth: 1.5 }),
    T({ x: 840, y: 91, width: 180, text: 'ЦИТАТА', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 4, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    T({ x: 50, y: 1040, width: 200, text: '“', fontFamily: 'Playfair Display', fontSize: 260, fill: '#0B7CFC', lineHeight: 1 }),
    T({ x: 60, y: 1230, width: 960, text: 'Я пришёл в этот город ни с чем. Сегодня я хочу, чтобы у каждого здесь был шанс.', fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 64, fill: '#FFFFFF', lineHeight: 1.2, name: 'Цитата' }),
    R({ x: 60, y: 1590, width: 160, height: 6, cornerRadius: 3, fill: '#0B7CFC' }),
    T({ x: 60, y: 1620, width: 960, text: 'ИМЯ ФАМИЛИЯ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, fill: '#FFFFFF', letterSpacing: 2 }),
    T({ x: 60, y: 1676, width: 960, text: 'мэр Лос-Сантоса', fontFamily: 'Inter', fontSize: 30, fill: '#9DB0CC' }),
    R({ x: 60, y: 1780, width: 960, height: 84, cornerRadius: 42, fill: '#0B7CFC' }),
    T({ x: 60, y: 1805, width: 960, text: 'Интервью целиком — на портале CND', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 30, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
  ],
});

const ST_POLL = tpl('cnd-story-poll', 'Сторис: опрос', 'Сторис', ['сторис', '9:16', 'опрос', 'голосование', 'мнение'], {
  width: 1080, height: 1920, background: '#0B4FA8', gradient: { type: 'linear', from: '#2F8FFF', to: '#03316F', angle: 90 },
  elements: [
    LOGO_W(60, 66, 90),
    T({ x: 175, y: 76, width: 800, text: 'ОПРОС CND', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 44, fill: '#FFFFFF', lineHeight: 1.1 }),
    T({ x: 175, y: 136, width: 800, text: 'голосуй в комментариях', fontFamily: 'Inter', fontSize: 28, fill: '#CFE2FF' }),
    P({ x: 60, y: 250, width: 960, height: 620, cornerRadius: 36, label: 'Фото к вопросу', fill: '#1D4E8F', sample: { bg: S.street } }),
    R({ x: 60, y: 930, width: 960, height: 780, cornerRadius: 40, fill: '#FFFFFF', shadow: { color: '#001A4D', blur: 40, x: 0, y: 14, opacity: 0.35 }, name: 'Карточка' }),
    T({ x: 110, y: 990, width: 860, text: 'Нужно ли запретить уличные гонки в центре города?', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 56, fill: '#03316F', align: 'center', lineHeight: 1.12, name: 'Вопрос' }),
    ...[['Да, срочно', 64], ['Нет, пусть гоняют', 36]].flatMap(([a, v], i) => {
      const y = 1240 + i * 150;
      return [
        R({ x: 110, y, width: 860, height: 116, cornerRadius: 58, fill: '#F1F6FD', stroke: '#D6E4F7', strokeWidth: 2, name: `Ответ ${i + 1}` }),
        R({ x: 110, y, width: Math.round(860 * v / 100), height: 116, cornerRadius: 58, fill: i ? '#D6E7FF' : '#9CC7FF', name: `Ответ ${i + 1}: доля` }),
        T({ x: 150, y: y + 35, width: 560, text: a, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 38, fill: '#03316F', lineHeight: 1.2 }),
        T({ x: 110, y: y + 35, width: 820, text: `${v}%`, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 38, fill: '#03316F', align: 'right', lineHeight: 1.2 }),
      ];
    }),
    T({ x: 110, y: 1560, width: 860, text: 'Проголосовали 1 240 жителей штата', fontFamily: 'Inter', fontSize: 28, fill: '#56657A', align: 'center' }),
    T({ x: 110, y: 1614, width: 860, text: 'Итоги — в вечернем выпуске', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 28, fill: '#0B7CFC', align: 'center' }),
    T({ x: 60, y: 1790, width: 960, text: 'CALIFORNIA NEWSDAY · ATLANTWORLD', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 4, fill: '#CFE2FF', align: 'center' }),
  ],
});

const ST_JOB = tpl('cnd-story-vacancy', 'Сторис: вакансия', 'Сторис', ['сторис', '9:16', 'вакансия', 'набор', 'работа', 'персонаж'], {
  width: 1080, height: 1920, background: '#03316F', gradient: { type: 'linear', from: '#0B4FA8', to: '#021838', angle: 90 },
  elements: [
    E({ x: 140, y: 220, width: 800, height: 800, fill: '#0B7CFC', gradient: { type: 'radial', from: 'rgba(11,124,252,0.75)', to: 'rgba(11,124,252,0)' }, name: 'Свечение' }),
    T({ x: 60, y: 90, width: 960, text: 'CND ИЩЕТ', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 40, letterSpacing: 6, fill: '#7FB8FF', align: 'center', lineHeight: 1.1 }),
    T({ x: 30, y: 152, width: 1020, text: 'ЖУРНАЛИСТОВ', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 80, fill: '#FFFFFF', align: 'center', lineHeight: 1.1, name: 'Заголовок' }),
    I({ x: 382, y: 300, width: 317, height: 576, src: './samples/guide.png', name: 'Гид CND' }),
    R({ x: 60, y: 900, width: 960, height: 720, cornerRadius: 36, ...GLASS, name: 'Карточка' }),
    T({ x: 110, y: 940, width: 860, text: 'Что нужно', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, fill: '#FFFFFF' }),
    ...['Грамотная речь и любовь к тексту', 'Онлайн от двух часов в день', 'Персонажу от 18 лет', 'Желание учиться — научим всему'].flatMap((s, i) => [
      SH('check', { x: 110, y: 1024 + i * 84, width: 44, height: 44, fill: '#2FD47E' }),
      T({ x: 176, y: 1028 + i * 84, width: 800, text: s, fontFamily: 'Inter', fontSize: 32, fill: '#FFFFFF' }),
    ]),
    T({ x: 110, y: 1380, width: 860, text: 'Что даём', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, fill: '#FFFFFF' }),
    T({ x: 110, y: 1440, width: 860, text: 'Зарплату, служебный транспорт, рост до редактора и работу с лучшими людьми штата.', fontFamily: 'Inter', fontSize: 30, fill: '#CFE2FF', lineHeight: 1.4 }),
    R({ x: 160, y: 1670, width: 760, height: 110, cornerRadius: 55, fill: '#FFFFFF' }),
    T({ x: 160, y: 1700, width: 760, text: 'ПОДАТЬ ЗАЯВКУ', fontFamily: 'Russo One', fontSize: 44, fill: '#03316F', align: 'center', lineHeight: 1.15 }),
    T({ x: 60, y: 1820, width: 960, text: 'Офис CND · Discord: #вакансии', fontFamily: 'Inter', fontSize: 26, fill: '#8FB6EA', align: 'center' }),
  ],
});

const TOP = [
  ['Пирс Дель-Перро', 'Закат, колесо обозрения и лучший кофе на побережье.', S.event],
  ['Обсерватория', 'Весь город как на ладони, особенно ночью.', S.city],
  ['Вайнвуд-бульвар', 'Огни, музыка и уличная еда до утра.', S.street],
  ['Кофейня «Утро»', 'Тихо, уютно и десерты, которые хвалит весь штат.', S.shop],
  ['Пляж Веспуччи', 'Прогулка у воды и уличные музыканты.', S.city],
];

const ST_TOP = tpl('cnd-story-top5', 'Сторис: топ-5', 'Сторис', ['сторис', '9:16', 'топ', 'список', 'подборка', 'места'], {
  width: 1080, height: 1920, background: '#F4F7FB',
  elements: [
    R({ x: 0, y: 0, width: 1080, height: 430, fill: '#0B7CFC', gradient: { type: 'linear', from: '#0B7CFC', to: '#03316F', angle: 30 }, name: 'Шапка' }),
    T({ x: 60, y: 70, width: 800, text: 'ТОП-5', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 140, fill: '#FFFFFF', lineHeight: 1.05, name: 'Заголовок' }),
    T({ x: 60, y: 250, width: 900, text: 'мест для свидания\nв Лос-Сантосе', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 50, fill: '#FFFFFF', lineHeight: 1.1 }),
    LOGO_W(930, 80, 90),
    ...TOP.flatMap(([h, d, bg], i) => {
      const y = 480 + i * 266;
      return [
        R({ x: 60, y, width: 960, height: 240, cornerRadius: 28, fill: '#FFFFFF', shadow: { color: '#03316F', blur: 24, x: 0, y: 8, opacity: 0.12 }, name: `Место ${i + 1}` }),
        P({ x: 80, y: y + 20, width: 200, height: 200, cornerRadius: 22, label: 'Фото места', fill: '#DCE3EE', sample: { bg } }),
        T({ x: 304, y: y + 52, width: 100, text: String(i + 1), fontFamily: 'Russo One', fontSize: 100, fill: '#0B7CFC', lineHeight: 1.1, align: 'center' }),
        T({ x: 420, y: y + 50, width: 570, text: h, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 38, fill: '#03316F' }),
        T({ x: 420, y: y + 106, width: 570, text: d, fontFamily: 'Inter', fontSize: 27, fill: '#56657A', lineHeight: 1.3 }),
      ];
    }),
    T({ x: 60, y: 1830, width: 960, text: 'Сохрани, чтобы не потерять · California NewsDay', fontFamily: 'Inter', fontSize: 28, fill: '#8A96A8', align: 'center' }),
  ],
});

const AF_CONCERT = tpl('cnd-poster-concert', 'Афиша концерта', 'Афиша', ['афиша', 'концерт', 'музыка', 'неон', '4:5', 'клуб'], {
  width: 1080, height: 1350, background: '#12061F', gradient: { type: 'linear', from: '#2A0B45', to: '#07030D', angle: 90 },
  elements: [
    E({ x: -260, y: -240, width: 900, height: 900, fill: '#E040FB', gradient: { type: 'radial', from: 'rgba(224,64,251,0.45)', to: 'rgba(224,64,251,0)' }, name: 'Свечение' }),
    E({ x: 520, y: 560, width: 900, height: 900, fill: '#00E5FF', gradient: { type: 'radial', from: 'rgba(0,229,255,0.3)', to: 'rgba(0,229,255,0)' }, name: 'Свечение' }),
    T({ x: 40, y: 70, width: 1000, text: 'ЖИВОЙ КОНЦЕРТ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 30, letterSpacing: 12, fill: '#00E5FF', align: 'center' }),
    E({ x: 215, y: 145, width: 650, height: 650, fill: 'rgba(0,0,0,0)', stroke: '#00E5FF', strokeWidth: 3, opacity: 0.8, name: 'Кольцо' }),
    P({ x: 240, y: 170, width: 600, height: 600, mask: 'circle', label: 'Фото артиста', fill: '#3A1660', frameStroke: '#FF4FD8', frameStrokeWidth: 8, sample: { bg: S.event, hero: true }, shadow: { color: '#FF4FD8', blur: 40, x: 0, y: 0, opacity: 0.8 } }),
    SH('star8', { x: 880, y: 200, width: 80, height: 80, fill: '#FF4FD8' }),
    SH('star8', { x: 120, y: 660, width: 56, height: 56, fill: '#00E5FF' }),
    T({ x: 40, y: 810, width: 1000, text: 'ИМЯ АРТИСТА', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 84, fill: '#FFFFFF', align: 'center', lineHeight: 1.1, shadow: { color: '#FF4FD8', blur: 30, x: 0, y: 0, opacity: 0.9 }, name: 'Артист' }),
    T({ x: 40, y: 922, width: 1000, text: 'Большой зимний тур по Калифорнии', fontFamily: 'Inter', fontSize: 32, fill: '#E9D7FF', align: 'center' }),
    R({ x: 140, y: 1000, width: 380, height: 90, cornerRadius: 45, fill: '#FF4FD8' }),
    T({ x: 140, y: 1024, width: 380, text: '20 ДЕКАБРЯ', fontFamily: 'Russo One', fontSize: 38, fill: '#FFFFFF', align: 'center', lineHeight: 1.15 }),
    R({ x: 560, y: 1000, width: 380, height: 90, cornerRadius: 45, fill: 'rgba(0,0,0,0)', stroke: '#00E5FF', strokeWidth: 3 }),
    T({ x: 560, y: 1024, width: 380, text: '21:00', fontFamily: 'Russo One', fontSize: 38, fill: '#00E5FF', align: 'center', lineHeight: 1.15 }),
    T({ x: 40, y: 1126, width: 1000, text: 'Клуб «Галактика», Вайнвуд · билеты от $150', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 30, fill: '#FFFFFF', align: 'center' }),
    LOGO_W(60, 1234, 72),
    T({ x: 150, y: 1256, width: 700, text: 'Освещает California NewsDay', fontFamily: 'Inter', fontSize: 24, fill: '#A58BC9' }),
    E({ x: 940, y: 1230, width: 80, height: 80, fill: 'rgba(0,0,0,0)', stroke: '#FFFFFF', strokeWidth: 3 }),
    T({ x: 940, y: 1255, width: 80, text: '18+', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, fill: '#FFFFFF', align: 'center', lineHeight: 1.2 }),
  ],
});

const AF_SPORT = tpl('cnd-poster-versus', 'Афиша: турнир', 'Афиша', ['афиша', 'турнир', 'спорт', 'versus', 'vs', 'квадрат', '1:1'], {
  width: 1080, height: 1080, background: '#0D0D0D',
  elements: [
    R({ x: 0, y: 0, width: 540, height: 880, fill: '#C62828', gradient: { type: 'linear', from: '#E53935', to: '#5A0D0D', angle: 90 }, name: 'Сторона 1' }),
    R({ x: 540, y: 0, width: 540, height: 880, fill: '#0B7CFC', gradient: { type: 'linear', from: '#2F8FFF', to: '#03214D', angle: 90 }, name: 'Сторона 2' }),
    T({ x: 40, y: 44, width: 1000, text: 'ТУРНИР ШТАТА', fontFamily: 'Russo One', fontSize: 70, fill: '#FFFFFF', align: 'center', lineHeight: 1.1, shadow: { color: '#000000', blur: 0, x: 4, y: 4, opacity: 0.4 }, name: 'Заголовок' }),
    P({ x: 40, y: 170, width: 460, height: 500, cornerRadius: 24, label: 'Фото команды 1', fill: '#7A1A1A', sample: { bg: S.street, hero: true } }),
    P({ x: 580, y: 170, width: 460, height: 500, cornerRadius: 24, label: 'Фото команды 2', fill: '#123E7A', sample: { bg: S.city, hero: true } }),
    E({ x: 440, y: 320, width: 200, height: 200, fill: '#111111', stroke: '#FFFFFF', strokeWidth: 6, name: 'VS' }),
    T({ x: 440, y: 364, width: 200, text: 'VS', fontFamily: 'Russo One', fontSize: 90, fill: '#FFD400', align: 'center', lineHeight: 1.25 }),
    T({ x: 40, y: 700, width: 460, text: 'Команда А', fontFamily: 'Russo One', fontSize: 46, fill: '#FFFFFF', align: 'center' }),
    T({ x: 580, y: 700, width: 460, text: 'Команда Б', fontFamily: 'Russo One', fontSize: 46, fill: '#FFFFFF', align: 'center' }),
    T({ x: 40, y: 790, width: 1000, text: 'Финал кубка Калифорнии · прямая трансляция от CND', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 28, fill: '#FFFFFF', align: 'center' }),
    R({ x: 0, y: 880, width: 1080, height: 200, fill: '#111111' }),
    T({ x: 60, y: 912, width: 800, text: '25 НОЯБРЯ · 19:00', fontFamily: 'Russo One', fontSize: 56, fill: '#FFD400', lineHeight: 1.1 }),
    T({ x: 60, y: 992, width: 800, text: 'Арена Мэйз Банк · вход $50', fontFamily: 'Inter', fontSize: 30, fill: '#FFFFFF' }),
    LOGO_W(930, 925, 100),
  ],
});

const AF_OPEN = tpl('cnd-poster-opening', 'Открытие заведения', 'Афиша', ['афиша', 'открытие', 'реклама', 'бизнес', 'кафе', '4:5', 'скидка'], {
  width: 1080, height: 1350, background: '#FFF7EC',
  elements: [
    E({ x: 140, y: 280, width: 800, height: 800, fill: '#F2C14E', gradient: { type: 'radial', from: 'rgba(242,193,78,0.35)', to: 'rgba(242,193,78,0)' }, name: 'Свечение' }),
    T({ x: 40, y: 72, width: 1000, text: 'ГРАНД-ОТКРЫТИЕ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 30, letterSpacing: 12, fill: '#C8102E', align: 'center' }),
    T({ x: 40, y: 118, width: 1000, text: 'Кофейня «Утро»', fontFamily: 'Lobster', fontSize: 110, fill: '#3B1F0E', align: 'center', lineHeight: 1.15, name: 'Название' }),
    P({ x: 260, y: 300, width: 560, height: 620, mask: 'arch', label: 'Фото заведения', fill: '#E8D7BE', frameStroke: '#E0A53A', frameStrokeWidth: 6, sample: { bg: S.shop } }),
    SH('star5', { x: 140, y: 400, width: 80, height: 80, fill: '#E0A53A', rotation: -10 }),
    SH('star5', { x: 870, y: 560, width: 60, height: 60, fill: '#E0A53A', rotation: 12 }),
    SH('star8', { x: 860, y: 340, width: 40, height: 40, fill: '#C8102E' }),
    SH('star8', { x: 180, y: 720, width: 34, height: 34, fill: '#C8102E' }),
    R({ x: 170, y: 880, width: 740, height: 100, cornerRadius: 50, fill: '#C8102E', shadow: { color: '#7A0A1C', blur: 0, x: 0, y: 8, opacity: 0.6 }, name: 'Лента' }),
    T({ x: 170, y: 910, width: 740, text: 'СКИДКА 30% В ПЕРВЫЙ ДЕНЬ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 34, fill: '#FFFFFF', align: 'center', lineHeight: 1.2 }),
    T({ x: 40, y: 1030, width: 1000, text: '1 декабря · с 09:00', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 50, fill: '#3B1F0E', align: 'center' }),
    T({ x: 90, y: 1106, width: 900, text: 'Вайнвуд-бульвар, 15 · живая музыка и подарки первым гостям', fontFamily: 'Inter', fontSize: 30, fill: '#6B5A4B', align: 'center', lineHeight: 1.35 }),
    L({ x: 60, y: 1240, points: [0, 0, 960, 0], stroke: '#E6D5BD', strokeWidth: 2 }),
    LOGO_C(60, 1260, 64),
    T({ x: 140, y: 1280, width: 600, text: 'Реклама в California NewsDay', fontFamily: 'Inter', fontSize: 22, fill: '#8A7A6A' }),
    T({ x: 640, y: 1280, width: 380, text: 'Тел.: 555-0150', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 22, fill: '#3B1F0E', align: 'right' }),
  ],
});

const AF_WIDE = tpl('cnd-poster-wide', 'Афиша-баннер 16:9', 'Афиша', ['афиша', 'баннер', 'фестиваль', 'программа', 'расписание', '16:9'], {
  width: 1920, height: 1080, background: '#0B1022',
  elements: [
    P({ x: 960, y: 0, width: 960, height: 1080, label: 'Фото или арт мероприятия', fill: '#1A2440', sample: { bg: S.event } }),
    R({ x: 960, y: 0, width: 520, height: 1080, fill: '#0B1022', gradient: { type: 'linear', from: '#0B1022', to: 'rgba(11,16,34,0)', angle: 0 }, name: 'Переход' }),
    T({ x: 90, y: 86, width: 900, text: 'АФИША НЕДЕЛИ', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 30, letterSpacing: 6, fill: '#FFB547' }),
    T({ x: 90, y: 146, width: 1000, text: 'Фестиваль уличной еды', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 84, fill: '#FFFFFF', lineHeight: 1.05, name: 'Заголовок' }),
    ...[['16:00', 'Открытие и розыгрыш', 'Сцена у мэрии, подарки первым гостям'], ['18:00', 'Битва шеф-поваров', 'Лучшие рестораны штата в прямом эфире'], ['21:00', 'Ночной концерт', 'Звёзды AtlantWorld и салют над пирсом']].flatMap(([t, h, d], i) => {
      const y = 420 + i * 150;
      return [
        R({ x: 90, y, width: 860, height: 126, cornerRadius: 20, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.16)', strokeWidth: 1.5, name: `Пункт ${i + 1}` }),
        T({ x: 120, y: y + 36, width: 190, text: t, fontFamily: 'Russo One', fontSize: 46, fill: '#FFB547', lineHeight: 1.15 }),
        T({ x: 330, y: y + 24, width: 600, text: h, fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 32, fill: '#FFFFFF' }),
        T({ x: 330, y: y + 72, width: 600, text: d, fontFamily: 'Inter', fontSize: 24, fill: '#9DB0CC' }),
      ];
    }),
    T({ x: 90, y: 900, width: 860, text: 'Площадь мэрии · вход свободный', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 34, fill: '#FFFFFF' }),
    T({ x: 90, y: 956, width: 860, text: 'Информационный партнёр — California NewsDay', fontFamily: 'Inter', fontSize: 24, fill: '#6F7F96' }),
    LOGO_W(1770, 930, 100),
  ],
});

const GL_STORY = tpl('cnd-glass-story', 'Жидкое стекло: сторис', 'Стекло', ['стекло', 'glass', 'сторис', '9:16', 'фото', 'новость'], {
  width: 1080, height: 1920, background: '#1B1D1E',
  elements: [
    P({ x: 0, y: 0, width: 1080, height: 1920, label: 'Фото на весь экран', fill: '#3B4046', sample: { bg: S.city } }),
    R({ x: 0, y: 880, width: 1080, height: 1040, fill: '#000000', gradient: { type: 'linear', from: 'rgba(0,0,0,0)', to: 'rgba(0,0,0,0.7)', angle: 90 }, name: 'Тень' }),
    G({ x: 50, y: 70, width: 380, height: 64, cornerRadius: 32, fill: 'rgba(0,0,0,0.25)' }),
    T({ x: 50, y: 89, width: 380, text: 'Автор: Имя Фамилия', fontFamily: 'Manrope', fontSize: 26, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    G({ x: 850, y: 70, width: 180, height: 64, cornerRadius: 32, fill: 'rgba(0,0,0,0.25)' }),
    T({ x: 850, y: 89, width: 180, text: 'CND', fontFamily: 'Manrope', fontStyle: 'bold', fontSize: 26, letterSpacing: 4, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    G({ x: 40, y: 1160, width: 1000, height: 620, cornerRadius: 48 }),
    T({ x: 90, y: 1200, width: 900, text: 'Калифорния', fontFamily: 'Manrope', fontStyle: 'bold', fontSize: 96, fill: '#FFFFFF', lineHeight: 1.1, name: 'Заголовок' }),
    T({ x: 94, y: 1320, width: 900, text: 'СЕГОДНЯ НОЧЬЮ', fontFamily: 'Manrope', fontSize: 30, letterSpacing: 9, fill: '#FFFFFF' }),
    T({ x: 90, y: 1390, width: 900, text: 'Короткий текст новости: что произошло, кто участвует и почему это важно для жителей штата.', fontFamily: 'Manrope', fontSize: 34, fill: '#FFFFFF', lineHeight: 1.4, name: 'Текст' }),
    { ...E({ x: 90, y: 1630, width: 100, height: 100 }), ...GLASS, name: 'Стекло' },
    T({ x: 90, y: 1664, width: 100, text: '1', fontFamily: 'Manrope', fontSize: 32, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    G({ x: 210, y: 1630, width: 790, height: 100, cornerRadius: 50 }),
    R({ x: 218, y: 1638, width: 470, height: 84, cornerRadius: 42, fill: 'rgba(90,120,190,0.35)', stroke: 'rgba(255,255,255,0.22)', strokeWidth: 1.5, name: 'Плашка с именем' }),
    T({ x: 218, y: 1662, width: 470, text: 'Имя Фамилия', fontFamily: 'Manrope', fontStyle: 'bold', fontSize: 32, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    T({ x: 690, y: 1665, width: 310, text: '4 ноября 2026', fontFamily: 'Manrope', fontSize: 28, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    LOGO_W(500, 1810, 80, { opacity: 0.9 }),
  ],
});

const GL_POST = tpl('cnd-glass-post', 'Жидкое стекло: пост 4:5', 'Стекло', ['стекло', 'glass', 'пост', '4:5', 'фото', 'новость'], {
  width: 1080, height: 1350, background: '#0F1418', gradient: { type: 'linear', from: '#2C3E50', to: '#0F1418', angle: 70 },
  elements: [
    SH('wave', { x: -120, y: 1130, width: 760, height: 220, fill: '#FFFFFF', strokeWidth: 2, opacity: 0.08, rotation: -10, name: 'Узор' }),
    SH('wave', { x: 640, y: 1180, width: 600, height: 200, fill: '#FFFFFF', strokeWidth: 2, opacity: 0.06, rotation: 8, name: 'Узор' }),
    P({ x: 30, y: 30, width: 1020, height: 860, cornerRadius: 36, label: 'Перетащите фото', fill: '#3B4046', frameStroke: 'rgba(255,255,255,0.25)', frameStrokeWidth: 1.5, sample: { bg: S.street } }),
    G({ x: 60, y: 60, width: 240, height: 54, cornerRadius: 27, fill: 'rgba(0,0,0,0.25)' }),
    T({ x: 60, y: 76, width: 240, text: 'Made in CND', fontFamily: 'Manrope', fontSize: 22, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    G({ x: 760, y: 60, width: 260, height: 54, cornerRadius: 27, fill: 'rgba(0,0,0,0.25)' }),
    T({ x: 760, y: 76, width: 260, text: '4 ноября 2026', fontFamily: 'Manrope', fontSize: 22, fill: '#FFFFFF', align: 'center', lineHeight: 1.1 }),
    G({ x: 60, y: 720, width: 960, height: 420, cornerRadius: 40 }),
    T({ x: 100, y: 756, width: 880, text: 'Заголовок новости в две строки', fontFamily: 'Manrope', fontStyle: 'bold', fontSize: 70, fill: '#FFFFFF', lineHeight: 1.05, name: 'Заголовок' }),
    T({ x: 100, y: 924, width: 880, text: 'Короткий текст: что произошло, кто участвует и чем это закончится для жителей Калифорнии.', fontFamily: 'Manrope', fontSize: 30, fill: '#FFFFFF', lineHeight: 1.4, name: 'Текст' }),
    T({ x: 100, y: 1076, width: 880, text: 'ГЛАВНОЕ · КАЛИФОРНИЯ', fontFamily: 'Manrope', fontSize: 22, letterSpacing: 6, fill: '#FFFFFF', opacity: 0.7 }),
    LOGO_W(60, 1200, 90),
    T({ x: 170, y: 1210, width: 600, text: 'California NewsDay', fontFamily: 'Manrope', fontStyle: 'bold', fontSize: 34, fill: '#FFFFFF' }),
    T({ x: 170, y: 1256, width: 600, text: 'AtlantWorld', fontFamily: 'Manrope', fontSize: 24, fill: '#AAB4BF' }),
  ],
});

const Q_LIGHT = tpl('cnd-quick-light', 'Quick News светлый 4:5', 'Quick', ['quick', 'новость', 'твиттер', 'пост', 'соцсети', '4:5', 'светлый'], {
  width: 1080, height: 1350, background: '#FFFFFF',
  elements: [
    ...tweet(0, 0, 1080, { h: 1020, light: true, photoH: 500, handle: '@cnd_news · 15 мин', text: 'Мэрия объявила: с понедельника между районами Калифорнии пустят бесплатные автобусы. Первые маршруты — уже на этой неделе.' }),
    R({ x: 0, y: 1010, width: 1080, height: 340, fill: '#0B7CFC', gradient: { type: 'linear', from: '#0B7CFC', to: '#03316F', angle: 0 }, name: 'Плашка' }),
    R({ x: 60, y: 1046, width: 236, height: 52, cornerRadius: 26, fill: '#FFFFFF' }),
    T({ x: 60, y: 1058, width: 236, text: 'QUICK NEWS', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, letterSpacing: 3, fill: '#0B7CFC', align: 'center', lineHeight: 1.1 }),
    T({ x: 60, y: 1120, width: 820, text: 'Бесплатные автобусы появятся в штате уже в понедельник', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 50, fill: '#FFFFFF', lineHeight: 1.08, name: 'Заголовок' }),
    T({ x: 60, y: 1290, width: 820, text: 'Источник: пост мэрии · подробности на портале CND', fontFamily: 'Inter', fontSize: 22, fill: '#CFE2FF', name: 'Источник' }),
    LOGO_W(940, 1046, 84),
  ],
});

const Q_ALERT = tpl('cnd-quick-alert', 'Quick Alert', 'Quick', ['quick', 'срочно', 'alert', 'тревога', 'новость', '1:1', 'квадрат'], {
  width: 1080, height: 1080, background: '#0B0F14',
  elements: [
    P({ x: 0, y: 0, width: 1080, height: 1080, label: 'Фото с места', fill: '#2A3442', fx: { grayscale: 50, contrast: 110 }, sample: { bg: S.street } }),
    R({ x: 0, y: 0, width: 1080, height: 1080, fill: '#0B0F14', opacity: 0.35, name: 'Затемнение' }),
    R({ x: 0, y: 360, width: 1080, height: 720, fill: '#0B0F14', gradient: { type: 'linear', from: 'rgba(11,15,20,0)', to: 'rgba(11,15,20,0.97)', angle: 90 }, name: 'Тень' }),
    R({ x: 0, y: 0, width: 1080, height: 110, fill: '#E5484D', name: 'Полоса' }),
    SH('warn', { x: 50, y: 27, width: 56, height: 56, fill: '#FFFFFF' }),
    T({ x: 126, y: 34, width: 600, text: 'QUICK ALERT', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, letterSpacing: 6, fill: '#FFFFFF', lineHeight: 1.1 }),
    T({ x: 730, y: 38, width: 300, text: '● LIVE', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 34, fill: '#FFFFFF', align: 'right', lineHeight: 1.1 }),
    R({ x: 60, y: 560, width: 300, height: 56, cornerRadius: 28, fill: '#FFFFFF' }),
    T({ x: 60, y: 575, width: 300, text: '18:42 · СЕЙЧАС', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 24, fill: '#E5484D', align: 'center', lineHeight: 1.1 }),
    T({ x: 60, y: 644, width: 960, text: 'Перестрелка у банка: центр города перекрыт полицией', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 66, fill: '#FFFFFF', lineHeight: 1.05, name: 'Заголовок' }),
    SH('pin', { x: 60, y: 880, width: 36, height: 36, fill: '#FF8A8A' }),
    T({ x: 110, y: 882, width: 900, text: 'Вайнвуд-бульвар, Лос-Сантос', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 30, fill: '#FF8A8A' }),
    T({ x: 60, y: 996, width: 820, text: 'Следите за обновлениями · California NewsDay', fontFamily: 'Inter', fontSize: 24, fill: '#B8C4D6' }),
    LOGO_W(946, 966, 74),
  ],
});

const AN_BREAK = tpl('cnd-anim-breaking', 'Анимация: срочная новость', 'Анимация', ['анимация', 'gif', 'срочно', 'молния', 'квадрат', '1:1'], {
  width: 1080, height: 1080, background: '#0B4FA8', gradient: { type: 'linear', from: '#0B7CFC', to: '#03316F', angle: 90 }, anim: { dur: 4, fps: 12 },
  elements: [
    SH('burst', { x: 40, y: 30, width: 320, height: 200, fill: '#FFD400', rotation: -6, shadow: { color: '#000000', blur: 0, x: 6, y: 6, opacity: 0.35 }, ...A('pop', 0, 0.6) }),
    T({ x: 60, y: 108, width: 260, text: 'СРОЧНО', fontFamily: 'Rubik', fontStyle: 'bold', fontSize: 50, fill: '#8E1B1B', align: 'center', rotation: -6, ...A('pop', 0, 0.6) }),
    E({ x: 420, y: 112, width: 28, height: 28, fill: '#E5484D', ...A('blink', 0, 1) }),
    T({ x: 462, y: 106, width: 300, text: 'В ЭФИРЕ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 32, fill: '#FFFFFF', lineHeight: 1.2, ...A('fade', 0.3, 0.5) }),
    SH('bolt', { x: 900, y: 50, width: 110, height: 170, fill: '#FFD400', ...A('shake', 0.6, 1.2) }),
    P({ x: 60, y: 270, width: 960, height: 480, cornerRadius: 24, label: 'Фото события', fill: '#3D97FD', sample: { bg: S.street }, ...A('zoom', 0.3, 0.9) }),
    T({ x: 60, y: 786, width: 960, text: 'Главное событие Калифорнии одной фразой', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 60, fill: '#FFFFFF', lineHeight: 1.08, name: 'Заголовок', ...A('up', 1, 0.7) }),
    T({ x: 60, y: 966, width: 800, text: 'California NewsDay · только что', fontFamily: 'Inter', fontSize: 28, fill: '#DCEBFF', ...A('fade', 1.8, 0.6) }),
    LOGO_W(940, 940, 84),
  ],
});

const AN_QUOTE = tpl('cnd-anim-quote', 'Анимация: цитата', 'Анимация', ['анимация', 'gif', 'цитата', 'мнение', 'квадрат', '1:1'], {
  width: 1080, height: 1080, background: '#F1EDE4', anim: { dur: 6, fps: 12 },
  elements: [
    R({ x: 0, y: 0, width: 24, height: 1080, fill: '#0B7CFC', ...A('down', 0, 0.6) }),
    T({ x: 80, y: 40, width: 260, text: '“', fontFamily: 'Playfair Display', fontSize: 300, fill: '#0B7CFC', lineHeight: 1, ...A('pop', 0.2, 0.7) }),
    T({ x: 100, y: 320, width: 880, text: 'Город меняется тогда, когда кто-то решается сказать правду вслух.', fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 62, fill: '#111111', lineHeight: 1.2, name: 'Цитата', ...A('type', 0.8, 2.4) }),
    R({ x: 100, y: 690, width: 200, height: 6, cornerRadius: 3, fill: '#0B7CFC', ...A('right', 3.3, 0.5) }),
    T({ x: 100, y: 726, width: 640, text: 'ИМЯ ФАМИЛИЯ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 38, fill: '#03316F', letterSpacing: 2, ...A('up', 3.5, 0.6) }),
    T({ x: 100, y: 782, width: 640, text: 'журналист California NewsDay', fontFamily: 'Inter', fontSize: 28, fill: '#5D6675', ...A('fade', 3.8, 0.6) }),
    P({ x: 780, y: 680, width: 220, height: 220, mask: 'circle', label: 'Фото автора', fill: '#C9C4B8', frameStroke: '#0B7CFC', frameStrokeWidth: 5, sample: { bg: S.city, hero: true }, ...A('zoom', 3.5, 0.7) }),
    LOGO_H(100, 970),
  ],
});

const AN_NUM = tpl('cnd-anim-number', 'Анимация: цифра дня', 'Анимация', ['анимация', 'gif', 'цифры', 'статистика', 'диаграмма', '4:5', 'экономика'], {
  width: 1080, height: 1350, background: '#0D1420', anim: { dur: 5, fps: 12 },
  elements: [
    E({ x: 500, y: -300, width: 900, height: 900, fill: '#0B7CFC', gradient: { type: 'radial', from: 'rgba(11,124,252,0.55)', to: 'rgba(11,124,252,0)' }, name: 'Свечение' }),
    T({ x: 60, y: 80, width: 800, text: 'ЦИФРА ДНЯ', fontFamily: 'Russo One', fontSize: 64, fill: '#FFFFFF', ...A('down', 0, 0.6) }),
    LOGO_W(946, 70, 74),
    T({ x: 60, y: 240, width: 960, text: '$2,4 млн', fontFamily: 'Russo One', fontSize: 170, fill: '#4DA3FF', lineHeight: 1.1, name: 'Цифра', ...A('pop', 0.5, 0.8) }),
    T({ x: 60, y: 450, width: 960, text: 'потратит штат на ремонт дорог в этом году', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 46, fill: '#FFFFFF', lineHeight: 1.15, ...A('up', 1.2, 0.6) }),
    CH('column', { x: 60, y: 640, width: 960, height: 420, data: [{ label: '2023', value: 1.1 }, { label: '2024', value: 1.6 }, { label: '2025', value: 1.9 }, { label: '2026', value: 2.4 }], textColor: '#E5EBF4', gridColor: '#243146', fontSize: 24, name: 'Диаграмма', ...A('up', 1.8, 0.7) }),
    CH('progress', { x: 60, y: 1110, width: 960, height: 100, data: [{ label: 'Уже освоено', value: 38 }], textColor: '#E5EBF4', gridColor: '#243146', fontSize: 24, name: 'Прогресс', ...A('right', 2.6, 0.6) }),
    T({ x: 60, y: 1260, width: 960, text: 'Источник: правительство штата · California NewsDay', fontFamily: 'Inter', fontSize: 24, fill: '#8A96A8', ...A('fade', 3.2, 0.6) }),
  ],
});

const AN_STORY = tpl('cnd-anim-story', 'Анимация: сторис-анонс', 'Анимация', ['анимация', 'gif', 'сторис', '9:16', 'анонс', 'афиша', 'событие'], {
  width: 1080, height: 1920, background: '#03316F', gradient: { type: 'linear', from: '#0B4FA8', to: '#020F26', angle: 90 }, anim: { dur: 5, fps: 12 },
  elements: [
    E({ x: 400, y: -200, width: 900, height: 900, fill: '#0B7CFC', gradient: { type: 'radial', from: 'rgba(11,124,252,0.6)', to: 'rgba(11,124,252,0)' }, name: 'Свечение' }),
    LOGO_W(60, 50, 80),
    SH('star8', { x: 870, y: 200, width: 140, height: 140, fill: '#FFD400', ...A('spin', 0, 4) }),
    SH('star5', { x: 70, y: 1260, width: 90, height: 90, fill: '#FFD400', ...A('float', 0, 2) }),
    T({ x: 60, y: 170, width: 780, text: 'УЖЕ В ЭТУ СУББОТУ', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 36, letterSpacing: 6, fill: '#7FB8FF', ...A('fade', 0, 0.6) }),
    T({ x: 60, y: 230, width: 820, text: 'КИНО ПОД ОТКРЫТЫМ НЕБОМ', fontFamily: 'Unbounded', fontStyle: 'bold', fontSize: 90, fill: '#FFFFFF', lineHeight: 1.05, name: 'Заголовок', ...A('up', 0.3, 0.7) }),
    P({ x: 60, y: 580, width: 960, height: 700, cornerRadius: 32, label: 'Фото или арт мероприятия', fill: '#0B4A9E', sample: { bg: S.event }, ...A('zoom', 0.8, 0.9) }),
    R({ x: 60, y: 1370, width: 960, height: 150, cornerRadius: 28, fill: '#0B7CFC', ...A('pop', 1.6, 0.7) }),
    T({ x: 60, y: 1404, width: 960, text: '30 НОЯБРЯ · 20:00', fontFamily: 'Russo One', fontSize: 66, fill: '#FFFFFF', align: 'center', lineHeight: 1.2, ...A('pop', 1.6, 0.7) }),
    T({ x: 60, y: 1570, width: 960, text: 'Пирс Дель-Перро · вход свободный, пледы бесплатно', fontFamily: 'Inter', fontStyle: 'bold', fontSize: 36, fill: '#FFFFFF', align: 'center', lineHeight: 1.35, ...A('fade', 2.2, 0.6) }),
    R({ x: 240, y: 1730, width: 600, height: 96, cornerRadius: 48, fill: '#FFFFFF', ...A('pulse', 2.8, 1.1) }),
    T({ x: 240, y: 1754, width: 600, text: 'ЖДЁМ ТЕБЯ!', fontFamily: 'Montserrat', fontStyle: 'bold', fontSize: 40, fill: '#03316F', align: 'center', lineHeight: 1.2, ...A('pulse', 2.8, 1.1) }),
  ],
});

export const MORE_TEMPLATES = [
  NP_CRIME, NP_OPINION, NP_ADS,
  SP_BEFORE, SP_TIMELINE,
  ST_QUOTE, ST_POLL, ST_JOB, ST_TOP,
  AF_CONCERT, AF_SPORT, AF_OPEN, AF_WIDE,
  GL_STORY, GL_POST,
  Q_LIGHT, Q_ALERT,
  AN_BREAK, AN_QUOTE, AN_NUM, AN_STORY,
];

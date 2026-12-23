// Если крадёте, то крадите ради реально хороших людей
const KEY = 've-ai-1';
const GEM = 'https://generativelanguage.googleapis.com/v1beta';
const DS = 'https://api.deepseek.com';
const REV = '2026-05-20';

export const AI_DEFAULTS = {
  gemini: '', deepseek: '', provider: 'local',
  textModel: 'gemini-3.8-flash', videoModel: 'gemini-omni-1.2-flash', ttsModel: 'gemini-3.8-flash-tts', deepseekModel: 'deepseek-flash',
};

export function aiSettings() {
  try { return { ...AI_DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...AI_DEFAULTS }; }
}

export function saveAiSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

export const AI_PROVIDERS = { local: 'Без ИИ (шаблон)', gemini: 'Gemini', deepseek: 'DeepSeek' };

export const AI_STYLES = {
  breaking: {
    label: 'Срочная новость', tag: 'СРОЧНО', head: 'Russo One', body: 'Inter', upper: true,
    bg: ['#08142B', '#0A1A3A', '#1A0A12', '#061226'], bg2: ['#0050BE', '#0B7CFC', '#7A1020', '#03316F'],
    accent: '#E53935', light: '#CFE3FF', music: 'newsbed', trans: ['push', 'wipeL', 'glitch', 'slideL'], headIn: 'pop', open: 'hit',
  },
  event: {
    label: 'Анонс события', tag: 'АНОНС', head: 'Unbounded', body: 'Manrope', upper: false,
    bg: ['#1B0B3A', '#0B1B4A', '#2A0B3A', '#0B2A4A'], bg2: ['#7B2FF7', '#0B7CFC', '#E0218A', '#00B3A4'],
    accent: '#FFD400', light: '#EADFFF', music: 'beat', trans: ['zoom', 'circle', 'slideR', 'diamond'], headIn: 'zoomIn', open: 'riser',
  },
  interview: {
    label: 'Интервью и цитаты', tag: 'ИНТЕРВЬЮ', head: 'Playfair Display', body: 'Inter', upper: false,
    bg: ['#0E0E12', '#141821', '#12101A', '#0F1619'], bg2: ['#2B3445', '#1E2A3A', '#33283F', '#1F3333'],
    accent: '#0B7CFC', light: '#C9D6EA', music: 'newsbed', trans: ['fade', 'blur', 'fade', 'black'], headIn: 'fade', open: 'shutter',
  },
  top: {
    label: 'Топ и списки', tag: 'ТОП', head: 'Montserrat', body: 'Inter', upper: true,
    bg: ['#03316F', '#0050BE', '#03316F', '#071F45'], bg2: ['#0B7CFC', '#2BB3FF', '#0B7CFC', '#0050BE'],
    accent: '#FFD400', light: '#DDEBFF', music: 'beat', trans: ['pushU', 'slideL', 'bars', 'wipeU'], headIn: 'drop', open: 'whoosh',
  },
  promo: {
    label: 'Реклама и промо', tag: 'РЕКЛАМА', head: 'Rubik', body: 'Rubik', upper: false,
    bg: ['#3A0B12', '#3A1A0B', '#0B2A1A', '#2A0B2A'], bg2: ['#FF5A36', '#FF9F1C', '#11C27A', '#E0218A'],
    accent: '#FFFFFF', light: '#FFE6D6', music: 'beat', trans: ['spin', 'zoom', 'slideR', 'flash'], headIn: 'pop', open: 'jingle',
  },
};

export const AI_LENGTHS = { 15: '15 секунд', 30: '30 секунд', 45: '45 секунд', 60: '1 минута' };

export const AI_VOICES = {
  Charon: 'Charon · мужской, диктор', Kore: 'Kore · женский, уверенный', Puck: 'Puck · мужской, бодрый', Aoede: 'Aoede · женский, лёгкий',
  Orus: 'Orus · мужской, твёрдый', Leda: 'Leda · женский, молодой', Fenrir: 'Fenrir · мужской, энергичный', Zephyr: 'Zephyr · женский, яркий',
};

export const VIDEO_SECONDS = { 4: '4 секунды', 6: '6 секунд', 8: '8 секунд', 10: '10 секунд', 15: '15 секунд' };
export const VIDEO_RES = { '360p': '360p · быстро', '720p': '720p', '1080p': '1080p' };

const KINDS = ['headline', 'text', 'quote', 'list', 'fact', 'cta', 'outro'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const str = (v, n = 160) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

function explain(status, msg = '', who = '') {
  const m = String(msg || '');
  if (/location is not supported|not available in your country|unsupported.?country|unsupported.?region|FAILED_PRECONDITION/i.test(m)) return `${who || 'Сервис'} недоступен в вашей стране. Включите VPN или выберите другую нейросеть.`;
  if (status === 401 || /API key not valid|invalid.?api.?key|Authentication Fails|API_KEY_INVALID|PERMISSION_DENIED.*key/i.test(m)) return `Ключ ${who} не подходит. Проверьте его в разделе «Ключи».`;
  if (status === 402 || /Insufficient Balance|billing|requires a paid|prepay/i.test(m)) return `${who}: нужен платный тариф или пополнение баланса. ${m}`.trim();
  if (status === 429 || /quota|rate.?limit|RESOURCE_EXHAUSTED/i.test(m)) return `${who}: лимит запросов исчерпан. Подождите минуту или проверьте тариф.`;
  if (status === 404 || /not found|is not supported for/i.test(m)) return `${who}: модель не найдена. Проверьте название модели в разделе «Ключи». ${m}`.trim();
  if (/safety|blocked|prohibited|policy/i.test(m)) return `${who}: запрос заблокирован фильтром нейросети. Переформулируйте без запрещённых тем.`;
  if (status >= 500) return `${who}: сервер перегружен. Попробуйте ещё раз чуть позже.`;
  return m ? `${who}: ${m}` : `${who}: ошибка ${status}`;
}

async function call(url, { method = 'POST', headers = {}, body, signal, who }) {
  let r;
  try {
    r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json', ...headers } : headers, body: body ? JSON.stringify(body) : undefined, signal });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    throw new Error(`${who}: нет связи с сервером. Проверьте интернет или VPN.`);
  }
  const txt = await r.text();
  let j = null;
  try { j = txt ? JSON.parse(txt) : null; } catch {}
  if (!r.ok) throw new Error(explain(r.status, j?.error?.message || j?.message || txt.slice(0, 240), who));
  return j;
}

const need = (key, who) => { if (!String(key || '').trim()) throw new Error(`Добавьте ключ ${who} в разделе «Ключи».`); };
const gHeaders = (s) => ({ 'x-goog-api-key': String(s.gemini).trim(), 'Api-Revision': REV });

function outputs(j) {
  const out = [];
  for (const st of Array.isArray(j?.steps) ? j.steps : []) if (st?.type === 'model_output' && Array.isArray(st.content)) out.push(...st.content);
  if (!out.length && Array.isArray(j?.outputs)) out.push(...j.outputs);
  return out;
}

function b64Bytes(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}

function pcmWav(pcm, rate = 24000) {
  const head = new ArrayBuffer(44);
  const v = new DataView(head);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length, true);
  return new Blob([head, pcm], { type: 'audio/wav' });
}

export function parseJson(txt) {
  const s = String(txt || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('Нейросеть ответила не в том формате. Попробуйте ещё раз.');
  try { return JSON.parse(s.slice(a, b + 1)); } catch { throw new Error('Нейросеть прислала сломанный сценарий. Попробуйте ещё раз.'); }
}

export async function checkKey(kind, s) {
  if (kind === 'gemini') {
    need(s.gemini, 'Gemini');
    await call(`${GEM}/models?pageSize=1`, { method: 'GET', headers: { 'x-goog-api-key': String(s.gemini).trim() }, who: 'Gemini' });
  } else {
    need(s.deepseek, 'DeepSeek');
    await call(`${DS}/models`, { method: 'GET', headers: { Authorization: `Bearer ${String(s.deepseek).trim()}` }, who: 'DeepSeek' });
  }
  return true;
}

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    music: { type: 'string', enum: ['newsbed', 'beat', 'none'] },
    scenes: {
      type: 'array', minItems: 2, maxItems: 12,
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: KINDS },
          text: { type: 'string' },
          sub: { type: 'string' },
          author: { type: 'string' },
          number: { type: 'string' },
          items: { type: 'array', maxItems: 5, items: { type: 'string' } },
          voice: { type: 'string' },
          dur: { type: 'number' },
        },
        required: ['kind', 'text', 'dur'],
      },
    },
  },
  required: ['title', 'scenes'],
};

const SYSTEM = 'Ты режиссёр и сценарист коротких роликов для медиа California NewsDay (CND) на ролевом сервере AtlantWorld (Minecraft, режим GTA 5 RP, город Лос-Сантос). '
  + 'Пиши по-русски, живо и коротко, как ведущий новостей. Не выдумывай факты, имена и цифры, которых нет в задании: можно добавлять только связки и оформление. Отвечай только JSON.';

function planPrompt({ topic, style, length, portrait }) {
  const st = AI_STYLES[style] || AI_STYLES.breaking;
  const n1 = Math.max(3, Math.round(length / 7)), n2 = Math.max(n1 + 1, Math.round(length / 4));
  return [
    'Собери сценарий ролика.',
    `Стиль: ${st.label}.`,
    `Длительность: около ${length} секунд, ${n1}–${n2} сцен.`,
    `Кадр: ${portrait ? 'вертикальный 9:16' : 'горизонтальный 16:9'}.`,
    'Тема и факты:',
    `"""${String(topic).slice(0, 6000)}"""`,
    '',
    'Ответ — JSON такого вида:',
    '{"title": "название ролика", "music": "newsbed | beat | none", "scenes": [{"kind": "headline | text | quote | list | fact | cta | outro", "text": "главный текст на экране, до 12 слов", "sub": "подзаголовок до 10 слов или пусто", "author": "автор для quote", "number": "крупная цифра для fact", "items": ["пункты для list, до 5 коротких"], "voice": "закадровый текст сцены, 1–2 предложения", "dur": 4}]}',
    'Правила: первая сцена headline, последняя outro; на экране текста меньше, чем в voice; цифры, имена и цитаты только из темы; dur в секундах от 2.5 до 8.',
  ].join('\n');
}

export async function writePlan({ provider, topic, style, length, portrait, s, signal }) {
  const clean = String(topic || '').trim();
  if (!clean) throw new Error('Напишите, о чём ролик.');
  if (provider === 'local') return localPlan(clean, style, length);
  const prompt = planPrompt({ topic: clean, style, length, portrait });
  let txt = '';
  if (provider === 'gemini') {
    need(s.gemini, 'Gemini');
    const body = { model: s.textModel, input: prompt, system_instruction: SYSTEM, response_format: { type: 'text', mime_type: 'application/json', schema: PLAN_SCHEMA }, store: false };
    const j = await call(`${GEM}/interactions`, { headers: gHeaders(s), body, signal, who: 'Gemini' });
    txt = outputs(j).filter((c) => c.type === 'text').map((c) => c.text || '').join('') || j?.output_text || '';
  } else {
    need(s.deepseek, 'DeepSeek');
    const body = {
      model: s.deepseekModel, stream: false, max_tokens: 4000, response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }],
    };
    const j = await call(`${DS}/chat/completions`, { headers: { Authorization: `Bearer ${String(s.deepseek).trim()}` }, body, signal, who: 'DeepSeek' });
    txt = j?.choices?.[0]?.message?.content || '';
  }
  if (!txt) throw new Error('Нейросеть вернула пустой ответ. Попробуйте ещё раз.');
  return normalizePlan(parseJson(txt), { length });
}

const words = (t) => String(t || '').split(/\s+/).filter(Boolean).length;

export function normalizePlan(raw, { length = 30 } = {}) {
  const scenes = (Array.isArray(raw?.scenes) ? raw.scenes : []).map((x) => ({
    kind: KINDS.includes(x?.kind) ? x.kind : 'text',
    text: str(x?.text, 150),
    sub: str(x?.sub, 110),
    author: str(x?.author, 60),
    number: str(x?.number, 18),
    items: (Array.isArray(x?.items) ? x.items : []).map((y) => str(y, 80)).filter(Boolean).slice(0, 5),
    voice: str(x?.voice, 420),
    dur: Number(x?.dur) || 0,
  })).filter((x) => x.text || x.items.length || x.number).slice(0, 12);
  if (!scenes.length) throw new Error('Сценарий пустой. Опишите тему подробнее или выберите «Без ИИ».');
  if (scenes[scenes.length - 1].kind !== 'outro') scenes.push({ kind: 'outro', text: 'Спасибо за просмотр!', sub: 'California NewsDay · AtlantWorld', author: '', number: '', items: [], voice: '', dur: 3 });
  for (const x of scenes) {
    const read = 1.4 + words(`${x.text} ${x.sub} ${x.author} ${x.items.join(' ')}`) * 0.3 + x.items.length * 0.5;
    const min = clamp(read, 2.5, 8);
    x.dur = clamp(x.dur || min, min, 10);
  }
  const total = scenes.reduce((a, x) => a + x.dur, 0);
  const k = clamp(length / Math.max(1, total), 0.7, 1.6);
  for (const x of scenes) x.dur = Math.round(clamp(x.dur * k, 2.2, 12) * 10) / 10;
  return { title: str(raw?.title, 80) || scenes[0].text || 'Ролик CND', scenes, music: ['newsbed', 'beat', 'none'].includes(raw?.music) ? raw.music : null };
}

function chunks(sentence, max = 140) {
  if (sentence.length <= max) return [sentence];
  const out = [];
  let cur = '';
  for (const part of sentence.split(/(?<=[,;:—])\s+/)) {
    const test = cur ? `${cur} ${part}` : part;
    if (test.length > max && cur) { out.push(cur); cur = part; } else cur = test;
  }
  if (cur) out.push(cur);
  return out.flatMap((p) => {
    if (p.length <= max) return [p];
    const res = [];
    let c = '';
    for (const w of p.split(/\s+/)) {
      const t = c ? `${c} ${w}` : w;
      if (t.length > max && c) { res.push(c); c = w; } else c = t;
    }
    if (c) res.push(c);
    return res.map((x) => x.slice(0, max));
  });
}

function headOf(sentence) {
  const w = sentence.replace(/[.!?…]+$/, '').split(/\s+/);
  return w.length <= 10 ? w.join(' ') : `${w.slice(0, 9).join(' ')}…`;
}

const BULLET = /^([-•*—–]|\d+[.)])\s*/;
const SAY = /[—–-]\s*(?:(?:сказал[аи]?|заявил[аи]?|отметил[аи]?|рассказал[аи]?|говорит|пишет)\s+)?(?:[а-яё]+\s+){0,2}([А-ЯЁA-Z][\p{L}]+(?:[ _][А-ЯЁA-Z][\p{L}]+)?)/u;

export function localPlan(topic, style, length = 30) {
  const st = AI_STYLES[style] || AI_STYLES.breaking;
  const lines = String(topic).replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => BULLET.test(l)).map((l) => l.replace(BULLET, ''));
  const prose = lines.filter((l) => !BULLET.test(l)).join(' ');
  const sentences = prose.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean).flatMap((x) => chunks(x));
  const first = sentences.shift() || bullets.shift() || String(topic).slice(0, 120);
  const date = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const head = headOf(first);
  const scenes = [{ kind: 'headline', text: head, sub: `Лос-Сантос · ${date}`, voice: first }];
  const cap = Math.max(2, Math.round(length / 4.5) - 2);
  let facts = 0;
  for (const s of sentences) {
    if (scenes.length > cap) break;
    const q = s.match(/[«"„](.+?)[»"“]/);
    const nums = [...s.matchAll(/(\d[\d\s.,]*\d|\d)\s?(%|\$|₽|тыс\.?|млн|млрд)?/g)];
    const num = nums.find((n) => n[2]) || nums.find((n) => n[1].replace(/\D/g, '').length >= 3 && !/^(19|20)\d\d$/.test(n[1].trim()));
    if (q && words(q[1]) >= 3) {
      const author = (s.replace(q[0], '').match(SAY) || [])[1] || '';
      scenes.push({ kind: 'quote', text: q[1], author, voice: s });
    } else if (num && facts < 2) {
      facts += 1;
      scenes.push({ kind: 'fact', number: `${num[1].trim()}${num[2] ? (num[2] === '%' ? '%' : ` ${num[2]}`) : ''}`, text: s, voice: s });
    } else scenes.push({ kind: 'text', text: s, voice: s });
  }
  if (bullets.length) scenes.push({ kind: 'list', text: style === 'top' ? 'Главное' : 'Коротко о главном', items: bullets.slice(0, 5), voice: bullets.slice(0, 5).join('. ') });
  if (style === 'promo' || style === 'event') scenes.push({ kind: 'cta', text: style === 'event' ? 'Ждём всех!' : 'Не пропустите!', sub: 'California NewsDay', voice: '' });
  scenes.push({ kind: 'outro', text: 'Спасибо за просмотр!', sub: 'California NewsDay · AtlantWorld', voice: '' });
  return normalizePlan({ title: head, scenes, music: st.music }, { length });
}

export async function geminiVideo(s, { prompt, seconds = 6, resolution = '720p', portrait = false, signal }) {
  need(s.gemini, 'Gemini');
  const text = String(prompt || '').trim();
  if (!text) throw new Error('Опишите, что должно быть в кадре.');
  const body = {
    model: s.videoModel, input: text, background: false, store: false, stream: false,
    response_format: { type: 'video', aspect_ratio: portrait ? '9:16' : '16:9', resolution, duration: `${clamp(Math.round(seconds), 3, 15)}s` },
  };
  const j = await call(`${GEM}/interactions`, { headers: gHeaders(s), body, signal, who: 'Gemini' });
  const v = outputs(j).find((c) => c.type === 'video');
  if (v?.data) return new Blob([b64Bytes(v.data)], { type: v.mime_type || 'video/mp4' });
  if (v?.uri) {
    let r;
    try { r = await fetch(v.uri, { headers: { 'x-goog-api-key': String(s.gemini).trim() }, signal }); } catch (e) {
      if (e?.name === 'AbortError') throw e;
      throw new Error('Gemini сделал видео, но браузер не смог его скачать. Попробуйте разрешение 360p или 720p.');
    }
    if (!r.ok) throw new Error(explain(r.status, await r.text(), 'Gemini'));
    return r.blob();
  }
  throw new Error('Gemini не прислал видео. Возможно, запрос заблокирован фильтром — переформулируйте.');
}

export async function geminiSpeech(s, { text, voice = 'Charon', style = '', signal }) {
  need(s.gemini, 'Gemini');
  const t = String(text || '').trim();
  if (!t) throw new Error('Нет текста для озвучки.');
  const part = { type: 'text', text: t.slice(0, 4000) };
  if (style) part.annotations = [{ type: 'speech_metadata', style }];
  const body = {
    model: s.ttsModel, store: false, input: [{ type: 'user_input', content: [part] }],
    response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice }] },
  };
  const j = await call(`${GEM}/interactions`, { headers: gHeaders(s), body, signal, who: 'Gemini' });
  const a = outputs(j).find((c) => c.type === 'audio');
  if (!a?.data) throw new Error('Gemini не прислал звук. Попробуйте другой текст или голос.');
  const bytes = b64Bytes(a.data);
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return new Blob([bytes], { type: 'audio/wav' });
  const rate = Number((String(a.mime_type || '').match(/rate=(\d+)/) || [])[1]) || 24000;
  return pcmWav(bytes, rate);
}

const CAP_SCHEMA = {
  type: 'object',
  properties: { segments: { type: 'array', items: { type: 'object', properties: { start: { type: 'number' }, end: { type: 'number' }, text: { type: 'string' } }, required: ['start', 'end', 'text'] } } },
  required: ['segments'],
};

const blobB64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1] || '');
  r.onerror = () => rej(new Error('Не удалось прочитать звук'));
  r.readAsDataURL(blob);
});

export async function geminiCaptions(s, { wav, signal }) {
  need(s.gemini, 'Gemini');
  if (wav.size > 19 * 1024 * 1024) throw new Error('Звук слишком длинный для одного запроса. Выберите клип покороче 9 минут.');
  const text = 'Распознай речь в этой записи и разбей её на короткие субтитры: 2–7 слов в каждом, по смыслу и паузам. '
    + 'Для каждого субтитра дай время начала и конца в секундах от начала записи (дробные числа) и точный текст на языке речи с пунктуацией. '
    + 'Не придумывай слова, которых нет. Если речи нет, верни пустой список.';
  const body = {
    model: s.textModel, store: false,
    input: [{ type: 'text', text }, { type: 'audio', mime_type: 'audio/wav', data: await blobB64(wav) }],
    response_format: { type: 'text', mime_type: 'application/json', schema: CAP_SCHEMA },
  };
  const j = await call(`${GEM}/interactions`, { headers: gHeaders(s), body, signal, who: 'Gemini' });
  const txt = outputs(j).filter((c) => c.type === 'text').map((c) => c.text || '').join('') || j?.output_text || '';
  const list = parseJson(txt).segments;
  if (!Array.isArray(list)) throw new Error('Gemini прислал субтитры не в том формате. Попробуйте ещё раз.');
  return list.map((x) => ({ start: Number(x.start) || 0, end: Number(x.end) || 0, text: str(x.text, 200) })).filter((x) => x.text && x.end > x.start);
}

// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useRef, useState } from 'react';
import { Bot, CircleAlert, CircleCheck, Clapperboard, KeyRound, Mic2, WandSparkles, X } from 'lucide-react';
import {
  AI_LENGTHS, AI_PROVIDERS, AI_STYLES, AI_VOICES, VIDEO_RES, VIDEO_SECONDS, aiSettings, checkKey, geminiSpeech, geminiVideo, saveAiSettings, writePlan,
} from '../../lib/video/ai.js';
import { Field, Select, Toggle } from './ui.jsx';

const KINDS = { headline: 'Заголовок', text: 'Текст', quote: 'Цитата', list: 'Список', fact: 'Цифра', cta: 'Призыв', outro: 'Концовка' };
const STYLE_OPTS = Object.fromEntries(Object.entries(AI_STYLES).map(([k, v]) => [k, v.label]));
const stop = (e) => e.stopPropagation();

function Status({ job, onCancel }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!job?.busy) return undefined;
    const t0 = performance.now();
    const id = setInterval(() => setSec(Math.round((performance.now() - t0) / 1000)), 1000);
    return () => clearInterval(id);
  }, [job?.busy, job?.id]);
  if (!job) return null;
  if (job.busy) {
    return (
      <div className="ve-ai-status">
        <div className="ve-spin" />
        <span className="grow">{job.text}{sec > 2 ? ` · ${sec} с` : ''}</span>
        <button className="icon ghost" title="Отменить" onClick={onCancel}><X size={14} /></button>
      </div>
    );
  }
  return <div className={`ve-ai-note ${job.error ? 'bad' : 'ok'}`}>{job.error ? <CircleAlert size={14} /> : <CircleCheck size={14} />}<span>{job.error || job.text}</span></div>;
}

function useJob() {
  const [job, setJob] = useState(null);
  const ctrl = useRef(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const run = async (text, fn) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    const id = Math.random();
    setJob({ busy: true, text, id });
    try {
      const done = await fn(c.signal, (t) => setJob({ busy: true, text: t, id }));
      if (!c.signal.aborted) setJob(done ? { text: done } : null);
    } catch (e) {
      if (e?.name === 'AbortError' || c.signal.aborted) setJob(null);
      else setJob({ error: `${e?.message || e}` });
    }
  };
  const cancel = () => { ctrl.current?.abort(); setJob(null); };
  return { job, run, cancel, busy: !!job?.busy };
}

export default function AiPanel({ ed }) {
  const [s, setS] = useState(aiSettings);
  const [topic, setTopic] = useState(() => localStorage.getItem('ve-ai-topic') || '');
  const [plan, setPlan] = useState(null);
  const [vprompt, setVprompt] = useState('');
  const [say, setSay] = useState('');
  const [keys, setKeys] = useState({});
  const main = useJob(), vid = useJob(), tts = useJob();
  const portrait = ed.P.h > ed.P.w * 1.05;
  const hasGem = !!String(s.gemini || '').trim();

  const set = (patch) => setS((x) => { const n = { ...x, ...patch }; saveAiSettings(n); return n; });
  useEffect(() => { const id = setTimeout(() => { try { localStorage.setItem('ve-ai-topic', topic); } catch {} }, 400); return () => clearTimeout(id); }, [topic]);

  const style = s.style || 'breaking';
  const length = Number(s.length) || 30;
  const voice = s.voice || 'Charon';

  const build = () => main.run('Пишу сценарий…', async (signal, step) => {
    if (s.provider !== 'local') step(`${AI_PROVIDERS[s.provider]} пишет сценарий…`);
    const p = await writePlan({ provider: s.provider || 'local', topic, style, length, portrait, s, signal });
    setPlan(p);
    const blobs = [];
    if (s.tts && hasGem) {
      for (let i = 0; i < p.scenes.length; i++) {
        const sc = p.scenes[i];
        if (!sc.voice) { blobs.push(null); continue; }
        step(`Озвучиваю сцену ${i + 1} из ${p.scenes.length}…`);
        blobs.push(await geminiSpeech(s, { text: sc.voice, voice, style: 'как ведущий новостей: уверенно, живо, с короткими паузами', signal }));
      }
    }
    if (signal.aborted) return '';
    step('Собираю ролик на таймлайне…');
    const res = await ed.actions.aiBuild(p, { style, voiceBlobs: blobs, sfx: s.sfx !== false, music: s.music !== false });
    if (!res) return '';
    setPlan(res.plan);
    ed.flash(`Ролик собран: ${p.scenes.length} сцен, ${Math.round(res.end - res.start)} с`);
    return `Готово: ${p.scenes.length} сцен, ${Math.round(res.end - res.start)} с. Тексты меняются кликом по слою на таймлайне.`;
  });

  const makeVideo = () => vid.run('Gemini снимает клип…', async (signal) => {
    const blob = await geminiVideo(s, { prompt: vprompt, seconds: Number(s.vsec) || 6, resolution: s.vres || '720p', portrait, signal });
    const name = `ИИ-клип ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
    await ed.actions.addMediaBlob(blob, name, 'video', { t: ed.engine?.time || 0 });
    return 'Клип добавлен в медиа и на таймлайн под курсор.';
  });

  const speak = () => tts.run('Gemini озвучивает текст…', async (signal) => {
    const blob = await geminiSpeech(s, { text: say, voice: s.voice2 || voice, style: s.manner || '', signal });
    await ed.actions.addMediaBlob(blob, `Озвучка ИИ · ${(s.voice2 || voice)}`, 'audio', { t: ed.engine?.time || 0 });
    return 'Озвучка добавлена на аудиодорожку под курсор.';
  });

  const check = async (kind) => {
    setKeys((x) => ({ ...x, [kind]: { busy: true } }));
    try { await checkKey(kind, s); setKeys((x) => ({ ...x, [kind]: { ok: true } })); } catch (e) { setKeys((x) => ({ ...x, [kind]: { error: e.message } })); }
  };
  const keyNote = (kind) => {
    const k = keys[kind];
    if (!k) return null;
    if (k.busy) return <span className="muted small">Проверяю…</span>;
    return k.ok ? <span className="ve-ai-ok small"><CircleCheck size={13} /> Ключ работает</span> : <span className="ve-ai-bad small"><CircleAlert size={13} /> {k.error}</span>;
  };

  return (
    <div className="ve-ai" onKeyDown={stop}>
      <div className="ve-ai-head"><Bot size={18} /><b className="grow">ИИ-режиссёр</b><span className="badge warn">бета</span></div>
      <p className="muted small">Опишите новость своими словами — редактор напишет сценарий и сам соберёт ролик: фоны, заголовки, цитаты, цифры, переходы, звуки и музыку. Потом всё можно поправить руками.</p>
      <textarea rows={6} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Например: В Лос-Сантосе открылся автосалон Premium Motors. Первым 50 покупателям — скидка 15%. «Рады всем гостям», — сказал владелец Иван Петров." />
      <Field label="Стиль"><Select value={style} onChange={(v) => set({ style: v })} options={STYLE_OPTS} /></Field>
      <Field label="Длина"><Select value={String(length)} onChange={(v) => set({ length: Number(v) })} options={AI_LENGTHS} /></Field>
      <Field label="Сценарий"><Select value={s.provider || 'local'} onChange={(v) => set({ provider: v })} options={AI_PROVIDERS} /></Field>
      <Toggle on={s.music !== false} onChange={(v) => set({ music: v })}>Фоновая музыка</Toggle>
      <Toggle on={s.sfx !== false} onChange={(v) => set({ sfx: v })}>Звуки на переходах</Toggle>
      <Toggle on={!!s.tts && hasGem} onChange={(v) => (hasGem ? set({ tts: v }) : ed.flash('Для голоса нужен ключ Gemini — добавьте его ниже'))}>Голос диктора (Gemini)</Toggle>
      {s.tts && hasGem && <Field label="Голос"><Select value={voice} onChange={(v) => set({ voice: v })} options={AI_VOICES} /></Field>}
      <button className="primary ve-ai-go" disabled={main.busy || !topic.trim()} onClick={build}><WandSparkles size={16} /> Собрать ролик</button>
      <Status job={main.job} onCancel={main.cancel} />
      {plan && (
        <details className="ve-ai-plan">
          <summary>Сценарий: {plan.scenes.length} сцен, {Math.round(plan.scenes.reduce((a, x) => a + x.dur, 0))} с</summary>
          <ol>
            {plan.scenes.map((sc, i) => (
              <li key={i}><b>{KINDS[sc.kind] || sc.kind}</b> · {sc.dur} с<br /><span>{sc.number ? `${sc.number} — ` : ''}{sc.text}{sc.items?.length ? `: ${sc.items.join('; ')}` : ''}</span></li>
            ))}
          </ol>
        </details>
      )}

      <h4>Видео из нейросети</h4>
      <p className="muted small">Gemini Omni снимет короткий клип по описанию. Это платная функция Google, клип готовится 1–3 минуты. Формат {portrait ? '9:16' : '16:9'} берётся из проекта.</p>
      <textarea rows={3} value={vprompt} onChange={(e) => setVprompt(e.target.value)} placeholder="Например: ночной город под дождём, полицейские машины с мигалками, кинематографично" />
      <Field label="Длина"><Select value={String(s.vsec || 6)} onChange={(v) => set({ vsec: Number(v) })} options={VIDEO_SECONDS} /></Field>
      <Field label="Качество"><Select value={s.vres || '720p'} onChange={(v) => set({ vres: v })} options={VIDEO_RES} /></Field>
      <button disabled={vid.busy || !vprompt.trim() || !hasGem} onClick={makeVideo} title={hasGem ? '' : 'Нужен ключ Gemini'}><Clapperboard size={16} /> Сгенерировать клип</button>
      <Status job={vid.job} onCancel={vid.cancel} />

      <h4>Озвучка текста</h4>
      <textarea rows={3} value={say} onChange={(e) => setSay(e.target.value)} placeholder="Текст, который прочитает диктор" />
      <Field label="Голос"><Select value={s.voice2 || voice} onChange={(v) => set({ voice2: v })} options={AI_VOICES} /></Field>
      <input value={s.manner || ''} onChange={(e) => set({ manner: e.target.value })} placeholder="Манера, например: спокойно, как ведущий новостей" />
      <button disabled={tts.busy || !say.trim() || !hasGem} onClick={speak} title={hasGem ? '' : 'Нужен ключ Gemini'}><Mic2 size={16} /> Озвучить</button>
      <Status job={tts.job} onCancel={tts.cancel} />

      <h4><KeyRound size={14} /> Ключи</h4>
      <p className="muted small">Ключи хранятся только в этом браузере и уходят напрямую в Google или DeepSeek — сайт CND их не видит. Без ключей работает сборка «Без ИИ».</p>
      <label className="ve-ai-label">Gemini <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">получить ключ</a></label>
      <div className="row ve-ai-key">
        <input type="password" autoComplete="off" spellCheck={false} value={s.gemini || ''} onChange={(e) => set({ gemini: e.target.value.trim() })} placeholder="AIza…" />
        <button disabled={!hasGem || keys.gemini?.busy} onClick={() => check('gemini')}>Проверить</button>
      </div>
      {keyNote('gemini')}
      <label className="ve-ai-label">DeepSeek <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer">получить ключ</a></label>
      <div className="row ve-ai-key">
        <input type="password" autoComplete="off" spellCheck={false} value={s.deepseek || ''} onChange={(e) => set({ deepseek: e.target.value.trim() })} placeholder="sk-…" />
        <button disabled={!String(s.deepseek || '').trim() || keys.deepseek?.busy} onClick={() => check('deepseek')}>Проверить</button>
      </div>
      {keyNote('deepseek')}
      <p className="muted small">Если Gemini пишет, что недоступен в вашей стране, включите VPN или выберите DeepSeek для сценария.</p>
      <details className="ve-ai-more">
        <summary>Модели</summary>
        <label className="ve-ai-label">Сценарий Gemini</label>
        <input value={s.textModel} onChange={(e) => set({ textModel: e.target.value.trim() })} />
        <label className="ve-ai-label">Сценарий DeepSeek</label>
        <input value={s.deepseekModel} onChange={(e) => set({ deepseekModel: e.target.value.trim() })} />
        <label className="ve-ai-label">Видео Gemini</label>
        <input value={s.videoModel} onChange={(e) => set({ videoModel: e.target.value.trim() })} />
        <label className="ve-ai-label">Голос Gemini</label>
        <input value={s.ttsModel} onChange={(e) => set({ ttsModel: e.target.value.trim() })} />
        <button className="ghost" onClick={() => set({ textModel: 'gemini-3.8-flash', deepseekModel: 'deepseek-flash', videoModel: 'gemini-omni-1.2-flash', ttsModel: 'gemini-3.8-flash-tts' })}>Вернуть стандартные</button>
      </details>
      <details className="ve-ai-more">
        <summary>А как же HyperFrames?</summary>
        <p className="muted small">HyperFrames от HeyGen собирает видео из HTML на сервере: ему нужны Node.js, Chrome и FFmpeg. У сайта CND сервера нет, поэтому здесь работает та же идея, только в браузере: нейросеть пишет сценарий, а редактор превращает его в слои на таймлайне. Всё остаётся редактируемым и сохраняется в MP4, WebM или GIF.</p>
      </details>
    </div>
  );
}

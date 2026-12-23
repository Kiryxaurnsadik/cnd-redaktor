// Если крадёте, то крадите ради реально хороших людей
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bug, ChevronLeft, Download, Redo2, Undo2 } from 'lucide-react';
import { clipEnd, findClip, tlDuration, tlOf } from '../../lib/video/model.js';
import { createEngine } from '../../lib/video/engine.js';
import { addBlobMedia, getAssets, getBlob, importFile, logoMedia, persistStorage, saveProject } from '../../lib/video/media.js';
import { decodeRange, encodeWav, mixAudio } from '../../lib/video/audio.js';
import { addCaptions, phrases, speechParts, timeText } from '../../lib/video/captions.js';
import { AI_STYLES, aiSettings, geminiCaptions } from '../../lib/video/ai.js';
import { buildPlan } from '../../lib/video/aibuild.js';
import {
  addAdjust, addMedia, addShape, addSticker, addText, copyClips, layoutClips, deleteClips, detachAudio, duplicateClips, insertFreeze, pasteClips, selectAll, splitAt,
} from '../../lib/video/ops.js';
import { TITLES, addTitle } from '../../lib/video/titles.js';
import { renderSfx, SFX_LIST } from '../../lib/video/sfx.js';
import { FX } from '../../lib/video/presets.js';
import Library from './Library.jsx';
import Preview from './Preview.jsx';
import Inspector from './Inspector.jsx';
import Timeline from './Timeline.jsx';
import ExportDialog from './ExportDialog.jsx';
import BetaNote from './BetaNote.jsx';

const typing = (e) => {
  const el = e.target;
  if (!el?.closest) return false;
  if (el.closest('textarea, select, [contenteditable="true"]')) return true;
  const inp = el.closest('input');
  return !!inp && !['checkbox', 'radio', 'button', 'color', 'file'].includes(inp.type);
};

export default function Workspace({ project, onBack, session }) {
  const [P, setP] = useState(project);
  const pRef = useRef(project);
  const hist = useRef({ past: [], future: [], merge: null });
  const [, force] = useState(0);
  const [sel, setSelState] = useState([]);
  const selRef = useRef([]);
  const [assets, setAssets] = useState({});
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const [saved, setSaved] = useState('Сохранено');
  const [exportOpen, setExportOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [tab, setTab] = useState('media');
  const [itab, setItab] = useState('main');
  const [tlH, setTlH] = useState(() => Number(localStorage.getItem('ve-tl-h')) || 300);
  const [snap, setSnap] = useState(true);
  const clip = useRef(null);
  const canvasRef = useRef(null);
  const [engine, setEngine] = useState(null);
  const toastT = useRef(0);
  const lastErr = useRef('');
  const posterAt = useRef(0);

  const flash = useCallback((m) => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(''), 3200); }, []);
  const setSel = useCallback((s) => { const v = typeof s === 'function' ? s(selRef.current) : s; selRef.current = v; setSelState(v); }, []);

  const media = useMemo(() => Object.fromEntries(P.media.map((m) => [m.id, m])), [P.media]);
  const mediaRef = useRef(media);
  mediaRef.current = media;
  const tl = tlOf(P);

  useEffect(() => {
    const e = createEngine(canvasRef.current, () => ({ P: pRef.current, tl: tlOf(pRef.current), media: mediaRef.current }));
    setEngine(e);
    return () => e.destroy();
  }, []);
  useEffect(() => { engine?.invalidate(); }, [P, engine]);

  useEffect(() => {
    let off = false;
    for (const m of P.media) {
      if (assets[m.id]) continue;
      getAssets(m.id).then((a) => { if (!off) setAssets((s) => ({ ...s, [m.id]: a })); });
    }
    return () => { off = true; };
  }, [P.media]);

  useEffect(() => {
    const on = (e) => {
      const msg = e?.reason?.message || e?.message || String(e?.reason || '');
      if (!msg || /ResizeObserver|AbortError|Отменено/.test(msg)) return;
      lastErr.current = msg;
      flash(`Ошибка: ${msg}. Если повторяется — напишите Kirill_Burnside`);
    };
    window.addEventListener('error', on); window.addEventListener('unhandledrejection', on);
    return () => { window.removeEventListener('error', on); window.removeEventListener('unhandledrejection', on); };
  }, [flash]);

  const commit = useCallback((fn, merge) => {
    const cur = pRef.current;
    const next = structuredClone(cur);
    const r = fn(next, tlOf(next));
    if (r === false) return;
    next.updated = Date.now();
    const h = hist.current;
    if (!merge || h.merge !== merge) { h.past.push(cur); if (h.past.length > 150) h.past.shift(); }
    h.future = [];
    h.merge = merge || null;
    pRef.current = next;
    setP(next);
  }, []);

  const undo = useCallback(() => {
    const h = hist.current;
    if (!h.past.length) return;
    h.future.push(pRef.current); pRef.current = h.past.pop(); h.merge = null;
    setP(pRef.current);
  }, []);
  const redo = useCallback(() => {
    const h = hist.current;
    if (!h.future.length) return;
    h.past.push(pRef.current); pRef.current = h.future.pop(); h.merge = null;
    setP(pRef.current);
  }, []);

  useEffect(() => {
    setSaved('Сохраняю…');
    const id = setTimeout(async () => {
      const p = pRef.current;
      const rec = { ...p, dur: tlDuration(tlOf(p)) };
      if (engine && !engine.playing && Date.now() - posterAt.current > 12000 && canvasRef.current?.width) {
        try {
          const c = document.createElement('canvas'); c.width = 320; c.height = Math.round((320 * p.h) / p.w);
          c.getContext('2d').drawImage(canvasRef.current, 0, 0, c.width, c.height);
          rec.poster = c.toDataURL('image/jpeg', 0.7); posterAt.current = Date.now();
          pRef.current = { ...pRef.current, poster: rec.poster };
        } catch {}
      } else if (p.poster) rec.poster = p.poster;
      try { await saveProject(rec); setSaved('Сохранено'); } catch (e) { setSaved('Не сохранено'); flash(`Не удалось сохранить: ${e.message}`); }
    }, 700);
    return () => clearTimeout(id);
  }, [P]);

  const now = () => engine?.time || 0;

  const loadAssets = (id) => getAssets(id).then((a) => setAssets((s) => ({ ...s, [id]: a })));

  const importFiles = async (files, at) => {
    const list = [...files];
    if (!list.length) return [];
    persistStorage();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      try {
        setBusy(`Импорт ${i + 1} из ${list.length}: ${f.name}`);
        const m = await importFile(f, (s) => setBusy(`${s} (${i + 1} из ${list.length})`));
        out.push(m);
        commit((p) => { p.media.push(m); });
        loadAssets(m.id);
      } catch (e) { flash(e.message || `Не удалось импортировать ${f.name}`); }
    }
    setBusy('');
    if (at && out.length) {
      let t = at.t;
      const ids = [];
      commit((p) => {
        for (const m of out) { const c = addMedia(p, m, t, at.track); ids.push(c.id); t += c.dur; }
      });
      setSel(ids);
    } else if (out.length) flash(out.length === 1 ? `Файл «${out[0].name}» добавлен в медиа` : `Добавлено файлов: ${out.length}`);
    return out;
  };

  const addMediaBlob = async (blob, name, kind, at) => {
    setBusy(`Добавляю «${name}»…`);
    try {
      const m = await addBlobMedia(blob, name, kind);
      commit((p) => { p.media.push(m); });
      loadAssets(m.id);
      if (at !== false) {
        let id = null;
        commit((p) => { const c = addMedia(p, m, at?.t ?? now(), at?.track); id = c.id; });
        setSel([id]);
      }
      return m;
    } catch (e) { flash(e.message); return null; } finally { setBusy(''); }
  };

  const sel1 = sel.length ? findClip(tl, sel[0])?.c || null : null;

  const actions = {
    importFiles,
    addMediaBlob,
    addToTimeline(m, t, track) {
      let id = null;
      commit((p) => {
        let at = t ?? now();
        let tr = track;
        if (t == null && !track) {
          const l = tlOf(p);
          const kind = m.kind === 'audio' ? 'a' : 'v';
          const list = l.tracks.filter((x) => x.kind === kind && !x.locked);
          const main = kind === 'a' ? list[0] : list[list.length - 1];
          const len = m.kind === 'image' ? 4 : m.dur || 4;
          if (main) {
            tr = main.id;
            if (main.clips.some((c) => c.start < at + len - 1e-3 && clipEnd(c) > at + 1e-3)) at = Math.max(0, ...main.clips.map(clipEnd));
          }
        }
        const c = addMedia(p, m, at, tr);
        id = c.id;
      });
      setSel([id]);
    },
    addText(key, t = now(), preview) {
      let c = null;
      commit((p) => { c = addText(p, key, t); });
      setSel([c.id]); setItab(preview ? 'anim' : 'text');
      if (preview && engine) { const d = Math.max(c.textIn?.dur || 0, c.animIn?.dur || 0); const b = c.start + Math.min(c.dur, d + 1.2); engine.playRange(c.start, b, Math.min(b, c.start + d + 0.4)); }
    },
    addSticker(s, loop, t = now()) {
      let c = null;
      commit((p) => { c = addSticker(p, s, t, loop); });
      setSel([c.id]); setItab('anim');
      engine?.playRange(c.start, c.start + 1.6, c.start + 0.6);
    },
    layout(key) {
      let n = 0;
      commit((p) => { n = layoutClips(p, selRef.current, key, mediaRef.current); if (n < 2) return false; return undefined; });
      flash(n < 2 ? 'Выберите 2–4 видео или фото на разных дорожках (Ctrl + клик)' : `Готово: экран разделён на ${n}`);
    },
    async normalize(id = selRef.current[0]) {
      const c = findClip(tlOf(pRef.current), id)?.c;
      if (!c || (c.type !== 'video' && c.type !== 'audio')) { flash('Выберите видео или звук'); return; }
      setBusy('Измеряю громкость…');
      try {
        const blob = await getBlob(c.mediaId);
        const sp = c.speed || 1;
        const buf = blob && await decodeRange(c.mediaId, blob, c.in, c.in + Math.min(c.dur * sp, 120));
        if (!buf) throw new Error('В клипе нет звука');
        let sum = 0, cnt = 0;
        for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i += 4) { const x = Math.abs(d[i]); if (x > 0.003) { sum += x * x; cnt++; } } }
        if (!cnt) throw new Error('Клип почти беззвучный');
        const rms = Math.sqrt(sum / cnt);
        const v = Math.round(Math.max(0.2, Math.min(2, 0.16 / rms)) * 100) / 100;
        commit((p, l) => { const f = findClip(l, id); if (!f) return false; f.c.volume = v; if (f.c.kf) delete f.c.kf.volume; return undefined; });
        flash(`Громкость выровнена: ${Math.round(v * 100)}%`);
      } catch (e) { flash(e.message); } finally { setBusy(''); }
    },
    async makeCaptions({ method, text, style }) {
      const l = tlOf(pRef.current);
      const c = sel1 && (sel1.type === 'video' || sel1.type === 'audio') ? sel1 : null;
      const from = c ? c.start : 0, to = Math.min(c ? clipEnd(c) : tlDuration(l), from + 540);
      if (to - from < 0.3) throw new Error('В ролике пока нет звука или видео');
      setBusy('Слушаю звук ролика…');
      try {
        const sub = c ? { ...l, tracks: l.tracks.map((tr) => ({ ...tr, clips: tr.clips.filter((x) => x.id === c.id) })) } : l;
        const mix = await mixAudio({ tl: sub, from, to, rate: 16000, mediaOf: (id) => mediaRef.current[id], getBlob });
        const mono = new AudioBuffer({ length: mix.length, numberOfChannels: 1, sampleRate: mix.sampleRate });
        const a = mix.getChannelData(0), b = mix.getChannelData(1), m = new Float32Array(mix.length);
        for (let i = 0; i < m.length; i++) m[i] = (a[i] + b[i]) / 2;
        mono.copyToChannel(m, 0);
        let segs;
        if (method === 'gemini') {
          setBusy('Gemini распознаёт речь… Это может занять минуту');
          segs = (await geminiCaptions(aiSettings(), { wav: encodeWav(mono) })).map((x) => ({ ...x, start: x.start + from, end: Math.min(to, x.end + from) }));
          if (!segs.length) throw new Error('Gemini не услышал речь в этом звуке');
        } else {
          const list = phrases(text);
          if (!list.length) throw new Error('Вставьте текст для субтитров');
          segs = timeText(list, speechParts(mono, from), from, to);
        }
        let res = null;
        commit((p) => { res = addCaptions(p, segs, style); });
        return res;
      } finally { setBusy(''); }
    },
    addShape(key, t = now()) { let id = null; commit((p) => { id = addShape(p, key, t).id; }); setSel([id]); setItab('main'); },
    addTitle(key, t = now(), preview) {
      let ids = [];
      commit((p) => { ids = addTitle(p, key, t); });
      setSel(ids.slice(-1));
      const tpl = TITLES.find((x) => x.key === key);
      if (preview && engine && tpl) engine.playRange(t, t + tpl.dur, t + Math.min(tpl.dur * 0.6, (tpl.still ?? 2) + 0.4));
    },
    addAdjust(t = now()) { let id = null; commit((p) => { id = addAdjust(p, t).id; }); setSel([id]); setItab('color'); },
    async addSfx(key, at) {
      const s = SFX_LIST.find((x) => x.key === key);
      const blob = await renderSfx(key);
      await this.addMediaBlob(blob, s.label, 'audio', at || { t: now() });
    },
    async aiBuild(src, o = {}) {
      const plan = structuredClone(src);
      const st = AI_STYLES[o.style] || AI_STYLES.breaking;
      const made = [];
      const have = (f) => pRef.current.media.find(f) || made.find(f) || null;
      const mk = async (blob, name, kind, extra) => { const m = await addBlobMedia(blob, name, kind, extra); made.push(m); return m; };
      const voices = [];
      for (let i = 0; i < (o.voiceBlobs || []).length; i++) {
        const b = o.voiceBlobs[i];
        const m = b ? await mk(b, `Голос ИИ ${i + 1}`, 'audio') : null;
        if (m && plan.scenes[i]) plan.scenes[i].dur = Math.max(plan.scenes[i].dur, Math.round(((m.dur || 0) + 0.8) * 10) / 10);
        voices.push(m);
      }
      const sfx = {};
      if (o.sfx) {
        const keys = new Set([st.open, 'whoosh']);
        for (const sc of plan.scenes) { if (sc.kind === 'list') keys.add('pop'); if (sc.kind === 'fact') keys.add('ding'); }
        for (const key of keys) {
          const s = SFX_LIST.find((x) => x.key === key);
          if (s) sfx[key] = have((m) => m.sfxKey === key) || await mk(await renderSfx(key), s.label, 'audio', { sfxKey: key });
        }
      }
      let music = null;
      const mkey = o.music ? (plan.music && plan.music !== 'none' ? plan.music : st.music) : null;
      if (mkey) {
        const s = SFX_LIST.find((x) => x.key === mkey);
        if (s) music = have((m) => m.sfxKey === mkey) || await mk(await renderSfx(mkey), s.label, 'audio', { sfxKey: mkey });
      }
      let logo = null;
      if (plan.scenes.some((sc) => sc.kind === 'outro')) {
        logo = have((m) => m.logoKey === 'iconWhite');
        if (!logo) { logo = { ...(await logoMedia('iconWhite')), logoKey: 'iconWhite' }; made.push(logo); }
      }
      let res = null;
      commit((p) => {
        for (const m of made) if (!p.media.some((x) => x.id === m.id)) p.media.push(m);
        res = buildPlan(p, plan, { style: o.style, voices, sfx, music, logo });
      });
      made.forEach((m) => loadAssets(m.id));
      if (!res) return null;
      setSel([]);
      engine?.seek(res.start);
      return { ...res, plan };
    },
    split() {
      let made = [];
      commit((p) => { made = splitAt(p, selRef.current, now()); if (!made.length) return false; return undefined; });
      if (!made.length) flash('Поставьте курсор внутрь клипа, чтобы разрезать');
    },
    remove(ripple = false) {
      if (!selRef.current.length) return;
      commit((p) => deleteClips(p, selRef.current, ripple));
      setSel([]);
    },
    duplicate() {
      if (!selRef.current.length) return;
      let ids = [];
      commit((p) => { ids = duplicateClips(p, selRef.current); });
      setSel(ids);
    },
    copy() { clip.current = copyClips(pRef.current, selRef.current); if (clip.current) flash('Скопировано'); },
    cut() { this.copy(); this.remove(); },
    paste() {
      if (!clip.current) return;
      let ids = [];
      commit((p) => { ids = pasteClips(p, clip.current, now()); });
      setSel(ids);
    },
    selectAll() { setSel(selectAll(pRef.current)); },
    detach() {
      const c = sel1;
      if (!c || c.type !== 'video') { flash('Выберите видеоклип'); return; }
      if (media[c.mediaId]?.hasAudio === false) { flash('В этом видео нет звука'); return; }
      let id = null;
      commit((p) => { id = detachAudio(p, c.id)?.id; });
      if (id) { setSel([id]); flash('Звук отделён на аудиодорожку'); }
    },
    async freeze() {
      const c = sel1;
      if (!c || c.type !== 'video') { flash('Выберите видеоклип и поставьте курсор на нужный кадр'); return; }
      const t = now();
      if (t < c.start || t > clipEnd(c)) { flash('Курсор должен стоять на выбранном клипе'); return; }
      setBusy('Делаю стоп-кадр…');
      try {
        const cv = await engine.clipFrame(c);
        if (!cv) throw new Error('Кадр ещё не загрузился, попробуйте ещё раз');
        const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
        const m = await addBlobMedia(blob, `Стоп-кадр ${c.name || ''}`.trim(), 'image');
        let id = null;
        commit((p) => { p.media.push(m); id = insertFreeze(p, c.id, t, m, 2)?.id; });
        loadAssets(m.id);
        if (id) setSel([id]);
      } catch (e) { flash(e.message); } finally { setBusy(''); }
    },
    applyTransition(type, id = selRef.current[0], preview) {
      if (!id) { flash('Сначала выберите клип, к началу которого добавить переход'); return; }
      let c = null;
      commit((p, l) => { const f = findClip(l, id); if (!f) return false; f.c.trans = type === 'none' ? null : { type, dur: f.c.trans?.dur || 0.6 }; c = f.c; return undefined; });
      setSel([id]); setItab('anim');
      if (preview && c?.trans && engine) { const d = c.trans.dur; const end = c.start + c.dur; engine.playRange(Math.max(0, c.start - d / 2 - 0.6), Math.min(end, c.start + d / 2 + 0.7), Math.min(end - 0.02, c.start + d / 2 + 0.4)); }
    },
    toggleFx(type, id = selRef.current[0]) {
      if (!id) { flash('Сначала выберите клип'); return; }
      commit((p, l) => {
        const f = findClip(l, id); if (!f) return false;
        const has = (f.c.fx || []).some((x) => x.type === type);
        f.c.fx = has ? f.c.fx.filter((x) => x.type !== type) : [...(f.c.fx || []), { type, v: 1 }];
        return undefined;
      });
      setSel([id]); setItab('fx');
    },
    applyFilter(key, id = selRef.current[0]) {
      if (!id) { flash('Сначала выберите клип'); return; }
      commit((p, l) => { const f = findClip(l, id); if (!f) return false; f.c.filter = key; return undefined; });
      setSel([id]); setItab('color');
    },
    dropItem(item, t, track, onClip) {
      if (item.kind === 'media') { const m = media[item.id]; if (m) this.addToTimeline(m, t, track); }
      else if (item.kind === 'text') this.addText(item.key, t);
      else if (item.kind === 'shape') this.addShape(item.key, t);
      else if (item.kind === 'title') this.addTitle(item.key, t);
      else if (item.kind === 'sfx') this.addSfx(item.key, { t, track });
      else if (item.kind === 'adjust') this.addAdjust(t);
      else if (item.kind === 'sticker') this.addSticker(item.s, item.loop, t);
      else if (item.kind === 'transition') this.applyTransition(item.key, onClip);
      else if (item.kind === 'fx') this.toggleFx(item.key, onClip);
      else if (item.kind === 'filter') this.applyFilter(item.key, onClip);
    },
  };
  const actRef = useRef(actions);
  actRef.current = actions;

  useEffect(() => {
    const key = (e) => {
      if (typing(e) || exportOpen) return;
      const a = actRef.current;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const fps = pRef.current.fps || 30;
      const t = engine?.time || 0;
      if (e.code === 'Space') { e.preventDefault(); engine?.toggle(); return; }
      if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (mod && k === 'c') { e.preventDefault(); a.copy(); return; }
      if (mod && k === 'x') { e.preventDefault(); a.cut(); return; }
      if (mod && k === 'v') { e.preventDefault(); a.paste(); return; }
      if (mod && k === 'd') { e.preventDefault(); a.duplicate(); return; }
      if (mod && k === 'a') { e.preventDefault(); a.selectAll(); return; }
      if (mod && k === 'b') { e.preventDefault(); a.split(); return; }
      if (mod && k === 'e') { e.preventDefault(); setExportOpen('mp4'); return; }
      if (mod) return;
      if (k === 's') { e.preventDefault(); a.split(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); a.remove(e.shiftKey); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); engine?.seek(t - (e.shiftKey ? 1 : 1 / fps)); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); engine?.seek(t + (e.shiftKey ? 1 : 1 / fps)); return; }
      if (e.key === 'Home') { e.preventDefault(); engine?.seek(0); return; }
      if (e.key === 'End') { e.preventDefault(); engine?.seek(tlDuration(tlOf(pRef.current))); return; }
      if (k === 'k') { engine?.pause(); return; }
      if (k === 'l') { engine?.play(); return; }
      if (k === 'j') { engine?.pause(); engine?.seek(t - 2); return; }
      if (k === 't') { a.addText('title'); return; }
      if (k === 'n') { setSnap((v) => !v); return; }
      if (e.key === 'Escape') setSel([]);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [engine, exportOpen, undo, redo]);

  const onDrop = (e) => {
    if (!e.dataTransfer?.files?.length || e.defaultPrevented) return;
    e.preventDefault();
    importFiles(e.dataTransfer.files);
  };

  const startResize = (e) => {
    e.preventDefault();
    const y0 = e.clientY, h0 = tlH;
    const move = (ev) => { const h = Math.max(170, Math.min(window.innerHeight - 260, h0 - (ev.clientY - y0))); setTlH(h); };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); localStorage.setItem('ve-tl-h', String(Math.round(tlH))); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  const ed = {
    P, tl, media, assets, sel, setSel, sel1, engine, commit, undo, redo, flash, setBusy, actions, snap, setSnap,
    canUndo: hist.current.past.length > 0, canRedo: hist.current.future.length > 0, tab, setTab, itab, setItab,
    openExport: (f) => setExportOpen(typeof f === 'string' ? f : 'mp4'), exportFormat: typeof exportOpen === 'string' ? exportOpen : 'mp4', session, refresh: () => force((x) => x + 1),
  };

  return (
    <div className="ve-root" onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); }} onDrop={onDrop}>
      <header className="ve-top">
        <button className="ghost ve-back" onClick={onBack} title="К списку проектов"><ChevronLeft size={18} /> Проекты</button>
        <input className="ve-title" value={P.name} onChange={(e) => commit((p) => { p.name = e.target.value; }, 'name')} onKeyDown={(e) => e.stopPropagation()} />
        <span className="ve-saved muted small">{saved}</span>
        <button className="ve-beta" onClick={() => setBugOpen(true)} title="Бета-версия: возможны ошибки"><Bug size={14} /> БЕТА · ошибки пишите Kirill_Burnside</button>
        <div className="grow" />
        <button className="icon ghost" onClick={undo} disabled={!ed.canUndo} title="Отменить (Ctrl+Z)"><Undo2 size={18} /></button>
        <button className="icon ghost" onClick={redo} disabled={!ed.canRedo} title="Вернуть (Ctrl+Y)"><Redo2 size={18} /></button>
        <button className="primary" onClick={() => setExportOpen('mp4')}><Download size={16} /> Экспорт</button>
      </header>
      <div className="ve-main" style={{ '--tl-h': `${tlH}px` }}>
        <Library ed={ed} />
        <Preview ed={ed} canvasRef={canvasRef} />
        <Inspector ed={ed} />
      </div>
      <div className="ve-split" onPointerDown={startResize} title="Потяните, чтобы изменить высоту таймлайна" />
      <Timeline ed={ed} height={tlH} />
      {exportOpen && <ExportDialog ed={ed} onClose={() => setExportOpen(false)} />}
      {bugOpen && <BetaNote onClose={() => setBugOpen(false)} report={{ project: P, lastError: lastErr.current, fx: Object.keys(FX).length }} />}
      {busy && <div className="ve-busy"><div className="ve-spin" />{busy}</div>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}


// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useRef, useState } from 'react';
import { Download, Send, X } from 'lucide-react';
import { api } from '../../api/index.js';
import { WATERMARK_STYLES, applyWatermark } from '../../lib/watermark.js';
import { isWebhook, postToDiscord } from '../../lib/discord.js';
import { clipEnd, findClip, fmtTime, tlDuration } from '../../lib/video/model.js';
import { EXPORT_FORMATS, EXPORT_QUALITY, EXPORT_SIZES, canEncode, exportMedia, outSize } from '../../lib/video/export.js';
import { Num } from './ui.jsx';

const mb = (b) => `${(b / 1048576).toFixed(b > 10485760 ? 0 : 1)} МБ`;

export default function ExportDialog({ ed, onClose }) {
  const { P, tl } = ed;
  const dur = tlDuration(tl);
  const [format, setFormat] = useState(ed.exportFormat || 'mp4');
  const [quality, setQuality] = useState('high');
  const [size, setSize] = useState('orig');
  const [gifSize, setGifSize] = useState('480');
  const selClips = ed.sel.map((id) => findClip(tl, id)?.c).filter(Boolean);
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(dur);
  const [settings, setSettings] = useState({ watermarkOpacity: 0.85, watermarkCorner: 'br', watermarkStyle: 'corner', watermarkChoice: true });
  const [wmStyle, setWmStyle] = useState('');
  const [st, setSt] = useState(null);
  const [comment, setComment] = useState('');
  const [channel, setChannel] = useState(0);
  const [sending, setSending] = useState(false);
  const ctrl = useRef(null);
  const urlRef = useRef('');

  useEffect(() => { api.getSettings().then((s) => s && setSettings((p) => ({ ...p, ...s }))).catch(() => {}); }, []);
  useEffect(() => () => { ctrl.current?.abort(); if (urlRef.current) setTimeout(() => URL.revokeObjectURL(urlRef.current), 60000); }, []);

  const styleNow = (settings.watermarkChoice && wmStyle) || settings.watermarkStyle || 'corner';
  const channels = (settings.discordChannels?.length ? settings.discordChannels : settings.discordWebhook ? [{ name: 'Discord', url: settings.discordWebhook }] : []).filter((c) => isWebhook(c.url));
  const span = () => {
    if (range === 'sel' && selClips.length) return [Math.min(...selClips.map((c) => c.start)), Math.max(...selClips.map(clipEnd))];
    if (range === 'custom') return [Math.max(0, Math.min(from, to - 0.1)), Math.min(dur, Math.max(to, from + 0.1))];
    return [0, dur];
  };
  const [a, b] = span();
  const len = Math.max(0, b - a);
  const gifLong = format === 'gif' && len > 20;
  const busy = st && !st.done && !st.error;
  const dims = format === 'gif' ? outSize(P, gifSize) : outSize(P, size);
  const base = (P.name || 'cnd-video').replace(/[\\/:*?"<>|]+/g, '_');

  const save = (blob, name) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    const el = document.createElement('a'); el.href = url; el.download = name; document.body.appendChild(el); el.click(); el.remove();
    return url;
  };

  const run = async () => {
    if (format !== 'png' && format !== 'wav' && len < 0.05) { setSt({ error: 'На таймлайне пусто — добавьте клипы' }); return; }
    if (gifLong) { setSt({ error: 'GIF можно сделать максимум из 20 секунд. Выберите отрезок или формат MP4.' }); return; }
    ctrl.current = new AbortController();
    setSt({ p: 0, text: 'Начинаю…' });
    let exportId = '';
    try {
      const rec = await api.logExport({ workId: null, title: P.name, format: `видео-${format}`, watermark: WATERMARK_STYLES[styleNow] || styleNow });
      exportId = rec?.id || '';
    } catch {}
    const wm = { author: ed.session?.nickname || '', exportId, opacity: settings.watermarkOpacity, corner: settings.watermarkCorner, style: styleNow };
    const t1 = performance.now();
    try {
      if (format === 'png') {
        const k = outSize(P, size).w / P.w;
        const cv = await ed.engine.still(k);
        await applyWatermark(cv, { ...wm, avoid: [] });
        const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
        const name = `${base}-${fmtTime(ed.engine.time, P.fps).replace(/:/g, '-')}.png`;
        const url = save(blob, name);
        setSt({ done: { url, name, size: blob.size, blob, kind: 'png' } });
        return;
      }
      const res = await exportMedia({
        P, tl, from: a, to: b, format, quality, sizeKey: size, gifSize, wm: format === 'wav' ? null : wm, mediaOf: (id) => ed.media[id],
        signal: ctrl.current.signal,
        onProgress: (p, text) => setSt({ p, text }),
      });
      const name = `${base}.${res.ext}`;
      const url = save(res.blob, name);
      setSt({ done: { url, name, size: res.blob.size, blob: res.blob, kind: format, secs: (performance.now() - t1) / 1000, codec: res.codec } });
    } catch (e) {
      if (e?.name === 'AbortError') setSt(null);
      else setSt({ error: `${e?.message || e}. Если ошибка повторяется — напишите Kirill_Burnside.` });
    }
  };

  const send = async () => {
    const ch = channels[channel] || channels[0];
    if (!ch || !st?.done) return;
    setSending(true);
    try {
      const text = [comment.trim(), `🎬 **${P.name}** · автор: ${ed.session?.nickname || ''}`].filter(Boolean).join('\n');
      await postToDiscord(ch.url, { content: text, file: st.done.blob, filename: st.done.name });
      ed.flash(`Отправлено в канал «${ch.name}»`);
    } catch (e) { ed.flash(e.message); }
    setSending(false);
  };

  return (
    <div className="modal-back" onPointerDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="modal ve-export">
        <div className="row"><h3 className="grow">Экспорт</h3><button className="icon ghost" onClick={() => { ctrl.current?.abort(); onClose(); }}><X size={18} /></button></div>
        {!canEncode() && format !== 'gif' && format !== 'png' && format !== 'wav' && (
          <p className="error">Этот браузер не умеет собирать видео. Откройте редактор в Chrome, Edge или Яндекс Браузере — или в программе «CND Редактор».</p>
        )}
        <div className="ve-fmt">
          {Object.entries(EXPORT_FORMATS).map(([k, f]) => (
            <button key={k} className={format === k ? 'on' : ''} disabled={busy} onClick={() => setFormat(k)}><b>{f.label}</b><span>{f.hint}</span></button>
          ))}
        </div>
        {format !== 'wav' && (
          <div className="row wrap ve-exrow">
            <label>Размер</label>
            {format === 'gif' ? (
              <div className="seg">{['480', '720'].map((k) => <button key={k} className={gifSize === k ? 'on' : ''} onClick={() => setGifSize(k)}>{k}p</button>)}</div>
            ) : (
              <div className="seg">{EXPORT_SIZES.map((s) => <button key={s.key} className={size === s.key ? 'on' : ''} onClick={() => setSize(s.key)}>{s.label}</button>)}</div>
            )}
            <span className="muted small">{dims.w}×{dims.h}</span>
          </div>
        )}
        {(format === 'mp4' || format === 'webm') && (
          <div className="row wrap ve-exrow">
            <label>Качество</label>
            <div className="seg">{Object.entries(EXPORT_QUALITY).map(([k, q]) => <button key={k} className={quality === k ? 'on' : ''} onClick={() => setQuality(k)}>{q.label}</button>)}</div>
          </div>
        )}
        {format !== 'png' && (
          <div className="row wrap ve-exrow">
            <label>Отрезок</label>
            <div className="seg">
              <button className={range === 'all' ? 'on' : ''} onClick={() => setRange('all')}>Весь проект</button>
              <button className={range === 'sel' ? 'on' : ''} disabled={!selClips.length} onClick={() => setRange('sel')}>Выбранные клипы</button>
              <button className={range === 'custom' ? 'on' : ''} onClick={() => setRange('custom')}>Свой</button>
            </div>
            {range === 'custom' && <span className="row small">от <Num value={from} step={0.1} min={0} max={dur} digits={1} suffix=" с" onChange={setFrom} /> до <Num value={to} step={0.1} min={0} max={dur} digits={1} suffix=" с" onChange={setTo} /></span>}
            <span className="muted small">{fmtTime(len, P.fps)}</span>
          </div>
        )}
        {format !== 'wav' && settings.watermarkChoice && (
          <div className="row wrap ve-exrow">
            <label>Водяной знак</label>
            <select value={styleNow} onChange={(e) => setWmStyle(e.target.value)} style={{ maxWidth: 280 }}>
              {Object.entries(WATERMARK_STYLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        )}
        {gifLong && <p className="error">GIF — максимум 20 секунд. Выберите «Свой» отрезок или MP4.</p>}
        {st?.error && <p className="error">{st.error}</p>}
        {busy && (
          <div className="ve-progress">
            <div className="ve-bar"><i style={{ width: `${Math.round((st.p || 0) * 100)}%` }} /></div>
            <div className="row small"><span className="grow">{st.text}</span><b>{Math.round((st.p || 0) * 100)}%</b></div>
            <p className="muted small">Не закрывайте вкладку. Видео собирается прямо на вашем компьютере.</p>
          </div>
        )}
        {st?.done && (
          <div className="ve-done">
            {(st.done.kind === 'mp4' || st.done.kind === 'webm') && <video src={st.done.url} controls playsInline />}
            {(st.done.kind === 'gif' || st.done.kind === 'png') && <img src={st.done.url} alt="" />}
            {st.done.kind === 'wav' && <audio src={st.done.url} controls />}
            <div className="row small"><b className="grow">{st.done.name}</b><span>{mb(st.done.size)}{st.done.secs ? ` · собрано за ${Math.round(st.done.secs)} с` : ''}</span></div>
            <div className="row">
              <a className="ve-dl" href={st.done.url} download={st.done.name}><Download size={15} /> Скачать ещё раз</a>
            </div>
            {!!channels.length && (
              <div className="ve-discord">
                <label>Отправить в Discord</label>
                {channels.length > 1 && <select value={channel} onChange={(e) => setChannel(Number(e.target.value))}>{channels.map((c, i) => <option key={i} value={i}>#{c.name}</option>)}</select>}
                <input placeholder="Текст к посту (необязательно)" value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
                {st.done.size > 10 * 1048576 && <p className="muted small">Файл больше 10 МБ — Discord может его не принять. Выберите «Лёгкий файл» или 720p.</p>}
                <button disabled={sending} onClick={send}><Send size={15} /> {sending ? 'Отправляю…' : `В канал «${(channels[channel] || channels[0]).name}»`}</button>
              </div>
            )}
          </div>
        )}
        <div className="row" style={{ marginTop: 14 }}>
          <span className="muted small grow">Водяной знак CND ставится на каждый кадр.</span>
          {busy ? <button onClick={() => ctrl.current?.abort()}>Отменить</button>
            : <button className="primary" onClick={run}><Download size={16} /> {st?.done ? 'Собрать заново' : 'Собрать и скачать'}</button>}
        </div>
      </div>
    </div>
  );
}

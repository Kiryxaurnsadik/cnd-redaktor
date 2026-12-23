// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight, AudioLines, Bot, Film, Image, LayoutTemplate, Music, Palette, Play, Plus, ScreenShare, Shapes, SlidersHorizontal, Smile, Sparkles, Square, Trash2, Type, Upload, Wand2,
} from 'lucide-react';
import { fmtShort, usedMedia } from '../../lib/video/model.js';
import { FILTERS, FX, SHAPE_PRESETS, STICKERS, STICKER_LOOPS, TEXT_PRESETS, TRANSITIONS, WORD_STICKERS } from '../../lib/video/presets.js';
import { TITLES } from '../../lib/video/titles.js';
import { SFX_LIST, playSfx, stopSfx } from '../../lib/video/sfx.js';
import { LOGOS, libraryDelete, libraryList, logoMedia } from '../../lib/video/media.js';
import { textPresetScene, titleScene, transScene } from '../../lib/video/minis.js';
import Recorder from './Recorder.jsx';
import AiPanel from './AiPanel.jsx';
import Tile from './Tile.jsx';
import CaptionsPanel from './CaptionsPanel.jsx';

const TABS = [
  { key: 'media', label: 'Медиа', icon: Film },
  { key: 'text', label: 'Текст', icon: Type },
  { key: 'titles', label: 'Титры', icon: LayoutTemplate },
  { key: 'stickers', label: 'Стикеры', icon: Smile },
  { key: 'sounds', label: 'Звуки', icon: Music },
  { key: 'trans', label: 'Переходы', icon: ArrowLeftRight },
  { key: 'fx', label: 'Эффекты', icon: Sparkles },
  { key: 'filters', label: 'Фильтры', icon: Palette },
  { key: 'shapes', label: 'Фигуры', icon: Shapes },
  { key: 'ai', label: 'ИИ · бета', icon: Bot },
];

const drag = (item) => ({
  draggable: true,
  onDragStart: (e) => { e.dataTransfer.setData('application/x-cnd-ve', JSON.stringify(item)); e.dataTransfer.effectAllowed = 'copy'; },
});

function MediaTab({ ed }) {
  const fileRef = useRef(null);
  const [lib, setLib] = useState([]);
  const [rec, setRec] = useState(null);
  const [filter, setFilter] = useState('all');
  useEffect(() => { libraryList().then(setLib).catch(() => {}); }, []);
  const used = usedMedia(ed.P);
  const list = ed.P.media.filter((m) => filter === 'all' || m.kind === filter);
  const removeMedia = (m) => {
    const inUse = used.has(m.id);
    if (inUse && !window.confirm(`«${m.name}» есть на таймлайне. Удалить файл и все его клипы?`)) return;
    ed.commit((p) => {
      p.media = p.media.filter((x) => x.id !== m.id);
      for (const tl of p.timelines) for (const tr of tl.tracks) tr.clips = tr.clips.filter((c) => c.mediaId !== m.id);
    });
  };
  return (
    <>
      <div className="ve-lib-actions">
        <button className="primary" onClick={() => fileRef.current?.click()}><Upload size={16} /> Импорт</button>
        <button onClick={() => setRec('screen')} title="Записать окно игры или экран"><ScreenShare size={16} /></button>
        <input ref={fileRef} type="file" multiple hidden accept="video/*,audio/*,image/*,.mkv,.mov,.m4a,.flac,.opus"
          onChange={(e) => { ed.actions.importFiles(e.target.files); e.target.value = ''; }} />
      </div>
      <div className="seg ve-seg">
        {[['all', 'Все'], ['video', 'Видео'], ['image', 'Фото'], ['audio', 'Звук']].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
      </div>
      {!list.length && <p className="muted small">Перетащите файлы в окно редактора или нажмите «Импорт». Видео: MP4, WebM, MOV. Звук: MP3, WAV, OGG, M4A. Фото: PNG, JPG, GIF, WEBP.</p>}
      <div className="ve-grid2">
        {list.map((m) => {
          const a = ed.assets[m.id];
          return (
            <div key={m.id} className={`ve-mcard${used.has(m.id) ? ' used' : ''}`} {...drag({ kind: 'media', id: m.id })} onDoubleClick={() => ed.actions.addToTimeline(m)} title={`${m.name}\nДважды нажмите или перетащите на таймлайн`}>
              <div className="ve-mthumb" style={a?.thumbs?.[0] ? { backgroundImage: `url(${a.thumbs[Math.floor(a.thumbs.length / 3)] || a.thumbs[0]})` } : undefined}>
                {m.kind === 'audio' && <AudioLines size={26} />}
                {m.dur > 0 && <span className="ve-mdur">{fmtShort(m.dur)}</span>}
                <span className="ve-mkind">{m.kind === 'video' ? <Film size={11} /> : m.kind === 'image' ? <Image size={11} /> : <Music size={11} />}</span>
              </div>
              <div className="ve-mname">{m.name}</div>
              <div className="ve-mbtns">
                <button className="icon" title="На таймлайн" onClick={() => ed.actions.addToTimeline(m)}><Plus size={13} /></button>
                <button className="icon" title="Удалить из проекта" onClick={() => removeMedia(m)}><Trash2 size={13} /></button>
              </div>
            </div>
          );
        })}
      </div>
      <h4>Логотипы CND</h4>
      <div className="ve-grid2">
        {LOGOS.map((l) => (
          <button key={l.key} className="ve-logo" onClick={async () => { ed.setBusy('Готовлю логотип…'); try { const mm = await logoMedia(l.key); ed.commit((p) => { p.media.push(mm); }); ed.actions.addToTimeline(mm); } catch (e) { ed.flash(e.message); } ed.setBusy(''); }}>
            <img src={l.src} alt="" draggable={false} /><span>{l.label}</span>
          </button>
        ))}
      </div>
      <h4>Из редактора CND</h4>
      {!lib.length && <p className="muted small">В редакторе статей нажмите «Экспорт → В видеоредактор», и картинка появится здесь.</p>}
      <div className="ve-grid2">
        {lib.map((it) => (
          <div key={it.id} className="ve-mcard" title={it.name}>
            <LibThumb blob={it.blob} onClick={() => ed.actions.addMediaBlob(it.blob, it.name, 'image')} />
            <div className="ve-mname">{it.name}</div>
            <div className="ve-mbtns">
              <button className="icon" title="На таймлайн" onClick={() => ed.actions.addMediaBlob(it.blob, it.name, 'image')}><Plus size={13} /></button>
              <button className="icon" title="Убрать из списка" onClick={async () => { await libraryDelete(it.id); setLib(await libraryList()); }}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      {rec && <Recorder ed={ed} mode={rec} onClose={() => setRec(null)} />}
    </>
  );
}

function LibThumb({ blob, onClick }) {
  const [url, setUrl] = useState('');
  useEffect(() => { const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [blob]);
  return <div className="ve-mthumb" style={{ backgroundImage: url ? `url(${url})` : undefined, backgroundSize: 'contain', backgroundRepeat: 'no-repeat' }} onDoubleClick={onClick} />;
}

function SoundsTab({ ed }) {
  const [playing, setPlaying] = useState(null);
  useEffect(() => () => stopSfx(), []);
  const group = (music) => SFX_LIST.filter((s) => s.music === music).map((s) => (
    <div key={s.key} className="ve-sfx" {...drag({ kind: 'sfx', key: s.key })}>
      <button className="icon ghost" title="Послушать" onClick={() => { if (playing === s.key) { stopSfx(); setPlaying(null); } else { playSfx(s.key); setPlaying(s.key); setTimeout(() => setPlaying((x) => (x === s.key ? null : x)), s.dur * 1000); } }}>
        {playing === s.key ? <Square size={14} /> : <Play size={14} />}
      </button>
      <span className="grow">{s.label}</span>
      <span className="muted small">{s.dur.toFixed(1)} с</span>
      <button className="icon ghost" title="Добавить на таймлайн" onClick={() => ed.actions.addSfx(s.key)}><Plus size={14} /></button>
    </div>
  ));
  return (
    <>
      <p className="muted small">Все звуки созданы прямо в редакторе — их можно использовать без авторских прав.</p>
      <h4>Звуковые эффекты</h4>
      {group(false)}
      <h4>Музыкальные петли</h4>
      {group(true)}
    </>
  );
}

function TextTab({ ed }) {
  const anim = useMemo(() => TEXT_PRESETS.filter((t) => t.anim).map((t) => ({ t, scene: textPresetScene(t) })), []);
  return (
    <>
      <CaptionsPanel ed={ed} />
      <p className="muted small">Нажмите или перетащите на таймлайн. Текст меняется справа.</p>
      <div className="ve-grid2">
        {TEXT_PRESETS.filter((t) => !t.anim).map((t) => (
          <button key={t.key} className="ve-tpl" {...drag({ kind: 'text', key: t.key })} onClick={() => ed.actions.addText(t.key)}>
            <span style={{
              fontFamily: t.o.font, fontWeight: t.o.bold ? 700 : 400, fontStyle: t.o.italic ? 'italic' : 'normal',
              color: t.o.color === 'rgba(0,0,0,0)' ? 'transparent' : t.o.color, WebkitTextStroke: t.o.strokeW ? `1px ${t.o.stroke}` : undefined,
              background: t.o.bgOn ? t.o.bgColor : 'transparent', padding: t.o.bgOn ? '2px 6px' : 0, borderRadius: 4,
              textShadow: t.o.glow ? `0 0 8px ${t.o.shadowColor}` : undefined, letterSpacing: t.o.ls ? 1 : 0,
            }}>{t.label}</span>
          </button>
        ))}
      </div>
      <h4>Анимированный текст</h4>
      <p className="muted small">Наведите, чтобы посмотреть. Анимацию букв потом можно сменить во вкладке «Анимация» справа.</p>
      <div className="ve-atiles two">
        {anim.map(({ t, scene }) => (
          <Tile key={t.key} scene={scene} label={t.label} res={[256, 144]} drag={drag({ kind: 'text', key: t.key })} onPick={() => ed.actions.addText(t.key, undefined, true)} />
        ))}
      </div>
    </>
  );
}

function StickersTab({ ed }) {
  const [loop, setLoop] = useState(() => localStorage.getItem('ve-st-loop') || 'float');
  const pick = (v) => { setLoop(v); localStorage.setItem('ve-st-loop', v); };
  return (
    <>
      <p className="muted small">Нажмите или перетащите на таймлайн. Стикер появляется с анимацией и двигается всё время.</p>
      <div className="ve-field"><span className="ve-flabel">Движение</span>
        <div className="ve-fctl"><select value={loop} onChange={(e) => pick(e.target.value)}>{Object.entries(STICKER_LOOPS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      </div>
      <h4>Надписи</h4>
      <div className="ve-grid2">
        {WORD_STICKERS.map((w) => (
          <button key={w.key} className="ve-tpl ve-wstk" {...drag({ kind: 'sticker', s: { key: w.key } })} onClick={() => ed.actions.addSticker({ key: w.key })}>
            <span style={{ fontFamily: w.o.font, background: w.o.bgOn ? w.o.bgColor : 'transparent', color: w.o.color || '#fff', padding: '2px 8px', borderRadius: 6, WebkitTextStroke: w.o.strokeW ? `1px ${w.o.stroke}` : undefined }}>{w.o.text}</span>
          </button>
        ))}
      </div>
      {STICKERS.map((g) => (
        <div key={g.cat}>
          <h4>{g.cat}</h4>
          <div className="ve-stickers">
            {g.list.map((e) => <button key={e} className="ve-stk" title="Добавить стикер" {...drag({ kind: 'sticker', s: e, loop })} onClick={() => ed.actions.addSticker(e, loop)}>{e}</button>)}
          </div>
        </div>
      ))}
    </>
  );
}

function TitlesTab({ ed }) {
  const list = useMemo(() => TITLES.map((t) => ({ t, scene: titleScene(t) })), []);
  return (
    <>
      <p className="muted small">Готовые анимированные титры из нескольких слоёв. Наведите, чтобы посмотреть. Тексты потом меняются по клику.</p>
      <div className="ve-atiles two">
        {list.map(({ t, scene }) => (
          <Tile key={t.key} scene={scene} label={t.label} res={[256, 144]} badge={`${t.dur} с`} drag={drag({ kind: 'title', key: t.key })} onPick={() => ed.actions.addTitle(t.key, undefined, true)} />
        ))}
      </div>
    </>
  );
}

function TransTab({ ed }) {
  const list = useMemo(() => Object.entries(TRANSITIONS).map(([k, l]) => ({ k, l, scene: transScene(k, 0.8) })), []);
  const cur = ed.sel1?.trans?.type;
  return (
    <>
      <p className="muted small">Выберите клип и нажмите переход или перетащите его на клип. Переход встаёт в начало клипа. Наведите, чтобы посмотреть.</p>
      <div className="ve-atiles two">
        {list.map(({ k, l, scene }) => (
          <Tile key={k} scene={scene} label={l} res={[256, 144]} on={cur === k} drag={drag({ kind: 'transition', key: k })} onPick={() => ed.actions.applyTransition(k, undefined, true)} />
        ))}
      </div>
    </>
  );
}

export default function Library({ ed }) {
  const tab = ed.tab;
  return (
    <aside className="ve-lib allow-drag">
      <nav className="ve-lib-tabs">
        {TABS.map(({ key, label, icon: I }) => (
          <button key={key} className={tab === key ? 'on' : ''} onClick={() => ed.setTab(key)} title={label}><I size={18} /><span>{label}</span></button>
        ))}
      </nav>
      <div className="ve-lib-body">
        {tab === 'media' && <MediaTab ed={ed} />}
        {tab === 'text' && <TextTab ed={ed} />}
        {tab === 'titles' && <TitlesTab ed={ed} />}
        {tab === 'sounds' && <SoundsTab ed={ed} />}
        {tab === 'stickers' && <StickersTab ed={ed} />}
        {tab === 'ai' && <AiPanel ed={ed} />}
        {tab === 'trans' && <TransTab ed={ed} />}
        {tab === 'fx' && (
          <>
            <button className="ve-title-tpl" {...drag({ kind: 'adjust' })} onClick={() => ed.actions.addAdjust()}>
              <SlidersHorizontal size={16} /><span className="grow">Корректирующий слой</span>
            </button>
            <p className="muted small">Корректирующий слой красит и меняет всё, что под ним. Эффекты ниже включаются на выбранном клипе.</p>
            {[...new Set(Object.values(FX).map((f) => f.cat))].map((cat) => (
              <div key={cat}>
                <h4>{cat}</h4>
                <div className="row wrap">
                  {Object.entries(FX).filter(([, f]) => f.cat === cat).map(([k, f]) => {
                    const on = (ed.sel1?.fx || []).some((x) => x.type === k);
                    return <button key={k} className={`chip${on ? ' on' : ''}`} {...drag({ kind: 'fx', key: k })} onClick={() => ed.actions.toggleFx(k)}><Wand2 size={12} /> {f.label}</button>;
                  })}
                </div>
              </div>
            ))}
          </>
        )}
        {tab === 'filters' && (
          <div className="ve-filters">
            {Object.entries(FILTERS).map(([k, f]) => {
              const th = ed.sel1?.mediaId ? ed.assets[ed.sel1.mediaId]?.thumbs?.[0] : null;
              return (
                <button key={k} className={`ve-filter${(ed.sel1?.filter || 'none') === k ? ' on' : ''}`} {...drag({ kind: 'filter', key: k })} onClick={() => ed.actions.applyFilter(k)}>
                  <span className="ve-fsw" style={{ filter: f.css || 'none', backgroundImage: th ? `url(${th})` : undefined }}>{f.tint && <i style={{ background: f.tint[0], opacity: f.tint[1] * 2 }} />}</span>
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        )}
        {tab === 'shapes' && (
          <div className="ve-grid2">
            {SHAPE_PRESETS.map((s) => (
              <button key={s.key} className="ve-tpl" {...drag({ kind: 'shape', key: s.key })} onClick={() => ed.actions.addShape(s.key)}>
                <span className={`ve-shape-sw ${s.o.shape}`} style={{ background: s.o.fill2 ? `linear-gradient(${(s.o.gradAngle || 0) + 90}deg, ${s.o.fill}, ${s.o.fill2})` : s.o.fill, borderColor: s.o.outline || 'transparent' }} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

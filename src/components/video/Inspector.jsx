// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useRef } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Bold, ChevronLeft, ChevronRight, FlipHorizontal2, FlipVertical2, Italic, RotateCcw } from 'lucide-react';
import {
  ASPECTS, CURVES, EASE_NAMES, FPS_LIST, clipEnd, curveMap, overlaps, placeClip, delKf, findClip, fitBox, fmtTime, propValue, setKf, setSpeed, tlOf, trimClip,
} from '../../lib/video/model.js';
import { ADJ, BG_FILLS, BLENDS, FILTERS, FX, LAYOUTS, MASKS, SHAPES, VOICES } from '../../lib/video/presets.js';
import { setProp } from '../../lib/video/ops.js';
import { useFonts } from '../../lib/fonts.js';
import { Color, Field, KfBtn, Num, Range, Select, Toggle, useEngineTime } from './ui.jsx';
import AnimPanel from './AnimPanel.jsx';

const TABS = {
  main: 'Основное', text: 'Текст', shape: 'Фигура', color: 'Цвет', fx: 'Эффекты', anim: 'Анимация', mask: 'Обрезка', sound: 'Звук',
};
const tabsFor = (c) => {
  if (c.type === 'audio') return ['main', 'sound'];
  if (c.type === 'adjust') return ['main', 'color', 'fx'];
  const t = ['main'];
  if (c.type === 'text') t.push('text');
  if (c.type === 'shape') t.push('shape');
  t.push('color', 'fx', 'anim');
  if (c.type === 'video' || c.type === 'image') t.push('mask');
  if (c.type === 'video') t.push('sound');
  return t;
};
const pct = (v) => `${Math.round(v * 100)}%`;

function resizeProject(p, w, h) {
  const kx = w / p.w, ky = h / p.h, k = Math.min(kx, ky);
  for (const tl of p.timelines) for (const tr of tl.tracks) for (const c of tr.clips) {
    c.x *= kx; c.y *= ky;
    if (c.type === 'text') { c.size = Math.round(c.size * k); if (c.boxW) c.boxW *= k; }
    else if (c.type === 'adjust') { c.w = w; c.h = h; }
    else { c.w *= k; c.h *= k; }
    for (const prop of ['x', 'y']) if (c.kf?.[prop]) c.kf[prop] = c.kf[prop].map((q) => ({ ...q, v: q.v * (prop === 'x' ? kx : ky) }));
  }
  p.w = w; p.h = h;
}

function ProjectPanel({ ed }) {
  const { P } = ed;
  const asp = ASPECTS.find((a) => a.w === P.w && a.h === P.h)?.key || 'custom';
  const clips = tlOf(P).tracks.reduce((n, t) => n + t.clips.length, 0);
  return (
    <div className="ve-insp-body">
      <h4>Проект</h4>
      <Field label="Название"><input value={P.name} onChange={(e) => ed.commit((p) => { p.name = e.target.value; }, 'pname')} onKeyDown={(e) => e.stopPropagation()} /></Field>
      <Field label="Формат">
        <select value={asp} onChange={(e) => { const a = ASPECTS.find((x) => x.key === e.target.value); if (a) ed.commit((p) => resizeProject(p, a.w, a.h)); }}>
          {ASPECTS.map((a) => <option key={a.key} value={a.key}>{a.label} · {a.w}×{a.h}</option>)}
          {asp === 'custom' && <option value="custom">Свой · {P.w}×{P.h}</option>}
        </select>
      </Field>
      <Field label="Размер">
        <div className="row"><Num value={P.w} min={16} max={4096} onChange={(v) => ed.commit((p) => resizeProject(p, Math.round(v / 2) * 2, p.h), 'pw')} /> × <Num value={P.h} min={16} max={4096} onChange={(v) => ed.commit((p) => resizeProject(p, p.w, Math.round(v / 2) * 2), 'ph')} /></div>
      </Field>
      <Field label="Кадров в секунду"><select value={P.fps} onChange={(e) => ed.commit((p) => { p.fps = Number(e.target.value); })}>{FPS_LIST.map((f) => <option key={f} value={f}>{f}</option>)}</select></Field>
      <Field label="Фон"><Color value={P.bg} onChange={(v) => ed.commit((p) => { p.bg = v; }, 'pbg')} /></Field>
      <p className="muted small">Клипов: {clips} · файлов в медиа: {P.media.length}</p>
      <h4>Горячие клавиши</h4>
      <div className="ve-keys small">
        <span><kbd>Пробел</kbd> пуск/пауза</span><span><kbd>S</kbd> разрезать</span><span><kbd>Del</kbd> удалить</span>
        <span><kbd>Shift+Del</kbd> удалить со сдвигом</span><span><kbd>Ctrl+Z</kbd>/<kbd>Ctrl+Y</kbd> отмена/возврат</span>
        <span><kbd>Ctrl+C</kbd>/<kbd>Ctrl+V</kbd>/<kbd>Ctrl+D</kbd> копия</span><span><kbd>←</kbd>/<kbd>→</kbd> кадр, с Shift — секунда</span>
        <span><kbd>T</kbd> текст</span><span><kbd>N</kbd> прилипание</span><span><kbd>Ctrl+колесо</kbd> масштаб таймлайна</span><span><kbd>Ctrl+E</kbd> экспорт</span>
      </div>
    </div>
  );
}

export default function Inspector({ ed }) {
  const { engine } = ed;
  const { t } = useEngineTime(engine);
  const textRef = useRef(null);
  const fonts = useFonts();
  useEffect(() => {
    const on = () => { textRef.current?.focus(); textRef.current?.select(); };
    window.addEventListener('ve-edit-text', on);
    return () => window.removeEventListener('ve-edit-text', on);
  }, []);

  if (ed.sel.length > 1) {
    return (
      <aside className="ve-insp">
        <div className="ve-insp-body">
          <h4>Выбрано клипов: {ed.sel.length}</h4>
          <p className="muted small">Перетаскивайте их вместе на таймлайне. Shift или Ctrl + клик добавляет и убирает клипы из выбора.</p>
          <h4>Разделённый экран</h4>
          <div className="ve-layouts">
            {Object.entries(LAYOUTS).map(([k, L]) => (
              <button key={k} onClick={() => ed.actions.layout(k)} title={`Нужно клипов: ${L.n}`}>
                <span className="ve-lay">{L.cells.map(([x, y, w, h], i) => <i key={i} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }} />)}</span>
                {L.label}
              </button>
            ))}
          </div>
          <p className="muted small">Видео и фото должны лежать на разных дорожках в одно время. Порядок ячеек — в порядке выбора клипов.</p>
          <div className="row wrap">
            <button onClick={() => ed.actions.duplicate()}>Дублировать</button>
            <button onClick={() => ed.actions.copy()}>Копировать</button>
            <button className="danger" onClick={() => ed.actions.remove()}>Удалить</button>
          </div>
        </div>
      </aside>
    );
  }
  const c = ed.sel1;
  if (!c) return <aside className="ve-insp"><ProjectPanel ed={ed} /></aside>;

  const tabs = tabsFor(c);
  const tab = tabs.includes(ed.itab) ? ed.itab : 'main';
  const u = Math.max(0, Math.min(c.dur, t - c.start));
  const inside = t >= c.start && t <= clipEnd(c);
  const m = c.mediaId ? ed.media[c.mediaId] : null;
  const upd = (fn, key) => ed.commit((p, l) => { const f = findClip(l, c.id); if (!f) return false; fn(f.c, f); return undefined; }, key ? `${c.id}:${key}` : undefined);
  const set = (prop, key = prop) => (v) => upd((x) => { x[prop] = v; }, key);
  const kv = (prop) => propValue(c, prop, u);
  const setK = (prop) => (v) => upd((x) => setProp(x, prop, v, u), prop);
  const toggleKf = (prop, on) => upd((x) => { if (on) delKf(x, prop, u); else setKf(x, prop, u, propValue(x, prop, u)); });
  const kf = (prop) => <KfBtn clip={c} prop={prop} u={u} onToggle={toggleKf} />;
  const kts = [...new Set(Object.values(c.kf || {}).flat().map((k) => Math.round(k.t * 1000) / 1000))].sort((a, b) => a - b);
  const prevK = kts.filter((x) => x < u - 0.01).pop();
  const nextK = kts.find((x) => x > u + 0.01);
  const curKs = Object.entries(c.kf || {}).flatMap(([prop, list]) => list.filter((k) => Math.abs(k.t - u) <= 0.02).map((k) => ({ prop, k })));
  const visual = c.type !== 'audio';
  const fit = (mode) => upd((x) => {
    const P = ed.P;
    const b = fitBox(m?.w || x.w, m?.h || x.h, P, mode);
    x.w = b.w; x.h = b.h; x.x = P.w / 2; x.y = P.h / 2; x.scale = 1; x.rot = 0;
    delete x.kf?.x; delete x.kf?.y; delete x.kf?.scale; delete x.kf?.rot;
  });

  return (
    <aside className="ve-insp">
      <div className="ve-insp-tabs">
        {tabs.map((k) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => ed.setItab(k)}>{TABS[k]}</button>)}
      </div>
      <div className="ve-insp-body">
        {tab === 'main' && (
          <>
            <Field label="Имя"><input value={c.name || ''} placeholder={m?.name || 'Клип'} onChange={(e) => set('name')(e.target.value)} onKeyDown={(e) => e.stopPropagation()} /></Field>
            <Field label="Начало"><Num value={c.start} step={0.05} min={0} digits={2} suffix=" с" onChange={(v) => ed.commit((p, l) => {
              const f = findClip(l, c.id); if (!f) return false;
              const st = Math.max(0, v);
              if (overlaps(f.tr, st, f.c.dur, f.c.id)) { f.tr.clips = f.tr.clips.filter((x) => x.id !== f.c.id); placeClip(l, f.c, f.tr.id, st); } else f.c.start = st;
              return undefined;
            }, `${c.id}:start`)} /></Field>
            <Field label="Длина"><Num value={c.dur} step={0.05} min={0.1} digits={2} suffix=" с" onChange={(v) => upd((x) => { trimClip(x, 'r', v - x.dur, m); }, 'dur')} /></Field>
            {visual && (
              <>
                <h4 className="row">Положение <span className="grow" />
                  {kts.length > 0 && <>
                    <button className="icon ghost" disabled={prevK == null} title="К предыдущему ключу" onClick={() => engine.seek(c.start + prevK)}><ChevronLeft size={14} /></button>
                    <span className="muted small">ключи: {kts.length}</span>
                    <button className="icon ghost" disabled={nextK == null} title="К следующему ключу" onClick={() => engine.seek(c.start + nextK)}><ChevronRight size={14} /></button>
                  </>}
                </h4>
                {!inside && <p className="muted small">Поставьте курсор на клип, чтобы ставить ключевые кадры.</p>}
                <Field label="X" kf={kf('x')}><Num value={kv('x')} onChange={setK('x')} /></Field>
                <Field label="Y" kf={kf('y')}><Num value={kv('y')} onChange={setK('y')} /></Field>
                <Field label="Масштаб" kf={kf('scale')}><Num value={kv('scale') * 100} min={1} max={2000} suffix="%" onChange={(v) => setK('scale')(v / 100)} /></Field>
                <Field label="Поворот" kf={kf('rot')}><Num value={kv('rot')} suffix="°" onChange={setK('rot')} /></Field>
                <Field label="Прозрачн." kf={kf('opacity')}><Range value={kv('opacity')} min={0} max={1} step={0.01} fmt={pct} onChange={setK('opacity')} /></Field>
                {curKs.length > 0 && (
                  <Field label="Плавность">
                    <select value={curKs[0].k.e || 'inout'} onChange={(e) => upd((x) => { for (const { prop } of curKs) x.kf[prop] = x.kf[prop].map((k) => (Math.abs(k.t - u) <= 0.02 ? { ...k, e: e.target.value } : k)); })}>
                      {Object.entries(EASE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>
                )}
                <div className="row wrap ve-btnrow">
                  <button className={c.flipX ? 'on' : ''} onClick={() => upd((x) => { x.flipX = !x.flipX; })} title="Отразить по горизонтали"><FlipHorizontal2 size={15} /></button>
                  <button className={c.flipY ? 'on' : ''} onClick={() => upd((x) => { x.flipY = !x.flipY; })} title="Отразить по вертикали"><FlipVertical2 size={15} /></button>
                  <button onClick={() => upd((x) => { x.x = ed.P.w / 2; x.y = ed.P.h / 2; delete x.kf?.x; delete x.kf?.y; })}>По центру</button>
                  {(c.type === 'video' || c.type === 'image') && <>
                    <button onClick={() => fit('contain')} title="Целиком в кадре">Вписать</button>
                    <button onClick={() => fit('cover')} title="Заполнить кадр без полос">Заполнить</button>
                  </>}
                  {Object.keys(c.kf || {}).length > 0 && <button onClick={() => upd((x) => { x.kf = {}; })} title="Убрать все ключевые кадры"><RotateCcw size={14} /> Ключи</button>}
                </div>
                {(c.type === 'video' || c.type === 'image') && (
                  <>
                    <h4>Фон вокруг кадра</h4>
                    <div className="row wrap">
                      {Object.entries(BG_FILLS).map(([k, l]) => <button key={k} className={`chip${(c.bgFill?.type || 'none') === k ? ' on' : ''}`} onClick={() => upd((x) => { x.bgFill = k === 'none' ? null : { v: 0.5, color: '#000000', ...(x.bgFill || {}), type: k }; })}>{l}</button>)}
                    </div>
                    {(c.bgFill?.type === 'blur' || c.bgFill?.type === 'dark') && <Field label="Размытие"><Range value={c.bgFill.v ?? 0.5} min={0} max={1} step={0.01} fmt={pct} onChange={(v) => upd((x) => { x.bgFill = { ...x.bgFill, v }; }, 'bgv')} /></Field>}
                    {c.bgFill?.type === 'color' && <Field label="Цвет"><Color value={c.bgFill.color} onChange={(v) => upd((x) => { x.bgFill = { ...x.bgFill, color: v }; }, 'bgc')} /></Field>}
                    {c.bgFill && <p className="muted small">Закрывает чёрные полосы, если кадр не совпадает с форматом проекта, например горизонтальное видео в вертикальном ролике.</p>}
                  </>
                )}
                {c.type !== 'adjust' && <Field label="Наложение"><Select value={c.blend} onChange={set('blend')} options={BLENDS} /></Field>}
              </>
            )}
            {m && <p className="muted small">Файл: {m.name}{m.w ? ` · ${m.w}×${m.h}` : ''}{m.dur ? ` · ${fmtTime(m.dur, ed.P.fps)}` : ''}</p>}
          </>
        )}

        {tab === 'text' && (
          <>
            <textarea ref={textRef} className="ve-text" rows={3} value={c.text} onChange={(e) => set('text')(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
            <Field label="Шрифт">
              <select value={c.font} onChange={(e) => set('font')(e.target.value)} style={{ fontFamily: c.font }}>
                {fonts.all.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
              </select>
            </Field>
            <Field label="Размер"><Num value={c.size} min={6} max={800} onChange={set('size')} /></Field>
            <div className="row wrap ve-btnrow">
              <button className={c.bold ? 'on' : ''} onClick={() => set('bold')(!c.bold)} title="Жирный"><Bold size={15} /></button>
              <button className={c.italic ? 'on' : ''} onClick={() => set('italic')(!c.italic)} title="Курсив"><Italic size={15} /></button>
              <button className={c.align === 'left' ? 'on' : ''} onClick={() => set('align')('left')}><AlignLeft size={15} /></button>
              <button className={(c.align || 'center') === 'center' ? 'on' : ''} onClick={() => set('align')('center')}><AlignCenter size={15} /></button>
              <button className={c.align === 'right' ? 'on' : ''} onClick={() => set('align')('right')}><AlignRight size={15} /></button>
              <button className={c.upper ? 'on' : ''} onClick={() => set('upper')(!c.upper)} title="ЗАГЛАВНЫЕ">АА</button>
            </div>
            <Field label="Цвет"><Color value={c.color} onChange={set('color')} /></Field>
            <Toggle on={!!c.color2} onChange={(v) => set('color2')(v ? '#FFD400' : '')}>Градиент сверху вниз</Toggle>
            {c.color2 && <Field label="Цвет снизу"><Color value={c.color2} onChange={set('color2')} /></Field>}
            <Field label="Межбукв."><Num value={c.ls || 0} min={-20} max={80} onChange={set('ls')} /></Field>
            <Field label="Межстроч."><Num value={c.lh || 1.15} step={0.05} min={0.6} max={3} digits={2} onChange={set('lh')} /></Field>
            <Field label="Ширина"><Num value={c.boxW || 0} min={0} max={8000} onChange={(v) => set('boxW')(v > 10 ? v : 0)} title="0 — без переноса строк" /></Field>
            <h4>Обводка и тень</h4>
            <Field label="Обводка"><Color value={c.stroke || '#000000'} onChange={set('stroke')} /></Field>
            <Field label="Толщина"><Num value={c.strokeW || 0} min={0} max={60} onChange={set('strokeW')} /></Field>
            <Toggle on={c.shadow} onChange={set('shadow')}>Тень</Toggle>
            {(c.shadow || c.glow) && <Field label="Цвет тени"><Color value={c.shadowColor} onChange={set('shadowColor')} /></Field>}
            <Field label="Свечение"><Num value={c.glow || 0} min={0} max={120} onChange={set('glow')} /></Field>
            <h4>Плашка</h4>
            <Toggle on={c.bgOn} onChange={set('bgOn')}>Плашка под текстом</Toggle>
            {c.bgOn && <>
              <Field label="Цвет"><Color value={c.bgColor} onChange={set('bgColor')} /></Field>
              <Field label="Отступ"><Num value={c.bgPad ?? 20} min={0} max={300} onChange={set('bgPad')} /></Field>
              <Field label="Скругление"><Num value={c.bgRadius ?? 12} min={0} max={400} onChange={set('bgRadius')} /></Field>
            </>}
          </>
        )}

        {tab === 'shape' && (
          <>
            <Field label="Форма"><Select value={c.shape} onChange={set('shape')} options={SHAPES} /></Field>
            <Field label="Заливка"><Color value={c.fill} onChange={set('fill')} /></Field>
            <Toggle on={!!c.fill2} onChange={(v) => set('fill2')(v ? '#03316F' : '')}>Градиент</Toggle>
            {c.fill2 && <>
              <Field label="Второй цвет"><Color value={c.fill2} onChange={set('fill2')} /></Field>
              <Field label="Угол"><Num value={c.gradAngle || 0} suffix="°" onChange={set('gradAngle')} /></Field>
            </>}
            <Field label="Контур"><Color value={c.outline || '#ffffff'} onChange={set('outline')} /></Field>
            <Field label="Толщина"><Num value={c.outlineW || 0} min={0} max={100} onChange={set('outlineW')} /></Field>
            <Field label="Ширина"><Num value={c.w} min={1} max={8000} onChange={set('w')} /></Field>
            <Field label="Высота"><Num value={c.h} min={1} max={8000} onChange={set('h')} /></Field>
            {(c.shape === 'round' || c.shape === 'bubble') && <Field label="Скругление"><Num value={c.radius ?? 40} min={0} max={2000} onChange={set('radius')} /></Field>}
            <Toggle on={c.shadow} onChange={set('shadow')}>Тень</Toggle>
          </>
        )}

        {tab === 'color' && (
          <>
            <h4>Фильтр</h4>
            <div className="ve-filters">
              {Object.entries(FILTERS).map(([k, f]) => (
                <button key={k} className={`ve-filter${(c.filter || 'none') === k ? ' on' : ''}`} onClick={() => set('filter')(k)}>
                  <span className="ve-fsw" style={{ filter: f.css || 'none', backgroundImage: ed.assets[c.mediaId]?.thumbs?.[0] ? `url(${ed.assets[c.mediaId].thumbs[0]})` : undefined }}>
                    {f.tint && <i style={{ background: f.tint[0], opacity: f.tint[1] * 2 }} />}
                  </span>
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
            <h4 className="row">Настройка <span className="grow" /><button className="ghost ve-small" onClick={() => upd((x) => { x.adj = {}; })}>Сбросить</button></h4>
            {Object.entries(ADJ).map(([k, a]) => (
              <Field key={k} label={a.label}>
                <Range value={c.adj?.[k] || 0} min={a.min} max={a.max} step={a.step} fmt={(v) => (Math.abs(a.max) <= 1 ? `${Math.round(v * 100)}` : `${v}`)}
                  onChange={(v) => upd((x) => { x.adj = { ...(x.adj || {}), [k]: v }; }, `adj-${k}`)} />
              </Field>
            ))}
          </>
        )}

        {tab === 'fx' && (
          <>
            <p className="muted small">Нажмите эффект, чтобы включить. Можно несколько сразу.</p>
            {[...new Set(Object.values(FX).map((f) => f.cat))].map((cat) => (
              <div key={cat}>
                <h4>{cat}</h4>
                <div className="row wrap">
                  {Object.entries(FX).filter(([, f]) => f.cat === cat).map(([k, f]) => {
                    const on = (c.fx || []).some((x) => x.type === k);
                    return <button key={k} className={`chip${on ? ' on' : ''}`} onClick={() => ed.actions.toggleFx(k, c.id)}>{f.label}</button>;
                  })}
                </div>
              </div>
            ))}
            {(c.fx || []).length > 0 && <h4>Сила эффектов</h4>}
            {(c.fx || []).map((f, i) => (
              <Field key={f.type} label={FX[f.type]?.label || f.type}>
                <Range value={f.v ?? 1} min={0} max={2} step={0.05} fmt={pct} onChange={(v) => upd((x) => { x.fx = x.fx.map((y, j) => (j === i ? { ...y, v } : y)); }, `fx-${f.type}`)} />
              </Field>
            ))}
          </>
        )}

        {tab === 'anim' && <AnimPanel ed={ed} c={c} upd={upd} />}

        {tab === 'mask' && (
          <>
            <h4 className="row">Обрезка краёв <span className="grow" /><button className="ghost ve-small" onClick={() => upd((x) => { x.crop = null; })}>Сбросить</button></h4>
            {[['l', 'Слева'], ['r', 'Справа'], ['t', 'Сверху'], ['b', 'Снизу']].map(([k, l]) => (
              <Field key={k} label={l}><Range value={c.crop?.[k] || 0} min={0} max={0.45} step={0.005} fmt={pct} onChange={(v) => upd((x) => { x.crop = { ...(x.crop || {}), [k]: v }; }, `crop-${k}`)} /></Field>
            ))}
            <h4>Маска</h4>
            <div className="row wrap">
              {Object.entries(MASKS).map(([k, l]) => <button key={k} className={`chip${(c.mask || 'none') === k ? ' on' : ''}`} onClick={() => set('mask')(k)}>{l}</button>)}
            </div>
            <h4>Хромакей (зелёный фон)</h4>
            <Toggle on={c.chroma?.on} onChange={(v) => upd((x) => { x.chroma = { color: '#00ff00', tol: 0.3, soft: 0.1, spill: true, ...(x.chroma || {}), on: v }; })}>Убрать фон по цвету</Toggle>
            {c.chroma?.on && <>
              <Field label="Цвет фона"><Color value={c.chroma.color} onChange={(v) => upd((x) => { x.chroma = { ...x.chroma, color: v }; }, 'ckc')} /></Field>
              <Field label="Сила"><Range value={c.chroma.tol} min={0.02} max={0.8} step={0.01} fmt={pct} onChange={(v) => upd((x) => { x.chroma = { ...x.chroma, tol: v }; }, 'ckt')} /></Field>
              <Field label="Мягкость"><Range value={c.chroma.soft} min={0} max={0.5} step={0.01} fmt={pct} onChange={(v) => upd((x) => { x.chroma = { ...x.chroma, soft: v }; }, 'cks')} /></Field>
              <Toggle on={c.chroma.spill !== false} onChange={(v) => upd((x) => { x.chroma = { ...x.chroma, spill: v }; })}>Убирать зелёный отсвет</Toggle>
              <p className="muted small">Хромакей нагружает компьютер. Если предпросмотр тормозит, выберите качество 1/2.</p>
            </>}
          </>
        )}

        {tab === 'sound' && (
          <>
            {m?.hasAudio === false && c.type === 'video' && <p className="muted small">В этом видео нет звуковой дорожки.</p>}
            <Field label="Громкость" kf={kf('volume')}><Range value={kv('volume')} min={0} max={2} step={0.01} fmt={pct} onChange={setK('volume')} /></Field>
            <Toggle on={c.mute} onChange={set('mute')}>Без звука</Toggle>
            <Field label="Нарастание"><Num value={c.fadeIn || 0} step={0.05} min={0} max={Math.min(10, c.dur)} digits={2} suffix=" с" onChange={set('fadeIn')} /></Field>
            <Field label="Затухание"><Num value={c.fadeOut || 0} step={0.05} min={0} max={Math.min(10, c.dur)} digits={2} suffix=" с" onChange={set('fadeOut')} /></Field>
            <Field label="Голос"><Select value={c.voice || 'none'} onChange={set('voice')} options={VOICES} /></Field>
            <button className="ve-aplay" onClick={() => ed.actions.normalize(c.id)}>Выровнять громкость</button>
            <h4>Скорость</h4>
            <div className="row wrap">
              {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 4].map((s) => (
                <button key={s} className={`chip${Math.abs((c.speed || 1) - s) < 0.001 ? ' on' : ''}`} onClick={() => upd((x) => setSpeed(x, s, m))}>{s}×</button>
              ))}
            </div>
            <Field label="Точно"><Num value={c.speed || 1} step={0.01} min={0.1} max={8} digits={2} suffix="×" onChange={(v) => upd((x) => setSpeed(x, v, m), 'speed')} /></Field>
            <h4>Кривая скорости</h4>
            <div className="ve-curves">
              {[['none', 'Нет'], ...Object.entries(CURVES).map(([k, v]) => [k, v.label])].map(([k, l]) => (
                <button key={k} className={(c.curve || 'none') === k ? 'on' : ''} onClick={() => { upd((x) => { x.curve = k === 'none' ? null : k; }); if (k !== 'none') engine?.playRange(c.start, c.start + c.dur, c.start); }}>
                  <svg viewBox="0 0 40 20" preserveAspectRatio="none">{k === 'none'
                    ? <line x1="0" y1="10" x2="40" y2="10" stroke="currentColor" strokeWidth="1.5" />
                    : <polyline fill="none" stroke="currentColor" strokeWidth="1.5" points={Array.from({ length: 21 }, (_, i) => { const a = curveMap(k, i / 20), b = curveMap(k, (i + 1) / 20); const v = Math.min(3.2, (b - a) * 20); return `${i * 2},${18 - v * 5}`; }).join(' ')} />}
                  </svg>
                  {l}
                </button>
              ))}
            </div>
            {c.curve && <p className="muted small">Клип то замедляется, то ускоряется, длина не меняется. Звук ускоряется вместе с видео.</p>}
            <Toggle on={c.reverse} onChange={set('reverse')}>Задом наперёд</Toggle>
            <Toggle on={c.keepPitch !== false} onChange={set('keepPitch')}>Сохранять высоту голоса</Toggle>
            {c.reverse && <p className="muted small">Звук задом наперёд слышен в готовом файле, в предпросмотре он выключен.</p>}
          </>
        )}
      </div>
    </aside>
  );
}

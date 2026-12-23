// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useState } from 'react';
import { Bug, ChevronLeft, Clapperboard, Copy, Film, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ASPECTS, FPS_LIST, fmtShort, newProject } from '../../lib/video/model.js';
import { deleteProject, duplicateProject, listProjects, loadProject, saveProject, storageInfo } from '../../lib/video/media.js';
import Workspace from './Workspace.jsx';
import BetaNote from './BetaNote.jsx';
import './video.css';

const BETA_KEY = 've-beta-ok-1';

function NewProject({ onCreate, onClose }) {
  const [name, setName] = useState('Новый ролик');
  const [asp, setAsp] = useState('16x9');
  const [fps, setFps] = useState(30);
  return (
    <div className="modal-back" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal ve-new">
        <div className="row"><h3 className="grow">Новый проект</h3><button className="icon ghost" onClick={onClose}><X size={18} /></button></div>
        <label>Название</label>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        <label>Формат</label>
        <div className="ve-aspects">
          {ASPECTS.map((a) => (
            <button key={a.key} className={asp === a.key ? 'on' : ''} onClick={() => setAsp(a.key)}>
              <span className="ve-asp" style={{ aspectRatio: `${a.w} / ${a.h}` }} />
              <b>{a.label}</b><span className="muted small">{a.w}×{a.h}</span>
            </button>
          ))}
        </div>
        <label>Кадров в секунду</label>
        <div className="seg">{FPS_LIST.map((f) => <button key={f} className={fps === f ? 'on' : ''} onClick={() => setFps(f)}>{f}</button>)}</div>
        <div className="row" style={{ marginTop: 16 }}>
          <div className="grow" />
          <button onClick={onClose}>Отмена</button>
          <button className="primary" onClick={() => { const a = ASPECTS.find((x) => x.key === asp); onCreate(newProject({ name: name.trim() || 'Новый ролик', w: a.w, h: a.h, fps })); }}>Создать</button>
        </div>
      </div>
    </div>
  );
}

export default function VideoEditor({ go, session }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(false);
  const [beta, setBeta] = useState(() => !localStorage.getItem(BETA_KEY));
  const [store, setStore] = useState(null);
  const [err, setErr] = useState('');

  const refresh = () => {
    listProjects().then(setList).catch((e) => { setErr(e.message); setList([]); });
    storageInfo().then(setStore);
  };
  useEffect(refresh, []);
  useEffect(() => {
    document.documentElement.classList.add('ve-on');
    return () => document.documentElement.classList.remove('ve-on');
  }, []);

  const openProject = async (id) => {
    try { const p = await loadProject(id); if (p) setOpen(p); } catch (e) { setErr(e.message); }
  };
  const create = async (p) => { setCreating(false); await saveProject(p); setOpen(p); };
  const closeBeta = () => { localStorage.setItem(BETA_KEY, '1'); setBeta(false); };

  if (open) return <Workspace project={open} session={session} onBack={() => { setOpen(null); refresh(); }} />;

  return (
    <div className="ve-home">
      <header className="ve-top">
        <button className="ghost ve-back" onClick={() => go({ name: 'home' })}><ChevronLeft size={18} /> На главную</button>
        <Clapperboard size={20} />
        <b>Видеоредактор CND</b>
        <button className="ve-beta" onClick={() => setBeta(true)}><Bug size={14} /> БЕТА · ошибки пишите Kirill_Burnside</button>
        <div className="grow" />
        {store && <span className="muted small">Занято в браузере: {(store.used / 1048576).toFixed(0)} МБ из {(store.quota / 1073741824).toFixed(1)} ГБ</span>}
      </header>
      <main className="ve-projects">
        <div className="row">
          <h2 className="grow">Мои видеопроекты</h2>
          <button className="primary" onClick={() => setCreating(true)}><Plus size={16} /> Новый проект</button>
        </div>
        {err && <p className="error">{err}</p>}
        <div className="ve-pgrid">
          <button className="ve-pcard ve-pnew" onClick={() => setCreating(true)}><Plus size={30} /><b>Новый проект</b><span className="muted small">16:9, 9:16, 1:1 или 4:5</span></button>
          {(list || []).map((p) => (
            <div key={p.id} className="ve-pcard" onClick={() => openProject(p.id)}>
              <div className="ve-pposter" style={{ aspectRatio: '16 / 9' }}>
                {p.poster ? <img src={p.poster} alt="" draggable={false} /> : <Film size={30} />}
                <span className="ve-mdur">{fmtShort(p.dur || 0)}</span>
              </div>
              <div className="ve-pinfo">
                <b>{p.name}</b>
                <span className="muted small">{p.w}×{p.h} · {p.fps} к/с · {new Date(p.updated).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="ve-pbtns" onClick={(e) => e.stopPropagation()}>
                <button className="icon ghost" title="Переименовать" onClick={async () => {
                  const n = window.prompt('Новое название', p.name);
                  if (n?.trim()) { const full = await loadProject(p.id); await saveProject({ ...full, name: n.trim() }); refresh(); }
                }}><Pencil size={15} /></button>
                <button className="icon ghost" title="Копия" onClick={async () => { await duplicateProject(p.id); refresh(); }}><Copy size={15} /></button>
                <button className="icon ghost" title="Удалить" onClick={async () => { if (window.confirm(`Удалить проект «${p.name}»? Файлы, которые есть только в нём, тоже удалятся.`)) { await deleteProject(p.id); refresh(); } }}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
        {list && !list.length && <p className="muted">Пока нет проектов. Создайте первый — и перетащите в него записи с сервера, фото и музыку.</p>}
      </main>
      {creating && <NewProject onCreate={create} onClose={() => setCreating(false)} />}
      {beta && <BetaNote onClose={closeBeta} />}
    </div>
  );
}

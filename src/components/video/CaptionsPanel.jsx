// Если крадёте, то крадите ради реально хороших людей
import { useState } from 'react';
import { Captions } from 'lucide-react';
import { CAP_STYLES } from '../../lib/video/captions.js';

export default function CaptionsPanel({ ed }) {
  const [method, setMethod] = useState('text');
  const [text, setText] = useState(() => localStorage.getItem('ve-cap-text') || '');
  const [style, setStyle] = useState('plain');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const c = ed.sel1;
  const scope = c && (c.type === 'video' || c.type === 'audio') ? `выбранного клипа «${c.name || ed.media[c.mediaId]?.name || 'клип'}»` : 'всего ролика';
  const run = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await ed.actions.makeCaptions({ method, text, style });
      if (r) setMsg(`Готово, субтитров: ${r.n}. Они на новой дорожке «Субтитры».`);
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  return (
    <details className="ve-capbox">
      <summary><Captions size={15} /> Автосубтитры</summary>
      <div className="seg ve-seg">
        <button className={method === 'text' ? 'on' : ''} onClick={() => setMethod('text')}>Из моего текста</button>
        <button className={method === 'gemini' ? 'on' : ''} onClick={() => setMethod('gemini')}>Распознать речь</button>
      </div>
      {method === 'text'
        ? <>
          <textarea className="ve-text" rows={4} placeholder="Вставьте текст, который звучит в ролике. Редактор найдёт паузы в речи и расставит фразы по времени." value={text}
            onChange={(e) => { setText(e.target.value); localStorage.setItem('ve-cap-text', e.target.value); }} onKeyDown={(e) => e.stopPropagation()} />
          <p className="muted small">Бесплатно и без интернета. Время фраз примерное, его легко подвинуть на таймлайне.</p>
        </>
        : <p className="muted small">Gemini слушает звук и пишет субтитры с точным временем. Нужен ключ Gemini во вкладке «ИИ · бета» → «Ключи». Звук уходит только в Google.</p>}
      <div className="ve-field"><span className="ve-flabel">Стиль</span>
        <div className="ve-fctl"><select value={style} onChange={(e) => setStyle(e.target.value)}>{Object.entries(CAP_STYLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      </div>
      <p className="muted small">Субтитры для {scope}.</p>
      <button className="primary ve-aplay" disabled={busy || (method === 'text' && !text.trim())} onClick={run}>{busy ? 'Создаю…' : 'Создать субтитры'}</button>
      {msg && <p className="small">{msg}</p>}
    </details>
  );
}

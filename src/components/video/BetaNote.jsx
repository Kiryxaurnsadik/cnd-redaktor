// Если крадёте, то крадите ради реально хороших людей
import { useState } from 'react';
import { Bug, Copy, TriangleAlert, X } from 'lucide-react';

export default function BetaNote({ onClose, report }) {
  const [copied, setCopied] = useState(false);
  const text = () => {
    const p = report?.project;
    const tl = p?.timelines?.[p.tl || 0];
    return [
      'Ошибка в видеоредакторе CND (бета)',
      `Браузер: ${navigator.userAgent}`,
      p ? `Проект: ${p.w}×${p.h}, ${p.fps} к/с, дорожек ${tl?.tracks?.length || 0}, клипов ${tl?.tracks?.reduce((n, t) => n + t.clips.length, 0) || 0}, файлов ${p.media.length}` : '',
      `Видеокодек в браузере: ${typeof VideoEncoder !== 'undefined' ? 'есть' : 'нет'}`,
      report?.lastError ? `Последняя ошибка: ${report.lastError}` : 'Последняя ошибка: —',
      'Что делал(а): ',
    ].filter(Boolean).join('\n');
  };
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setCopied(true); } catch {} };
  return (
    <div className="modal-back" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal ve-beta-modal">
        <div className="row"><h3 className="grow"><TriangleAlert size={20} /> Видеоредактор — бета-версия</h3><button className="icon ghost" onClick={onClose}><X size={18} /></button></div>
        <p>Это первая версия видеоредактора. В ней <b>могут быть ошибки</b>: что-то может зависнуть, медленно собираться или выглядеть не так, как задумано.</p>
        <ul className="ve-beta-list">
          <li>Проекты и загруженные файлы хранятся <b>только в этом браузере</b> на этом компьютере. Очистка данных сайта удалит их.</li>
          <li>Лучше всего работает в Chrome, Edge, Яндекс Браузере и в программе «CND Редактор».</li>
          <li>Готовое видео всегда сохраняйте к себе через «Экспорт».</li>
        </ul>
        <div className="ve-beta-contact">
          <Bug size={18} />
          <div className="grow">Нашли ошибку или есть идея? Напишите <b>Kirill_Burnside</b>: что делали, что случилось, и приложите скриншот.</div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <button onClick={copy}><Copy size={15} /> {copied ? 'Скопировано' : 'Скопировать данные для отчёта'}</button>
          <div className="grow" />
          <button className="primary" onClick={onClose}>Понятно</button>
        </div>
      </div>
    </div>
  );
}

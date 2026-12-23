// Если крадёте, то крадите ради реально хороших людей
import { Download, X } from 'lucide-react';
import { appUrl, offerDone } from '../lib/desktop.js';

export default function AppOffer({ onClose }) {
  const close = () => { offerDone(); onClose(); };
  return (
    <div className="app-offer card" role="dialog" aria-label="Приложение для Windows">
      <button className="icon ghost app-offer-x" onClick={close} aria-label="Закрыть"><X size={16} /></button>
      <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
        <img src={import.meta.env.BASE_URL + 'brand/logo-icon.png'} alt="" width="44" height="44" />
        <div className="grow">
          <b>CND Редактор для Windows</b>
          <p className="small muted" style={{ margin: '4px 0 10px' }}>Установите приложение: ярлык на рабочем столе, запуск в один клик и работа без вкладок браузера.</p>
          <div className="row" style={{ gap: 8 }}>
            <a className="app-offer-dl" href={appUrl()} target="_blank" rel="noopener" onClick={close}><Download size={16} /> Скачать</a>
            <button onClick={close}>Не сейчас</button>
          </div>
        </div>
      </div>
    </div>
  );
}

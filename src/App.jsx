// Если крадёте, то крадите ради реально хороших людей
import { Suspense, lazy, useEffect, useState } from 'react';
import { api } from './api/index.js';
import Login from './components/Login.jsx';
import Home from './components/Home.jsx';
import Admin from './components/Admin.jsx';
import Editor from './components/Editor.jsx';
import ArchivePage from './components/Archive.jsx';
import { HelpModal } from './components/Help.jsx';
import AppOffer from './components/AppOffer.jsx';
import { offerDone, offerFits } from './lib/desktop.js';
import { getPrefs } from './lib/prefs.js';
import { loadCustomFonts } from './lib/fonts.js';
import { useUiTheme } from './lib/uitheme.js';
import { formatLeft } from './lib/util.js';

const VideoEditor = lazy(() => import('./components/video/VideoEditor.jsx'));

export default function App() {
  const [session, setSession] = useState(undefined);
  const [screen, setScreen] = useState({ name: 'home' });
  const [helpOpen, setHelpOpen] = useState(false);
  const [offline, setOffline] = useState('');
  const [offer, setOffer] = useState(false);
  useUiTheme();

  const tryRestore = () => {
    setOffline('');
    api.restore().then(setSession).catch((e) => { setOffline(e.message || 'Нет связи с сервером'); setSession(null); });
  };
  useEffect(tryRestore, []);

  useEffect(() => {
    if (!session?.expiresAt) return;
    const t = setInterval(() => {
      if (session.expiresAt < Date.now()) { api.logout(); setSession(null); }
    }, 30000);
    return () => clearInterval(t);
  }, [session]);

  useEffect(() => { if (session && !session.pending) loadCustomFonts(); }, [session?.id, session?.pending]);

  useEffect(() => {
    if (!session || session.pending || !offerFits()) return;
    const t = setTimeout(() => { setOffer(true); offerDone(); }, 1500);
    return () => clearTimeout(t);
  }, [session?.id, session?.pending]);

  if (session === undefined) return <div className="login-wrap" />;
  const onLogin = (s) => { setSession(s); if (!s.pending && getPrefs().autoHelp) setHelpOpen(true); };

  if (!session && offline) {
    return (
      <div className="login-wrap">
        <div className="card login">
          <h2>Нет связи</h2>
          <p className="muted">{offline}</p>
          <div className="row">
            <button className="primary" onClick={() => { setSession(undefined); tryRestore(); }}>Повторить</button>
            <button onClick={() => setOffline('')}>Войти заново</button>
          </div>
        </div>
      </div>
    );
  }
  if (!session) return <Login onLogin={onLogin} />;

  const logout = async () => { await api.logout(); setSession(null); setScreen({ name: 'home' }); };

  if (session.pending) {
    return (
      <div className="login-wrap">
        <div className="card login">
          <h2>Вход ждёт проверки</h2>
          <p className="muted">Администратор проверит ваше удостоверение. Обновите страницу после одобрения.</p>
          <div className="row">
            <button className="primary" onClick={() => api.restore().then(setSession)}>Проверить снова</button>
            <button onClick={logout}>Выйти</button>
          </div>
        </div>
      </div>
    );
  }

  const left = session.expiresAt ? formatLeft(session.expiresAt - Date.now()) : 'без срока';
  const common = { session, logout, left, go: setScreen };

  const page = screen.name === 'editor' ? <Editor {...common} open={screen} />
    : screen.name === 'admin' ? <Admin {...common} />
      : screen.name === 'archive' ? <ArchivePage {...common} />
        : screen.name === 'video' ? <Suspense fallback={<div className="login-wrap"><div className="card login">Загружаю видеоредактор…</div></div>}><VideoEditor {...common} /></Suspense>
          : <Home {...common} />;
  return (
    <>
      {page}
      {helpOpen && <HelpModal role={session.role} onClose={() => setHelpOpen(false)} />}
      {offer && <AppOffer onClose={() => setOffer(false)} />}
    </>
  );
}

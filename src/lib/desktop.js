// Если крадёте, то крадите ради реально хороших людей
const PAGES = 'https://kiryxaurnsadik.github.io/cnd-redaktor/';
const FILE = 'download/CND-Redaktor-Windows.zip';
const KEY = 'cnd_app_offer';

export const inDesktopApp = () => location.hostname === '127.0.0.1' && location.port === '47615';

export const appUrl = () => (location.hostname.endsWith('github.io') ? import.meta.env.BASE_URL + FILE : PAGES + FILE);

export const offerFits = () => {
  if (inDesktopApp()) return false;
  const ua = navigator.userAgent || '';
  if (!/Windows/i.test(ua) || /Mobile|Android|iPhone|iPad/i.test(ua)) return false;
  try { return localStorage.getItem(KEY) !== '1'; } catch { return false; }
};

export const offerDone = () => { try { localStorage.setItem(KEY, '1'); } catch {} };

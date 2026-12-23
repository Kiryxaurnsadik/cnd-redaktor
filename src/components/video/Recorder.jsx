// Если крадёте, то крадите ради реально хороших людей
import { useEffect, useRef, useState } from 'react';
import { Mic, ScreenShare, Square, X } from 'lucide-react';
import { fmtShort } from '../../lib/video/model.js';

const pick = (list) => list.find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || '';

export default function Recorder({ ed, mode, onClose }) {
  const [state, setState] = useState('idle');
  const [err, setErr] = useState('');
  const [secs, setSecs] = useState(0);
  const [follow, setFollow] = useState(true);
  const [withMic, setWithMic] = useState(false);
  const r = useRef({});
  const mic = mode === 'mic';

  useEffect(() => () => {
    clearInterval(r.current.timer);
    r.current.streams?.forEach((s) => s.getTracks().forEach((t) => t.stop()));
  }, []);

  const start = async () => {
    setErr('');
    if (!navigator.mediaDevices || !window.MediaRecorder) { setErr('Браузер не умеет записывать. Откройте редактор в Chrome или Edge.'); return; }
    try {
      const streams = [];
      let stream;
      if (mic) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        streams.push(stream);
      } else {
        const disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
        streams.push(disp);
        const tracks = [...disp.getVideoTracks()];
        const auds = [...disp.getAudioTracks()];
        if (withMic) {
          const m = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
          if (m) { streams.push(m); auds.push(...m.getAudioTracks()); }
        }
        if (auds.length > 1) {
          const ac = new AudioContext();
          const dest = ac.createMediaStreamDestination();
          auds.forEach((t) => ac.createMediaStreamSource(new MediaStream([t])).connect(dest));
          r.current.ac = ac;
          tracks.push(...dest.stream.getAudioTracks());
        } else tracks.push(...auds);
        stream = new MediaStream(tracks);
        disp.getVideoTracks()[0]?.addEventListener('ended', () => stop());
      }
      r.current.streams = streams;
      const type = mic ? pick(['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'])
        : pick(['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']);
      const mr = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 8e6, audioBitsPerSecond: 160000 } : undefined);
      const chunks = [];
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const at = ed.engine?.time || 0;
      mr.onstop = async () => {
        clearInterval(r.current.timer);
        streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
        try { r.current.ac?.close(); } catch {}
        if (mic && follow) ed.engine?.pause();
        const mt = (mr.mimeType || type || (mic ? 'audio/webm' : 'video/webm')).split(';')[0];
        const ext = mt.includes('mp4') ? (mic ? 'm4a' : 'mp4') : mt.includes('ogg') ? 'ogg' : 'webm';
        const name = mic ? `Озвучка ${new Date().toLocaleTimeString('ru-RU')}` : `Запись экрана ${new Date().toLocaleTimeString('ru-RU')}`;
        const file = new File(chunks, `${name}.${ext}`, { type: mt });
        setState('done');
        onClose();
        await ed.actions.importFiles([file], mic ? { t: at } : { t: ed.engine?.time || 0 });
      };
      r.current.mr = mr;
      mr.start(500);
      if (mic && follow) { ed.engine?.seek(at); ed.engine?.play(); }
      setState('rec');
      const t0 = Date.now();
      r.current.timer = setInterval(() => setSecs((Date.now() - t0) / 1000), 250);
    } catch (e) {
      setErr(e?.name === 'NotAllowedError' ? 'Доступ не разрешён. Разрешите микрофон или запись экрана в браузере.' : (e?.message || 'Не удалось начать запись'));
    }
  };
  const stop = () => { const mr = r.current.mr; if (mr && mr.state !== 'inactive') mr.stop(); };

  return (
    <div className="modal-back" onPointerDown={(e) => { if (e.target === e.currentTarget && state !== 'rec') onClose(); }}>
      <div className="modal ve-rec">
        <div className="row"><h3 className="grow">{mic ? 'Озвучка с микрофона' : 'Запись экрана'}</h3>
          {state !== 'rec' && <button className="icon ghost" onClick={onClose}><X size={18} /></button>}
        </div>
        {mic ? (
          <p className="muted small">Запись встанет на таймлайн с места курсора. Можно говорить под своё видео: оно будет играть во время записи (наушники, чтобы звук не попал в микрофон).</p>
        ) : (
          <p className="muted small">Выберите окно игры или весь экран. Когда закончите, нажмите «Остановить» — запись появится в медиа и на таймлайне.</p>
        )}
        {mic ? <label className="row"><input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} /> Проигрывать проект во время записи</label>
          : <label className="row"><input type="checkbox" checked={withMic} onChange={(e) => setWithMic(e.target.checked)} /> Добавить звук микрофона</label>}
        {err && <div className="error">{err}</div>}
        <div className="row" style={{ marginTop: 14 }}>
          {state === 'rec' ? (
            <>
              <span className="ve-recdot" /> <b>{fmtShort(secs)}</b>
              <div className="grow" />
              <button className="primary" onClick={stop}><Square size={15} /> Остановить</button>
            </>
          ) : (
            <>
              <div className="grow" />
              <button className="primary" onClick={start}>{mic ? <Mic size={16} /> : <ScreenShare size={16} />} Начать запись</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

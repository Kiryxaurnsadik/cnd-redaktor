// Если крадёте, то крадите ради реально хороших людей
import { clipEnd, clipVolume, rateAt, srcTime, tlDuration } from './model.js';
import { activeClip, clearTextCache, drawFrame, fontOf, makeBuffers, makeNoise } from './render.js';
import { voiceChain } from './audio.js';
import { cachedUrl, mediaUrl } from './media.js';

export const QUALITY = { auto: 'Авто', full: 'Полное', half: '1/2', quarter: '1/4' };
const TAIL = 2.2;

export function createEngine(canvas, getState) {
  const g2d = canvas.getContext('2d');
  const players = new Map();
  const images = new Map();
  const fontWait = new Set();
  const subs = new Set();
  const env = { k: 1, buf: makeBuffers(), noise: null, frame: null, image: null };
  let noise = null;
  let t = 0, playing = false, raf = 0, wall0 = 0, t0 = 0, dirty = true, dead = false, force = false;
  let loop = false, quality = 'auto', viewW = 640, range = null;
  let actx = null, master = null, meters = null;

  const emit = () => subs.forEach((f) => f(t, playing));
  const invalidate = () => { dirty = true; if (!raf && !dead) raf = requestAnimationFrame(tick); };

  function image(id) {
    const hit = images.get(id);
    if (hit) return hit.ok ? hit.img : null;
    const rec = { img: new Image(), ok: false };
    images.set(id, rec);
    mediaUrl(id).then((u) => {
      if (!u) return;
      rec.img.onload = () => { rec.ok = true; invalidate(); };
      rec.img.src = u;
    });
    return null;
  }

  function connect(p) {
    if (!actx || p.node) return;
    try { p.node = actx.createMediaElementSource(p.el); } catch { return; }
    p.gain = actx.createGain(); p.gain.gain.value = 0;
    p.node.connect(p.gain);
    p.voice = null;
    p.el.muted = false;
  }

  function setVoice(p, v) {
    v = v || 'none';
    if (!p.gain || p.voice === v) return;
    try { p.gain.disconnect(); } catch {}
    p.chain?.stop(); try { p.chain?.output.disconnect(); } catch {}
    p.chain = voiceChain(actx, v);
    p.gain.connect(p.chain.input); p.chain.output.connect(master);
    p.voice = v;
  }

  function kill(id) {
    const p = players.get(id);
    if (!p) return;
    try { p.el.pause(); } catch {}
    try { p.node?.disconnect(); p.gain?.disconnect(); p.chain?.stop(); p.chain?.output.disconnect(); } catch {}
    p.el.removeAttribute('src'); try { p.el.load(); } catch {}
    players.delete(id);
  }

  function player(c) {
    let p = players.get(c.id);
    if (p && p.mediaId !== c.mediaId) { kill(c.id); p = null; }
    if (p) { p.used = performance.now(); return p; }
    const url = cachedUrl(c.mediaId);
    if (!url) { mediaUrl(c.mediaId).then(invalidate); return null; }
    const el = document.createElement(c.type === 'audio' ? 'audio' : 'video');
    el.preload = 'auto'; el.playsInline = true; el.muted = !actx; el.src = url;
    el.addEventListener('seeked', invalidate);
    el.addEventListener('loadeddata', invalidate);
    p = { el, id: c.id, mediaId: c.mediaId, used: performance.now(), node: null, gain: null, chain: null, voice: null };
    players.set(c.id, p);
    connect(p);
    return p;
  }

  function sync() {
    const { P, tl, media } = getState();
    const fps = P.fps || 30;
    const seen = new Set();
    for (const tr of tl.tracks) {
      for (const c of tr.clips) {
        if (c.type !== 'video' && c.type !== 'audio') continue;
        const lead = playing ? 1.2 : 0.05;
        if (t < c.start - lead || t > clipEnd(c) + TAIL) continue;
        const p = player(c);
        if (!p) continue;
        seen.add(c.id);
        const m = media[c.mediaId];
        const u = t - c.start;
        const max = m?.dur ? m.dur - 0.03 : Infinity;
        const st = Math.min(max, Math.max(0, srcTime(c, u)));
        const el = p.el;
        const sp = Math.max(0.0625, Math.min(16, rateAt(c, Math.max(0, Math.min(c.dur, u)))));
        if (playing && u >= 0 && !c.reverse && u < c.dur + TAIL) {
          if (Math.abs(el.playbackRate - sp) > 0.01) el.playbackRate = sp;
          if ('preservesPitch' in el) el.preservesPitch = c.keepPitch !== false;
          if (el.paused) {
            if (Math.abs(el.currentTime - st) > 0.04) el.currentTime = st;
            if (st < max) el.play().catch(() => {});
          } else if (Math.abs(el.currentTime - st) > (force ? 0.06 : c.curve ? 0.2 : 0.35)) el.currentTime = st;
        } else {
          if (!el.paused) el.pause();
          if (!el.seeking && Math.abs(el.currentTime - st) > 0.5 / fps) el.currentTime = st;
        }
        if (p.gain) {
          setVoice(p, c.voice);
          const audible = playing && u >= 0 && u < c.dur && !c.reverse && !tr.muted && !(m && m.hasAudio === false);
          p.gain.gain.setTargetAtTime(audible ? clipVolume(c, u) : 0, actx.currentTime, 0.012);
        }
      }
    }
    const now = performance.now();
    for (const [id, p] of players) {
      if (seen.has(id)) continue;
      if (!p.el.paused) p.el.pause();
      if (p.gain) p.gain.gain.value = 0;
      if (now - p.used > 15000) kill(id);
    }
    force = false;
  }

  function fonts(tl) {
    for (const tr of tl.tracks) {
      if (tr.kind !== 'v') continue;
      const c = activeClip(tr, t);
      if (c?.type !== 'text') continue;
      const f = fontOf(c, 40);
      if (fontWait.has(f) || !document.fonts?.check) continue;
      if (document.fonts.check(f, 'АаЯяAa')) continue;
      fontWait.add(f);
      document.fonts.load(f, 'АаЯяAa').catch(() => {}).then(() => { clearTextCache(); invalidate(); });
    }
  }

  function size() {
    const { P } = getState();
    let k = 1;
    if (quality === 'auto') k = Math.min(1, (viewW * (window.devicePixelRatio || 1)) / P.w);
    else if (quality === 'half') k = 0.5;
    else if (quality === 'quarter') k = 0.25;
    const w = Math.max(2, Math.round(P.w * k)), h = Math.max(2, Math.round(P.h * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    env.k = w / P.w;
  }

  env.frame = (c) => { const p = players.get(c.id); return p && p.el.readyState >= 2 ? p.el : null; };
  env.image = image;
  env.noise = () => (noise ||= makeNoise());

  function render() {
    dirty = false;
    const { P, tl } = getState();
    size();
    sync();
    fonts(tl);
    drawFrame(g2d, P, tl, t, env);
  }

  function tick() {
    raf = 0;
    if (dead) return;
    if (playing) {
      const { P, tl } = getState();
      const end = tlDuration(tl);
      t = t0 + (performance.now() - wall0) / 1000;
      if (range && t >= range.end) { t = Math.min(range.park, lastFrame(P, end)); stop(); return; }
      if (t >= end) {
        if (loop && end > 0.1) { t = 0; t0 = 0; wall0 = performance.now(); force = true; } else { t = lastFrame(P, end); stop(); }
      }
      render(); emit();
      if (playing) raf = requestAnimationFrame(tick);
      return;
    }
    if (dirty) render();
  }

  function ensureAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
      master = actx.createGain();
      master.connect(actx.destination);
      const split = actx.createChannelSplitter(2);
      const a = actx.createAnalyser(), b = actx.createAnalyser();
      a.fftSize = 512; b.fftSize = 512;
      master.connect(split); split.connect(a, 0); split.connect(b, 1);
      meters = { a, b, buf: new Float32Array(512) };
      for (const p of players.values()) connect(p);
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
  }

  function stop() {
    playing = false; range = null;
    for (const p of players.values()) { if (!p.el.paused) p.el.pause(); if (p.gain) p.gain.gain.value = 0; }
    invalidate(); emit();
  }

  function lastFrame(P, end) {
    return Math.max(0, end - 1 / (P.fps || 30));
  }

  function waitReady(ms = 2500) {
    return new Promise((res) => {
      const t1 = performance.now();
      const check = () => {
        render();
        const busy = [...players.values()].some((p) => p.el.seeking || p.el.readyState < 2);
        if (!busy || performance.now() - t1 > ms) res(); else setTimeout(check, 50);
      };
      check();
    });
  }

  return {
    canvas,
    get time() { return t; },
    get playing() { return playing; },
    get loop() { return loop; },
    get quality() { return quality; },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    invalidate,
    play(keep) {
      if (!keep) range = null;
      if (playing) return;
      ensureAudio();
      const { P, tl } = getState();
      const end = tlDuration(tl);
      if (t >= lastFrame(P, end) - 0.001) t = 0;
      playing = true; t0 = t; wall0 = performance.now(); force = true;
      invalidate(); emit();
    },
    playRange(a, b, park) {
      const { P, tl } = getState();
      const end = lastFrame(P, tlDuration(tl));
      if (playing) stop();
      t = Math.max(0, Math.min(a, end));
      const e = Math.max(t + 0.05, Math.min(b, end));
      range = { end: e, park: park ?? e };
      this.play(true);
    },
    pause: stop,
    toggle() { if (playing) stop(); else this.play(); },
    seek(nt) {
      range = null;
      const { P, tl } = getState();
      t = Math.max(0, Math.min(nt, lastFrame(P, tlDuration(tl))));
      if (playing) { t0 = t; wall0 = performance.now(); }
      force = true;
      invalidate(); emit();
    },
    setLoop(v) { loop = v; emit(); },
    setQuality(q) { quality = q; invalidate(); emit(); },
    setView(w) { if (Math.abs(w - viewW) > 2) { viewW = w; invalidate(); } },
    meter() {
      if (!meters || !playing) return [0, 0];
      return [meters.a, meters.b].map((an) => {
        an.getFloatTimeDomainData(meters.buf);
        let m = 0; for (let i = 0; i < meters.buf.length; i++) m = Math.max(m, Math.abs(meters.buf[i]));
        return m;
      });
    },
    async still(scale = 1) {
      const { P, tl } = getState();
      if (playing) stop();
      await waitReady();
      const c = document.createElement('canvas');
      c.width = Math.round(P.w * scale); c.height = Math.round(P.h * scale);
      const e2 = { ...env, k: c.width / P.w };
      drawFrame(c.getContext('2d'), P, tl, t, e2);
      return c;
    },
    async clipFrame(c) {
      if (playing) stop();
      await waitReady();
      const p = players.get(c.id);
      const el = p?.el;
      if (!el || el.readyState < 2 || !el.videoWidth) return null;
      const cv = document.createElement('canvas'); cv.width = el.videoWidth; cv.height = el.videoHeight;
      cv.getContext('2d').drawImage(el, 0, 0);
      return cv;
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      for (const id of [...players.keys()]) kill(id);
      try { actx?.close(); } catch {}
      subs.clear();
    },
  };
}

'use strict';
/* ===== Silent Night Shift: core helpers, save data, sound ===== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function RNG(seed) { let s = seed >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f.int = (a, b) => a + Math.floor(f() * (b - a + 1)); f.pick = arr => arr[Math.floor(f() * arr.length)]; f.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }; return f; }

/* ----- save data (localStorage with safe fallback) ----- */
const SAVE_KEY = 'silent-night-shift-v1';
const DEFAULT_SAVE = { coins: 0, stars: {}, cleared: {}, owned: { classic: 1, decoy: 1 }, santa: 'classic', gadget: 'decoy', rushBest: [null, null, null], endlessBest: 0, sound: 1, music: 1, demo: 0, controls: 'auto' };
let SAVE = JSON.parse(JSON.stringify(DEFAULT_SAVE));
function loadSave() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
  if (!raw && window.claude?.hot?.data?.save) raw = JSON.stringify(window.claude.hot.data.save);
  if (raw) { try { const d = JSON.parse(raw); SAVE = Object.assign(JSON.parse(JSON.stringify(DEFAULT_SAVE)), d); SAVE.owned = Object.assign({ classic: 1, decoy: 1 }, d.owned || {}); } catch (e) { } }
}
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { } }
try { window.claude?.hot?.snapshot?.(() => ({ save: SAVE })); } catch (e) { }

/* ----- sound: everything synthesized with WebAudio ----- */
const SFX = (() => {
  let ac = null, master = null, musicGain = null, noiseBuf = null, musicTimer = null, nextNote = 0, step = 0, intensity = 0;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      startTrack();
    } catch (e) { ac = null; }
  }
  const ok = () => ac && SAVE.sound;
  function tone(f, t0, dur, type = 'sine', vol = 0.3, f2 = null, dest = master) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, vol = 0.3, freq = 1200, type = 'lowpass', f2 = null, dest = master) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(freq, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  const bell = (f, t, v = 0.18) => { tone(f, t, 0.5, 'sine', v); tone(f * 2.76, t, 0.25, 'sine', v * 0.35); tone(f * 5.4, t, 0.12, 'sine', v * 0.15); };
  const P = {
    step() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.06, 0.08, 900); tone(2600 + Math.random() * 400, t, 0.08, 'sine', 0.03); },
    run() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.09, 0.22, 500); },
    creak() { if (!ok()) return; const t = ac.currentTime; tone(180, t, 0.35, 'sawtooth', 0.08, 120); noise(t, 0.2, 0.08, 700); },
    wrap() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.28, 0.25, 600, 'bandpass', 4000); tone(500, t + 0.22, 0.1, 'triangle', 0.25, 1100); bell(1568, t + 0.28, 0.12); },
    gift() { if (!ok()) return; const t = ac.currentTime; bell(1318, t); bell(1760, t + 0.09); bell(2093, t + 0.18, 0.12); },
    coin() { if (!ok()) return; const t = ac.currentTime; tone(1320, t, 0.08, 'square', 0.06); tone(1760, t + 0.07, 0.12, 'square', 0.06); },
    alert() { if (!ok()) return; const t = ac.currentTime; tone(420, t, 0.18, 'square', 0.12, 700); tone(880, t + 0.16, 0.14, 'square', 0.1); tone(660, t + 0.3, 0.14, 'square', 0.1); },
    hmm() { if (!ok()) return; const t = ac.currentTime; tone(320, t, 0.25, 'triangle', 0.12, 420); },
    scream() { if (!ok()) return; const t = ac.currentTime; tone(800, t, 0.5, 'sawtooth', 0.07, 1500); tone(810, t, 0.5, 'sine', 0.1, 1600); },
    bark() { if (!ok()) return; const t = ac.currentTime; for (const k of [0, 0.18]) { tone(320, t + k, 0.1, 'square', 0.12, 160); noise(t + k, 0.08, 0.15, 900); } },
    throw() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.12, 0.15, 2500, 'bandpass', 800); },
    splat() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.3, 0.4, 1500, 'lowpass', 200); tone(150, t, 0.25, 'sine', 0.25, 60); },
    ho() { if (!ok()) return; const t = ac.currentTime; for (let i = 0; i < 3; i++) { tone(170, t + i * 0.22, 0.18, 'sawtooth', 0.09, 150); tone(340, t + i * 0.22, 0.18, 'sine', 0.06, 300); } noise(t + 0.7, 0.6, 0.18, 300, 'lowpass', 3000); },
    open() { if (!ok()) return; const t = ac.currentTime; bell(1046, t); bell(1318, t + 0.12); bell(1568, t + 0.24); bell(2093, t + 0.36); },
    jingle() { if (!ok()) return; const t = ac.currentTime; for (let i = 0; i < 4; i++) bell(1500 + i * 120, t + i * 0.06, 0.08); },
    music() { if (!ok()) return; const t = ac.currentTime; [784, 988, 1175, 988].forEach((f, i) => bell(f, t + i * 0.14, 0.1)); },
    hide() { if (!ok()) return; const t = ac.currentTime; noise(t, 0.15, 0.12, 400); },
    click() { if (!ok()) return; const t = ac.currentTime; tone(900, t, 0.05, 'triangle', 0.08); },
    star(i) { if (!ok()) return; const t = ac.currentTime; bell(1046 * Math.pow(1.26, i), t, 0.16); },
    stun() { if (!ok()) return; const t = ac.currentTime; tone(600, t, 0.5, 'triangle', 0.12, 200); bell(1760, t + 0.1, 0.08); },
  };
  /* original music loop: plucked bass and bells in A minor pentatonic, drums join during alerts */
  const MEL = [0, -1, 3, -1, 5, 3, 7, -1, 5, -1, 3, 0, 2, -1, 0, -1, 0, -1, 3, -1, 5, 7, 10, -1, 7, -1, 5, 3, 2, 0, -1, -1];
  const BASS = [0, 0, 0, 0, -4, -4, -2, -2];
  const sc = s => 440 * Math.pow(2, s / 12);
  function startMusic() {
    if (musicTimer) return; nextNote = ac.currentTime + 0.1;
    musicTimer = setInterval(() => {
      if (!ac) return;
      while (nextNote < ac.currentTime + 0.25) {
        if (SAVE.music && SAVE.sound && useSynth) {
          const t = nextNote, beat = 60 / (112 + intensity * 30) / 2;
          const m = MEL[step % 32]; if (m >= 0 && step % 64 < 48) { tone(sc(m + 3), t, 0.35, 'triangle', 0.10, null, musicGain); tone(sc(m + 15), t, 0.2, 'sine', 0.05, null, musicGain); }
          if (step % 4 === 0) { const b = BASS[(step >> 2) % 8]; tone(sc(b - 21), t, 0.3, 'triangle', 0.35, null, musicGain); }
          if (step % 2 === 1) noise(t, 0.03, 0.05 + intensity * 0.06, 8000, 'highpass', null, musicGain);
          if (intensity > 0.5 && step % 4 === 0) tone(120, t, 0.15, 'sine', 0.5, 45, musicGain);
          if (intensity > 0.5 && step % 8 === 4) noise(t, 0.12, 0.25, 1800, 'bandpass', null, musicGain);
          nextNote += beat;
        } else nextNote += 0.12;
        step++;
      }
    }, 60);
  }
  /* background music: Devan's marimba and vibraphone track, played softly under the game.
     The synth loop above only plays if the track can't load. */
  let track = null, trackF = null, trackG = null, useSynth = false, mode = 'menu';
  const LV = { menu: [0.55, 16000], play: [0.3, 5200], quiet: [0.22, 750] };
  function startTrack() {
    try {
      track = new Audio('music.mp3'); track.loop = true; track.preload = 'auto';
      track.addEventListener('error', () => { useSynth = true; startMusic(); });
      const src = ac.createMediaElementSource(track); trackF = ac.createBiquadFilter(); trackF.type = 'lowpass'; trackF.frequency.value = LV[mode][1];
      trackG = ac.createGain(); trackG.gain.value = 0; src.connect(trackF); trackF.connect(trackG); trackG.connect(master);
      startMusic(); applyMode(true); syncTrack();
    } catch (e) { useSynth = true; startMusic(); }
  }
  function applyMode(now) {
    if (!trackG) return; const t = ac.currentTime, [g, f] = LV[mode], d = now ? 0.05 : 0.6;
    const on = SAVE.music && SAVE.sound ? 1 : 0;
    trackG.gain.cancelScheduledValues(t); trackG.gain.setTargetAtTime(g * on * (mode === 'play' ? 1 + intensity * 0.35 : 1), t, d / 3);
    trackF.frequency.cancelScheduledValues(t); trackF.frequency.setTargetAtTime(f, t, d / 3);
  }
  function syncTrack() {
    if (!track || useSynth) return; const want = SAVE.music && SAVE.sound && !(typeof document !== 'undefined' && document.hidden);
    if (want && track.paused) { const p = track.play(); if (p && p.catch) p.catch(() => { }); }
    else if (!want && !track.paused) track.pause();
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', syncTrack);
  /* soft heartbeat under the track while the Nightwatch is on alert */
  setInterval(() => { if (ac && ok() && SAVE.music && mode === 'play' && intensity > 0.5) { const t = ac.currentTime; tone(70, t, 0.18, 'sine', 0.35, 45); tone(66, t + 0.22, 0.16, 'sine', 0.25, 42); } }, 900);
  return Object.assign(P, {
    init,
    setIntensity(v) { if (v !== intensity) { intensity = v; applyMode(); } },
    setMode(m) { if (m !== mode && LV[m]) { mode = m; applyMode(); } },
    refresh() { syncTrack(); applyMode(); },
  });
})();

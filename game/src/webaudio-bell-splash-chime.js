// Procedural harbour audio: a bright chime on a dry find, a splash on
// a drowned one, a low bell when the tide takes a hiding place.

let audioCtx = null;

export function ensureHarbourAudio(muted) {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function chimeForDryFind(streak) {
  tone(660 + Math.min(8, streak) * 60, 0.22, 'sine', 0.16);
  tone(990 + Math.min(8, streak) * 60, 0.3, 'sine', 0.1, 0.07);
}

export function splashForDrownedFind() {
  tone(420, 0.35, 'sine', 0.14, 0, 140);
  tone(180, 0.4, 'triangle', 0.1, 0.05, 90);
}

export function buzzForWrongClick() {
  tone(150, 0.22, 'square', 0.07);
  tone(118, 0.28, 'square', 0.06, 0.06);
}

export function bellForSceneComplete() {
  tone(392, 0.9, 'sine', 0.16);
  tone(587, 0.9, 'sine', 0.12, 0.16);
  tone(784, 1.2, 'sine', 0.12, 0.32);
}

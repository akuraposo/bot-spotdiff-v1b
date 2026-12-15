// Synthesised WebAudio sounds: no audio files, everything is oscillators.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
export const sfx = {
  found(combo = 1) { const base = 660 + Math.min(combo, 8) * 55; tone(base, 0.16, 'sine', 0.18); tone(base * 1.5, 0.24, 'sine', 0.15, 0.07); },
  wrong() { tone(180, 0.22, 'sawtooth', 0.08, 0, 110); },
  hint() { tone(1180, 0.3, 'triangle', 0.12, 0, 1560); },
  tick() { tone(980, 0.05, 'square', 0.045); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, i * 0.11)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'triangle', 0.16, i * 0.14)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.36, 'triangle', 0.14, i * 0.16)); },
};

// Synthesised sound only — no audio files, nothing loaded. Every action answers:
// clicks tick, locks clunk, wrong codes buzz, the tide splashes as it surges.
let ctx = null;
function ensureCtx(state) {
  if (state.muted) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(state, freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const ac = ensureCtx(state); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  click: (s) => tone(s, 660, 0.06, 'triangle', 0.06),
  pickup: (s) => { tone(s, 523, 0.09, 'triangle'); setTimeout(() => tone(s, 784, 0.12, 'triangle'), 70); },
  unlock: (s) => { tone(s, 196, 0.16, 'square', 0.1); setTimeout(() => tone(s, 392, 0.2, 'triangle'), 110); },
  wrong: (s) => tone(s, 140, 0.22, 'sawtooth', 0.07, 90),
  splash: (s) => tone(s, 300, 0.5, 'sine', 0.1, 80),
  drain: (s) => tone(s, 500, 0.6, 'sine', 0.08, 160),
  win: (s) => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(s, f, 0.35, 'triangle'), i * 130)),
  lose: (s) => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(s, f, 0.4, 'sine'), i * 170)),
};

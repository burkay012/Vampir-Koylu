// Ses dosyası yok: kısa sesler tarayıcıda üretilir. Ses engelliyse sessizce geçilir.
const KEY = 'kayip-esya-ses';
let ctx = null;
let off = false;
try { off = localStorage.getItem(KEY) === 'kapali'; } catch { /* depolama kapalı */ }

export const muted = () => off;
export function toggleMute() {
  off = !off;
  try { localStorage.setItem(KEY, off ? 'kapali' : 'acik'); } catch { /* depolama kapalı */ }
  return off;
}

function tone(freq, start, len, { type = 'sine', vol = 0.12, to = freq } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880];
const chord = (notes, step, len, opt) => notes.forEach((f, i) => tone(f, i * step, len, opt));
const SOUNDS = {
  drop: () => tone(210, 0, 0.12, { type: 'triangle', to: 130 }),
  merge: (n) => chord([SCALE[n % 7], SCALE[n % 7] * 1.5], 0.06, 0.24, { type: 'triangle' }),
  clue: () => chord([659, 988], 0.09, 0.4),
  wrong: () => chord([196, 165], 0.12, 0.26, { type: 'triangle', vol: 0.14 }),
  caught: () => chord([330, 311, 294, 440], 0.09, 0.3, { type: 'triangle' }),
  reveal: () => chord([392, 494, 587, 784, 988], 0.1, 0.9),
  stamp: () => tone(120, 0.18, 0.2, { type: 'square', to: 45, vol: 0.16 }),
  page: () => tone(700, 0, 0.09, { to: 380, vol: 0.05 }),
};
export function play(name, n = 0) {
  if (off) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    SOUNDS[name](n);
  } catch { /* ses yok, oyun sürer */ }
}

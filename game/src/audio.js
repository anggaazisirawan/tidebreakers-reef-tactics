// Tiny WebAudio blips, made in code — no audio files, no network.

let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (!enabled) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  select: () => tone(660, 0.08, "triangle", 0.05),
  move: () => tone(330, 0.16, "sine", 0.05, 180),
  hit: () => { tone(180, 0.18, "square", 0.07, -90); tone(720, 0.1, "triangle", 0.05); },
  miss: () => tone(520, 0.2, "sine", 0.05, -260),
  heal: () => { tone(523, 0.16, "sine", 0.06); setTimeout(() => tone(784, 0.22, "sine", 0.06), 110); },
  egg: () => { tone(880, 0.14, "triangle", 0.07); setTimeout(() => tone(1175, 0.24, "triangle", 0.07), 120); },
  turn: () => tone(440, 0.14, "triangle", 0.06, 220),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.32, "triangle", 0.08), i * 150)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.36, "sine", 0.08), i * 190)),
};

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

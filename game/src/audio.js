// Synthesized WebAudio: plips, splashes, reel clicks and a soft chime.
// No audio files, nothing loaded; created lazily on the first input.
let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900) {
  const a = ac(); if (!a) return;
  const t = a.currentTime;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}
export const sfx = {
  cast() { tone(500, 0.25, "sine", 0.05, 1100); },
  plip() { tone(760, 0.14, "sine", 0.12, 320); noise(0.12, 0.05, 1400); },
  bite() { tone(1180, 0.1, "triangle", 0.16); tone(1560, 0.14, "triangle", 0.16, null, 0.09); },
  splash() { noise(0.35, 0.16, 700); },
  click() { tone(1900, 0.03, "square", 0.03); },
  snap() { tone(240, 0.2, "sawtooth", 0.1, 60); },
  catchJingle(tier) {
    const base = 523 + tier * 90;
    [0, 4, 7, 12].forEach((n, i) => tone(base * Math.pow(2, n / 12), 0.22, "triangle", 0.13, null, i * 0.09));
  },
  coin() { tone(1320, 0.09, "square", 0.06); tone(1760, 0.16, "square", 0.06, null, 0.07); },
  buy() { tone(880, 0.12, "triangle", 0.12); tone(1174, 0.18, "triangle", 0.12, null, 0.1); },
};

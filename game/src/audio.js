// TURNABOUT audio — tiny WebAudio synth, no assets, no network.
// A card flip is a paper snap, rotation is a rising two-note turn,
// a clash is a steel ring over a low thud, wins get a small fanfare.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, when = 0, freq = 1800) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  stage() { noise(0.09, 0.10, 0, 2400); tone(520, 0.07, 'triangle', 0.05); },
  unstage() { noise(0.08, 0.08, 0, 1600); tone(380, 0.07, 'triangle', 0.05); },
  rotate() { tone(440, 0.10, 'triangle', 0.09, 0, 880); noise(0.12, 0.05, 0, 3000); },
  clash(damage) {
    noise(0.16, 0.16, 0, 900);
    tone(1560, 0.28, 'square', 0.045);
    tone(2090, 0.22, 'square', 0.03, 0.02);
    tone(90, 0.30, 'sine', 0.20, 0, 55);
    if (damage > 0) tone(660, 0.14, 'triangle', 0.10, 0.10, 990);
  },
  hurt() { tone(220, 0.20, 'sawtooth', 0.07, 0, 140); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.30, 'triangle', 0.11, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.10, i * 0.16)); },
  toggleMute() { muted = !muted; return muted; },
};

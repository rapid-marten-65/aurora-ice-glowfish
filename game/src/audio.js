// Aurora Ice — tiny synthesized sound: ice creaks, reel clicks, catch chimes.
// No audio files; everything is WebAudio oscillators and filtered noise.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.05, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  cast() { noise(0.35, 0.05, 1400); tone(620, 0.3, "sine", 0.03, 240); },
  plip() { tone(880, 0.14, "sine", 0.06, 420); noise(0.12, 0.04, 1800); },
  nibble() { tone(1250, 0.07, "triangle", 0.045); },
  bite() { tone(1560, 0.16, "square", 0.05, 1040); tone(2090, 0.2, "sine", 0.06, null, 0.05); },
  hook() { noise(0.2, 0.09, 700); tone(330, 0.25, "triangle", 0.08, 520); },
  reelTick() { noise(0.03, 0.025, 2600); },
  surge() { tone(196, 0.4, "sawtooth", 0.04, 147); },
  snap() { noise(0.18, 0.12, 3200); tone(1800, 0.3, "sine", 0.05, 300, 0.02); },
  escape() { tone(520, 0.4, "sine", 0.05, 220); },
  catchJingle(rare) {
    const base = rare ? [659, 880, 1108, 1318, 1760] : [523, 659, 784, 1046];
    base.forEach((f, i) => tone(f, 0.34, "triangle", 0.07, null, i * 0.09));
    noise(0.5, 0.03, 2400, 0.1);
  },
  coin() { tone(1568, 0.12, "square", 0.035); tone(2093, 0.22, "square", 0.035, null, 0.07); },
  buy() { tone(784, 0.14, "triangle", 0.07); tone(1175, 0.24, "triangle", 0.07, null, 0.09); },
  deny() { tone(220, 0.18, "square", 0.04, 185); },
  ping() { tone(1180, 0.5, "sine", 0.06, 590); tone(1760, 0.35, "sine", 0.03, 880, 0.12); },
  creak() { tone(90 + Math.random() * 60, 0.5, "sine", 0.018, 60); },
  fanfare() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.08, null, i * 0.13)); },
};

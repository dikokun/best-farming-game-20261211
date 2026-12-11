// Tiny WebAudio synth: tool thunks, water splashes, harvest chimes, coin jingles,
// bird chirps and a gentle plucked melody. No audio files, everything generated.

let ctx = null;
let master = null;

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  scheduleBirds();
  scheduleMelody();
}

function tone(freq, dur, type = "sine", gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain = 0.15, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  till() { noiseBurst(0.16, 420, 0.3); tone(95, 0.14, "sine", 0.25, 55); },
  plant() { tone(520, 0.1, "triangle", 0.16, 760); noiseBurst(0.08, 900, 0.08); },
  water() { noiseBurst(0.55, 2400, 0.12); noiseBurst(0.4, 1600, 0.08, 0.12); },
  harvest() {
    tone(660, 0.12, "triangle", 0.2); tone(880, 0.14, "triangle", 0.2, null, 0.09);
    tone(1320, 0.2, "triangle", 0.16, null, 0.18);
  },
  coin() { tone(1180, 0.09, "square", 0.07); tone(1560, 0.16, "square", 0.07, null, 0.07); },
  buy() { tone(740, 0.1, "triangle", 0.18); tone(990, 0.16, "triangle", 0.18, null, 0.08); },
  error() { tone(200, 0.18, "sawtooth", 0.08, 150); },
  cluck() { tone(900, 0.07, "square", 0.05, 620); tone(840, 0.06, "square", 0.04, 600, 0.1); },
  moo() { tone(160, 0.55, "sawtooth", 0.07, 120); },
  sleep() { tone(392, 0.3, "sine", 0.14); tone(523, 0.45, "sine", 0.14, null, 0.22); },
  order() {
    tone(784, 0.12, "triangle", 0.2); tone(988, 0.12, "triangle", 0.2, null, 0.11);
    tone(1175, 0.24, "triangle", 0.2, null, 0.22);
  },
};

function scheduleBirds() {
  const chirp = () => {
    if (ctx && ctx.state === "running") {
      const base = 2200 + Math.random() * 1400;
      tone(base, 0.09, "sine", 0.035, base * 1.35);
      tone(base * 1.15, 0.08, "sine", 0.03, base * 0.9, 0.13);
    }
    setTimeout(chirp, 2600 + Math.random() * 5200);
  };
  setTimeout(chirp, 1500);
}

const MELODY = [523, 587, 659, 784, 659, 587, 523, 440, 523, 659, 784, 880, 784, 659, 587, 523];
function scheduleMelody() {
  let step = 0;
  const play = () => {
    if (ctx && ctx.state === "running") {
      tone(MELODY[step % MELODY.length], 0.5, "triangle", 0.045);
      if (step % 4 === 0) tone(MELODY[step % MELODY.length] / 2, 1.1, "sine", 0.05);
      step++;
    }
    setTimeout(play, 620);
  };
  setTimeout(play, 900);
}

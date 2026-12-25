import { BAYS, type Dest } from "./bays";
import { get } from "./store";

/** Everything here is synthesised. Nothing plays until the AUDIO switch is on. */
type Rig = {
  ctx: AudioContext;
  out: GainNode;
  echo: DelayNode;
  fold: WaveShaperNode;
  noise: AudioBuffer;
};
let rig: Rig | null = null;

function build(): Rig {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0.5;
  const warm = ctx.createBiquadFilter();
  warm.type = "lowpass";
  warm.frequency.value = 6500;
  const comp = ctx.createDynamicsCompressor();
  out.connect(warm).connect(comp).connect(ctx.destination);

  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.26;
  const fb = ctx.createGain();
  fb.gain.value = 0.42;
  echo.connect(fb).connect(echo);
  echo.connect(out);

  const fold = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++)
    curve[i] = 0.5 * Math.sin(((i / 512 - 1) * Math.PI * 5) / 2);
  fold.curve = curve;
  fold.oversample = "2x";
  fold.connect(out);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return { ctx, out, echo, fold, noise };
}

/** Must be called from a user gesture. */
export function wake() {
  rig ??= build();
  void rig.ctx.resume();
}
export function sleep() {
  void rig?.ctx.suspend();
}
export const now = () => rig?.ctx.currentTime ?? 0;

const on = () => (get().audio ? rig : null);
const level = () => 0.25 + get().gain * 0.09;

function hit(freq: number, q: number, gain: number, len: number, at = 0) {
  const r = on();
  if (!r) return;
  const t = r.ctx.currentTime + at;
  const src = r.ctx.createBufferSource();
  src.buffer = r.noise;
  const bp = r.ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = r.ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(g).connect(r.out);
  src.start(t, Math.random() * 0.05, len + 0.02);
}

function thump(from: number, to: number, gain: number, len: number, at = 0) {
  const r = on();
  if (!r) return;
  const t = r.ctx.currentTime + at;
  const o = r.ctx.createOscillator();
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  const g = r.ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(r.out);
  o.start(t);
  o.stop(t + len + 0.02);
}

const buzz = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
};

/** Toggle switch: two contacts a few ms apart. */
export function click(up = true) {
  hit(up ? 3400 : 2300, 1.4, 0.9, 0.018);
  hit(up ? 1900 : 1300, 2, 0.5, 0.03, 0.012);
  thump(190, 90, 0.25, 0.04);
  buzz(8);
}
/** Relay: heavier, with the armature bouncing once. */
export function relay(at = 0) {
  hit(900, 1.1, 1, 0.04, at);
  hit(2600, 3, 0.45, 0.02, at + 0.03);
  thump(130, 48, 0.7, 0.11, at);
  if (!at) buzz([10, 24, 6]);
}
/** One knob detent. */
export function detent() {
  hit(4200, 3, 0.45, 0.01);
  buzz(4);
}

const pitch = (semi: number) => 220 * Math.pow(2, semi / 12);
const OSC: Record<string, OscillatorType> = {
  sine: "sine",
  tri: "triangle",
  saw: "sawtooth",
  square: "square",
  pulse: "square",
  bump: "triangle",
};

export function tone(
  semi: number,
  type: OscillatorType,
  dest: Dest = "mix",
  at = 0,
  vol = 1,
) {
  const r = on();
  if (!r) return;
  const t = Math.max(r.ctx.currentTime, at);
  const len = 0.32;
  const f = pitch(semi);
  const o = r.ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const lp = r.ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 5;
  const open = 700 + get().drive * 320;
  lp.frequency.setValueAtTime(open * 2, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + len);
  const g = r.ctx.createGain();
  const loud =
    (type === "square" || type === "sawtooth" ? 0.13 : 0.3) * level() * vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(lp).connect(g);
  if (dest === "fold") g.connect(r.fold);
  else if (dest === "ring") {
    const ring = r.ctx.createGain();
    ring.gain.value = 0;
    const mod = r.ctx.createOscillator();
    mod.frequency.value = f * 1.41;
    mod.connect(ring.gain);
    g.connect(ring).connect(r.out);
    mod.start(t);
    mod.stop(t + len + 0.05);
  } else g.connect(r.out);
  if (dest === "echo") g.connect(r.echo);
  o.start(t);
  o.stop(t + len + 0.05);
}

export function bayTone(i: number, at = 0) {
  const v = BAYS[i].voice;
  tone(v.semitone, OSC[v.shape], get().patch[i] ?? "mix", at);
}

import { BAYS, type Shape } from "./bays";
import { audible, live, type State } from "./store";

const TAU = Math.PI * 2;

function shape(kind: Shape, p: number) {
  const c = p / TAU - Math.floor(p / TAU);
  switch (kind) {
    case "sine":
      return Math.sin(p);
    case "tri":
      return 1 - 4 * Math.abs(c - 0.5);
    case "saw": {
      // Softened so the trace never draws a hard vertical.
      const s = c < 0.9 ? c / 0.9 : (1 - c) / 0.1;
      return s * 2 - 1;
    }
    case "square":
      return Math.tanh(Math.sin(p) * 5);
    case "pulse":
      return Math.exp(-Math.pow((c - 0.5) * 9, 2)) * 1.8 - 0.35;
    case "bump":
      return Math.abs(Math.sin(p / 2)) * 2 - 1.2;
  }
}

/** One bay's own voice. `u` runs 0–1 across the screen. */
export function voice(i: number, u: number, t: number) {
  const v = BAYS[i].voice;
  return v.amp * shape(v.shape, TAU * v.ratio * u + t * (0.35 + i * 0.11));
}

/** Compile the current patch into a function that samples the bus. */
export function program(s: State, t: number) {
  const on = BAYS.map((_, i) => i).filter((i) => audible(s, i));
  const by = (d: string) => on.filter((i) => s.patch[i] === d);
  const mix = by("mix");
  const fold = by("fold");
  const ring = by("ring");
  const echo = by("echo");
  const drive = 1 + s.drive * 0.45;
  const gain = 0.12 + s.gain * 0.115;
  const key = live.key;
  const v = (i: number, u: number) =>
    voice(i, u, t) * (0.6 + live.env[i] * 0.95);

  return (u: number) => {
    let y = 0;
    for (const i of mix) y += v(i, u);
    if (fold.length) {
      let f = 0;
      for (const i of fold) f += v(i, u);
      y += 0.6 * Math.sin(f * drive * 2.4);
    }
    for (const i of echo)
      y += v(i, u) + 0.55 * v(i, u - 0.09) + 0.3 * v(i, u - 0.18);
    if (ring.length) {
      let r = 0;
      for (const i of ring) r += v(i, u);
      // With nothing else on the bus a ring input still leaks through faintly.
      y = on.length === ring.length ? r * 0.5 : y * (0.55 + r * 1.5);
    }
    if (key.level > 0.004)
      y += key.level * 0.8 * Math.sin(TAU * key.ratio * u + t * 3);
    return Math.tanh(y * gain * (1 + s.drive * 0.06));
  };
}

/** First `n` harmonics of the bus, by direct Fourier sum. */
export function harmonics(f: (u: number) => number, n: number) {
  const N = 192;
  const xs = Array.from({ length: N }, (_, k) => f(k / N));
  return Array.from({ length: n }, (_, h) => {
    let re = 0;
    let im = 0;
    for (let k = 0; k < N; k++) {
      const a = (TAU * (h + 1) * k) / N;
      re += xs[k] * Math.cos(a);
      im += xs[k] * Math.sin(a);
    }
    return (2 * Math.hypot(re, im)) / N;
  });
}

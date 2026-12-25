import { useSyncExternalStore } from "react";
import { BAYS, type Dest } from "./bays";

export type ScopeMode = "wave" | "orbit" | "bars";
export type Probe = { ok: boolean; ms: number };

export type State = {
  power: boolean[];
  solo: number | null;
  patch: (Dest | null)[];
  clock: number;
  gain: number;
  drive: number;
  running: boolean;
  over: boolean;
  mode: ScopeMode;
  audio: boolean;
  lamp: boolean;
  console: boolean;
  /** Bay currently lit by the diagnostic sweep, or -1. */
  sweep: number;
  busy: boolean;
  message: string;
  probes: Record<string, Probe>;
  probing: boolean;
  release: string | null;
};

export const CLOCKS = [40, 60, 80, 96, 112, 128, 144, 168];
export const STEPS = 11; // gain and drive run 0–10

const initial: State = {
  power: BAYS.map(() => true),
  solo: null,
  patch: ["mix", "ring", "fold", "mix", "echo", "fold", "echo", "mix"],
  clock: 3,
  gain: 6,
  drive: 4,
  running: false,
  over: false,
  mode: "wave",
  audio: false,
  lamp: true,
  console: false,
  sweep: -1,
  busy: false,
  message: "",
  probes: {},
  probing: true,
  release: null,
};

let state = initial;
const subs = new Set<() => void>();

export const get = () => state;
export function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

export function useDeck<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => pick(state),
    () => pick(initial),
  );
}

/** Is this bay reaching the bus right now? */
export const audible = (s: State, i: number) =>
  s.power[i] && s.patch[i] !== null && (s.solo === null || s.solo === i);

/** Per-frame values that change too often to go through React. */
export const live = {
  env: BAYS.map(() => 0),
  key: { ratio: 1, level: 0 },
  pluck: { x: 0.5, y: 0, at: -10 },
};

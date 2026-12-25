import { BAYS, CONNECT, DESTS, type Dest } from "./bays";
import {
  audible,
  CLOCKS,
  get,
  live,
  set,
  type Probe,
  type ScopeMode,
} from "./store";
import * as snd from "./sound";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

let msgTimer: ReturnType<typeof setTimeout> | undefined;
export function say(message: string, hold = 3200) {
  clearTimeout(msgTimer);
  set({ message });
  msgTimer = setTimeout(() => set({ message: "" }), hold);
}

const swap = <T>(a: T[], i: number, v: T) => a.map((x, k) => (k === i ? v : x));

/* ---- bays ---- */
export function togglePower(i: number) {
  if (get().busy) return;
  const next = !get().power[i];
  set({ power: swap(get().power, i, next) });
  snd.relay();
  if (next) live.env[i] = 1;
  say(`${BAYS[i].name} ${next ? "on the bus" : "muted"}`);
}
export function toggleSolo(i: number) {
  const solo = get().solo === i ? null : i;
  set({ solo });
  snd.click(solo !== null);
  if (solo !== null) live.env[i] = 1;
  say(solo === null ? "solo cleared" : `solo: ${BAYS[i].name}`);
}
export function patchBay(i: number, dest: Dest | null) {
  if (get().patch[i] === dest) return;
  set({ patch: swap(get().patch, i, dest) });
  if (dest) {
    snd.relay();
    snd.bayTone(i);
    live.env[i] = 1;
  } else snd.click(false);
  say(dest ? `${BAYS[i].name} > ${dest}` : `${BAYS[i].name} unplugged`);
}
export function cyclePatch(i: number) {
  const order: (Dest | null)[] = [...DESTS.map((d) => d.id), null];
  patchBay(i, order[(order.indexOf(get().patch[i]) + 1) % order.length]);
}
export async function patchAll() {
  const order: Dest[] = [
    "mix",
    "ring",
    "fold",
    "mix",
    "echo",
    "fold",
    "echo",
    "mix",
  ];
  const full = get().patch.every(Boolean) && get().power.every(Boolean);
  if (get().busy) return;
  set({ busy: true, solo: null });
  for (let i = 0; i < BAYS.length; i++) {
    // Already fully patched? Deal a new hand instead.
    const dest = full
      ? DESTS[Math.floor(Math.random() * DESTS.length)].id
      : (get().patch[i] ?? order[i]);
    set({
      patch: swap(get().patch, i, dest),
      power: swap(get().power, i, true),
    });
    live.env[i] = 1;
    snd.relay();
    await wait(70);
  }
  set({ busy: false });
  say(full ? "repatched at random" : "all eight patched");
}
export function unpatchAll() {
  set({ patch: BAYS.map(() => null), solo: null });
  snd.relay();
  say("every cable pulled");
}

/* ---- controls ---- */
export const setClock = (clock: number) => {
  set({ clock });
  snd.detent();
  say(`clock ${CLOCKS[clock]} bpm`);
};
export const setGain = (gain: number) => {
  set({ gain });
  snd.detent();
  say(`gain ${gain}`);
};
export const setDrive = (drive: number) => {
  set({ drive });
  snd.detent();
  say(`drive ${drive}`);
};
export function setMode(mode: ScopeMode) {
  set({ mode });
  snd.click();
}
export function toggleRun() {
  const running = !get().running;
  set({ running });
  snd.click(running);
  say(running ? "clock running" : "clock held");
}
export function toggleAudio() {
  const audio = !get().audio;
  if (audio) {
    snd.wake();
    set({ audio });
    snd.relay();
    snd.tone(0, "triangle", "echo", snd.now() + 0.08);
    snd.tone(7, "triangle", "echo", snd.now() + 0.2);
  } else {
    snd.click(false);
    set({ audio });
    setTimeout(() => !get().audio && snd.sleep(), 120);
  }
  say(audio ? "audio on" : "audio off");
}
export function toggleConsole(open = !get().console) {
  if (open === get().console) return;
  set({ console: open });
  snd.click(open);
}

/** Flip the lamp. Light opens from the bulb and closes back into it. */
export function toggleLamp() {
  const lamp = !get().lamp;
  const root = document.documentElement;
  const apply = () => {
    root.dataset.lamp = lamp ? "on" : "off";
    set({ lamp });
  };
  snd.relay();
  try {
    localStorage.setItem("lamp", lamp ? "on" : "off");
  } catch {}
  if (!document.startViewTransition || calm()) return apply();
  const bulb = document.getElementById("bulb")?.getBoundingClientRect();
  root.style.setProperty(
    "--bx",
    `${bulb ? bulb.left + bulb.width / 2 : innerWidth / 2}px`,
  );
  root.style.setProperty("--by", `${bulb ? Math.max(0, bulb.top) : 0}px`);
  root.dataset.vt = lamp ? "open" : "close";
  const vt = document.startViewTransition(apply);
  // A second flip mid-transition skips the first; that rejection is expected.
  vt.ready.catch(() => {});
  vt.finished.finally(() => {
    delete root.dataset.vt;
  });
}

/* ---- MOSRVS keys ---- */
const KEY_SEMI = [0, 3, 5, 7, 10, 12];
export function strike(i: number) {
  live.key.ratio = i + 2;
  live.key.level = 1;
  snd.click();
  snd.tone(KEY_SEMI[i], "triangle", "echo");
}

/* ---- status ---- */
export async function probe() {
  set({ probing: true });
  try {
    const r = await fetch("/api/status");
    if (!r.ok) throw new Error(String(r.status));
    const d = (await r.json()) as {
      probes: Record<string, Probe>;
      release: string | null;
    };
    set({ probes: d.probes, release: d.release, probing: false });
    return d;
  } catch {
    set({ probes: {}, probing: false });
    return null;
  }
}

export async function testRack() {
  if (get().busy) return;
  set({ busy: true });
  say("testing rack", 9000);
  const asking = probe();
  for (let i = 0; i < BAYS.length; i++) {
    set({ sweep: i });
    live.env[i] = 1.4;
    live.key.ratio = i + 1;
    live.key.level = 0.7;
    snd.click();
    snd.tone([0, 3, 5, 7, 10, 12, 15, 19][i], "triangle", "echo");
    await wait(115);
  }
  set({ sweep: -1 });
  const d = await asking;
  snd.relay();
  set({ busy: false });
  const n = d ? Object.values(d.probes).filter((p) => p.ok).length : 0;
  say(d ? `${n} of ${BAYS.length} answered` : "probe failed, try again", 5000);
}

export async function overclock() {
  if (get().busy) return;
  const was = {
    power: get().power,
    running: get().running,
    drive: get().drive,
  };
  set({ busy: true, over: true, running: true, drive: 10 });
  snd.relay();
  say("overclocked. brace.", 5200);
  await wait(5200);
  set({ power: BAYS.map(() => false), over: false });
  snd.relay();
  snd.relay(0.09);
  say("breaker tripped", 1600);
  await wait(1300);
  for (let i = 0; i < BAYS.length; i++) {
    if (!was.power[i]) continue;
    set({ power: swap(get().power, i, true) });
    live.env[i] = 1;
    snd.relay();
    await wait(130);
  }
  set({ busy: false, running: was.running, drive: was.drive });
  say("back to normal");
}

/* ---- going places ---- */
export function go(href: string) {
  if (href.startsWith("/")) location.assign(href);
  else window.open(href, "_blank", "noopener,noreferrer");
}
export const connect = () => go(CONNECT);

/* ---- the clock: eight bays are eight steps ---- */
export function startClock() {
  let next = 0;
  let step = -1;
  const id = setInterval(() => {
    const s = get();
    const t = performance.now();
    if (!s.running || document.hidden) {
      next = 0;
      return;
    }
    if (next < t) next = t + 20;
    const gap = 30000 / (CLOCKS[s.clock] * (s.over ? 2.6 : 1));
    while (next < t + 90) {
      step = (step + 1) % BAYS.length;
      const i = step;
      const lead = next - t;
      if (audible(s, i) && s.audio) snd.bayTone(i, snd.now() + lead / 1000);
      setTimeout(() => {
        if (audible(get(), i)) live.env[i] = 1;
        document
          .querySelectorAll("[data-tick]")
          .forEach((el) => el.removeAttribute("data-tick"));
        document
          .querySelectorAll(`[data-step="${i}"]`)
          .forEach((el) => el.setAttribute("data-tick", ""));
      }, lead);
      next += gap;
    }
  }, 25);
  return () => clearInterval(id);
}

"use client";

import { useEffect, useState, useRef } from "react";
import {
  ArrowUpRight,
  Bot,
  Box,
  ChevronDown,
  Clock3,
  Globe,
  Layers,
  Orbit,
  Radio,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";
import Hardware from "@/components/Hardware";
import Console from "@/components/Console";
import { BAYS, CONNECT, DESTS } from "@/lib/bays";
import { audible, get, live, set, useDeck } from "@/lib/store";
import * as actions from "@/lib/actions";
import { voice } from "@/lib/signal";
import { click } from "@/lib/sound";

const colors = [
  "#ff541e",
  "#8865db",
  "#0b9994",
  "#3c4343",
  "#457fda",
  "#ce8530",
  "#548254",
  "#d05478",
];
const tags = [
  "Android launcher & power-user toolkit",
  "Cosmic intelligence & esoteric synthesis",
  "Discord intelligence bot & server dashboard",
  "Personal portfolio & contact hub",
  "Local-only browser utilities",
  "Mixed-reality arena fight · WebXR",
  "Fraud & operations suite",
  "Music, AI production & games",
];
function Mark() {
  return (
    <svg
      width="46"
      height="36"
      viewBox="0 0 46 36"
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 33 10 3h10L10 33zm14 0L24 3h10L24 33zm14 0L38 3h6l2 30H36l-.6-11L32 33z" />
    </svg>
  );
}
function Icon({ i }: { i: number }) {
  const Symbol = [
    Layers,
    Orbit,
    Bot,
    Mark,
    Globe,
    Box,
    SlidersHorizontal,
    Radio,
  ][i];
  return (
    <span className="tile" style={{ backgroundColor: colors[i] }}>
      {i === 0 ? (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
        >
          <path d="M5 6v12a9 9 0 0 0 18 0v-2M23 3v10M18 8h10" />
        </svg>
      ) : (
        <Symbol size={28} strokeWidth={1.8} />
      )}
    </span>
  );
}
function Spark({ i, on }: { i: number; on: boolean }) {
  const trace = useRef<SVGGElement>(null);
  useEffect(() => {
    const group = trace.current;
    if (!group || !on) return;
    let offset = 0;
    function sample() {
      const s = get();
      const route = s.patch[i];
      const ratio =
        route === "echo"
          ? 1.4
          : route === "fold"
            ? 2.1
            : route === "ring"
              ? 1.8
              : 1;
      const level = (0.35 + s.gain * 0.105) * (1 + 0.45 * live.env[i]);
      const path = Array.from({ length: 49 }, (_, j) => {
        const t = (j + offset) * 0.13;
        const v = voice(i, t * 0.15, t) / BAYS[i].voice.amp;
        const carrier = Math.sin(t * 19 * ratio + i) * Math.cos(t * 8 + i);
        const y =
          15 +
          13 * Math.tanh(level * (v * 0.52 + carrier * (0.4 + Math.abs(v))));
        return j * 2.5 + "," + y.toFixed(1);
      }).join(" ");
      group?.firstElementChild?.setAttribute(
        "points",
        "0,30 " + path + " 120,30",
      );
      group?.lastElementChild?.setAttribute("points", path);
      offset++;
    }
    sample();
    if (actions.calm()) return;
    const timer = setInterval(() => {
      if (!document.hidden) sample();
    }, 240);
    return () => clearInterval(timer);
  }, [i, on]);
  return (
    <svg
      className="spark"
      viewBox="0 0 120 30"
      style={{ color: on ? colors[i] : "var(--muted)" }}
      aria-hidden
    >
      <defs>
        <linearGradient id={"c" + i} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".3" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {on ? (
        <g ref={trace}>
          <polygon fill={"url(#c" + i + ")"} />
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <path d="M0 15h120" stroke="currentColor" />
      )}
    </svg>
  );
}
function Uptime() {
  const [secs, time] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(
      () => time(Math.floor((Date.now() - start) / 1000)),
      1000,
    );
    return () => clearInterval(id);
  }, []);
  return (
    <span className="uptime" title="Local session uptime">
      <Clock3 size={14} /> Uptime{" "}
      {new Date(secs * 1000).toISOString().slice(11, 19)}
    </span>
  );
}

export default function Home() {
  const s = useDeck((s) => s);
  const [drawer, open] = useState(-1);
  useEffect(() => {
    try {
      if (localStorage.getItem("lamp") === "off") {
        document.documentElement.dataset.lamp = "off";
        set({ lamp: false });
      }
    } catch {}
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        actions.toggleConsole();
      } else if (
        !get().console &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        /^[1-6]$/.test(e.key)
      )
        actions.strike(+e.key - 1);
    };
    window.addEventListener("keydown", keys);
    actions.probe();
    const id = setInterval(() => {
      if (!document.hidden) actions.probe();
    }, 120000);
    const stop = actions.startClock();
    return () => {
      window.removeEventListener("keydown", keys);
      stop();
      clearInterval(id);
    };
  }, []);
  return (
    <main>
      <header className="flex items-center">
        <h1>
          <Mark />
          mosrvs<span>.com</span>
        </h1>
        <div className="owner">Maurice Moe</div>
        <button
          className="key ml-auto"
          onClick={() => actions.toggleConsole(true)}
          aria-label="Command console"
        >
          <Terminal size={18} />
          <span>Console</span>
          <kbd>⌘ K</kbd>
        </button>
        <a href={CONNECT} className="connect">
          Connect <ArrowUpRight size={17} />
        </a>
      </header>
      <Hardware />
      <section aria-label="Service rack">
        <div className="rackHead flex items-center">
          <h2>Service rack</h2>
          <span className="count">08</span>
          <div className="vents" />
          <Uptime />
        </div>
        <div className="rack">
          {BAYS.map((b, i) => {
            const expanded = drawer === i,
              toggle = () => {
                open(expanded ? -1 : i);
                click(!expanded);
              };
            const p = s.probes[b.id],
              on = audible(s, i);
            return (
              <article
                className={"plate " + (s.sweep === i ? "sweeping" : "")}
                key={b.id}
                data-step={i}
              >
                <div className="row">
                  <i className="bolt" />
                  <button
                    aria-expanded={expanded}
                    onClick={toggle}
                    className="identity"
                  >
                    <span className="num">0{i + 1}</span>
                    <Icon i={i} />
                    <span className="description">
                      <strong>
                        {b.name}
                        {!i && <small>Flagship</small>}
                      </strong>
                      <span>{tags[i]}</span>
                    </span>
                  </button>
                  <Spark i={i} on={on} />
                  <div
                    className="status"
                    title={
                      b.name +
                      " · " +
                      (p?.ok ? p.ms + " ms" : "Reachability unconfirmed")
                    }
                  >
                    <i className={"led " + (p?.ok ? "" : "waiting")} />
                    {p?.ok ? "Online" : s.probing ? "Check" : "Unknown"}
                  </div>
                  <button
                    className="power"
                    role="switch"
                    aria-checked={s.power[i]}
                    title="Toggle local signal"
                    aria-label={"Power " + b.name}
                    onClick={() => actions.togglePower(i)}
                  >
                    <i className="switch" />
                  </button>
                  <a
                    className={"key launch " + (!i ? "accent" : "")}
                    aria-label={"Launch " + b.name}
                    href={b.links[0].href}
                    target={i ? "_blank" : undefined}
                    rel="noopener noreferrer"
                  >
                    <span>Launch</span>
                    <ArrowUpRight size={17} />
                  </a>
                  <button
                    className="expand"
                    aria-expanded={expanded}
                    aria-label={"Details for " + b.name}
                    onClick={toggle}
                  >
                    <ChevronDown size={19} />
                  </button>
                  <i className="bolt" />
                </div>
                {expanded && (
                  <div className="drawer">
                    <div>
                      <p>{b.blurb}</p>
                      {b.id === "lab" && <p>{b.parts.join(" · ")}</p>}
                      <div className="links">
                        {b.links.map((l) => (
                          <a
                            key={l.href}
                            href={l.href}
                            target={
                              l.href.startsWith("/") ? undefined : "_blank"
                            }
                            rel="noopener noreferrer"
                          >
                            {l.label} <ArrowUpRight size={15} />
                          </a>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="readout">
                        {b.host} · {p?.ok ? p.ms + " ms" : "Probe unconfirmed"}{" "}
                        {!i && s.release}
                      </div>
                      <div className="patch flex flex-wrap items-center gap-2">
                        <button
                          className="key"
                          aria-pressed={s.solo === i}
                          onClick={() => actions.toggleSolo(i)}
                        >
                          Solo
                        </button>
                        <label>
                          Patch{" "}
                          <select
                            value={s.patch[i] ?? ""}
                            onChange={(e) =>
                              actions.patchBay(
                                i,
                                DESTS.find((d) => d.id === e.target.value)
                                  ?.id ?? null,
                              )
                            }
                          >
                            <option value="">Off</option>
                            {DESTS.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
      <footer className="flex items-center flex-wrap gap-3">
        <span>MOSRVS // RACK REV 02 · BUILT WITH GPT-6.3 ASTRA</span>
        <button
          className="key ml-auto"
          disabled={s.busy}
          onClick={actions.patchAll}
        >
          Patch all
        </button>
        <a href={CONNECT}>
          Contact <ArrowUpRight size={15} />
        </a>
      </footer>
      {s.console && <Console />}
      <div role="status" className="toast">
        {s.message}
      </div>
    </main>
  );
}

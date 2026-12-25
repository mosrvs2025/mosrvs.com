import { useRef } from "react";
import { AudioLines, Sun, Volume2 } from "lucide-react";
import { CLOCKS, useDeck } from "@/lib/store";
import {
  setClock,
  setGain,
  testRack,
  toggleAudio,
  toggleLamp,
} from "@/lib/actions";
import Scope from "./Scope";

function Dial({ clock = false }: { clock?: boolean }) {
  const value = useDeck((s) => (clock ? s.clock : s.gain));
  const max = clock ? 7 : 10,
    change = clock ? setClock : setGain;
  const start = useRef({ x: 0, y: 0, value: 0, moved: false });
  const label = clock ? "Clock" : "Gain";
  const update = (v: number) => {
    const next = Math.max(0, Math.min(max, v));
    if (next !== value) change(next);
  };
  return (
    <div className="dial">
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={clock ? CLOCKS[value] + " BPM" : String(value)}
        onKeyDown={(e) => {
          if (e.key === "Home") update(0);
          if (e.key === "End") update(max);
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            update(
              value + (["ArrowUp", "ArrowRight"].includes(e.key) ? 1 : -1),
            );
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY, value, moved: false };
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const b = start.current,
            diff = e.clientX - b.x + b.y - e.clientY;
          if (Math.abs(diff) > 4) b.moved = true;
          update(b.value + Math.round(diff / 10));
        }}
        onPointerUp={(e) => {
          if (!start.current.moved) {
            const r = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2,
              y = e.clientY - r.top - r.height / 2;
            update(
              Math.hypot(x, y) < 12
                ? (value + 1) % (max + 1)
                : Math.round(
                    (((Math.atan2(x, -y) * 180) / Math.PI + 135) * max) / 270,
                  ),
            );
          }
        }}
      >
        {Array.from({ length: 31 }, (_, i) => (
          <i
            key={i}
            style={{ transform: "rotate(" + (i * 9 - 135) + "deg)" }}
          />
        ))}
        <div className="knob">
          <span
            style={{
              transform: "rotate(" + ((270 * value) / max - 135) + "deg)",
            }}
          />
        </div>
      </div>
      <div>
        {label} <b>{clock ? CLOCKS[value] + " BPM" : value}</b>
      </div>
    </div>
  );
}

export default function Hardware() {
  const { lamp, audio, busy } = useDeck((s) => s);
  return (
    <section className="hardware plate" aria-label="Control deck">
      <i className="bolt" />
      <i className="bolt" />
      <i className="bolt" />
      <i className="bolt" />
      <Scope />
      <div className="controls">
        <div className="topline">
          <Dial />
          <Dial clock />
          <div className="speaker" aria-hidden />
        </div>
        <div className="switches">
          <button role="switch" aria-checked={audio} onClick={toggleAudio}>
            <span>
              <Volume2 size={15} /> Audio
            </span>
            <i className="switch" />
          </button>
          <button
            role="switch"
            id="bulb"
            aria-checked={lamp}
            onClick={toggleLamp}
          >
            <span>
              <Sun size={15} /> Lamp
            </span>
            <i className="switch" />
          </button>
          <button className="key accent" disabled={busy} onClick={testRack}>
            <AudioLines size={17} />
            {busy ? "Busy" : "Test rack"}
          </button>
        </div>
      </div>
    </section>
  );
}

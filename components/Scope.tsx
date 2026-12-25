import { useEffect, useRef } from "react";
import { Activity, ChartNoAxesColumn, Orbit } from "lucide-react";
import { audible, CLOCKS, get, live, useDeck } from "@/lib/store";
import { harmonics, program } from "@/lib/signal";
import { calm, setMode, strike } from "@/lib/actions";

const modes = ["wave", "bars", "orbit"] as const;
export default function Scope() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useDeck((s) => s);
  const count = s.power.filter((_, i) => audible(s, i)).length;
  const load = Math.round(
    s.patch.reduce(
      (n, p, i) => n + (audible(s, i) ? (p === "mix" ? 1 : 1.3) : 0),
      0,
    ) *
      (3 + s.gain * 0.56),
  );
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!;
    let w = 0,
      h = 0,
      raf = 0,
      t = 0,
      prev = 0;
    const resize = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      const r = Math.min(2, devicePixelRatio);
      el.width = w * r;
      el.height = h * r;
      ctx.scale(r, r);
    });
    resize.observe(el);
    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      if (!w || now - prev < (calm() ? 120 : 16)) return;
      const state = get(),
        dt = Math.min(0.06, (now - prev) * 0.001);
      prev = now;
      if (!calm())
        t += ((dt * CLOCKS[state.clock]) / 96) * (state.over ? 5 : 1);
      live.key.level *= 0.94;
      live.env.forEach((e, i) => (live.env[i] = e * 0.94));
      const f = program(state, t);
      ctx.clearRect(0, 0, w, h);
      const n = state.power.filter((_, i) => audible(state, i)).length;
      const a =
        Math.min(1.1, (n ? 0.45 + n * 0.069 : 0) + live.key.level) *
        (0.38 + state.gain * 0.097);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#a4997838";
      ctx.beginPath();
      for (let x = 0; x < w; x += 6) {
        const d = x % 30 === 0 ? 4 : 2;
        ctx.moveTo(x + 0.5, h / 2 - d);
        ctx.lineTo(x + 0.5, h / 2 + d);
      }
      ctx.stroke();
      if (state.mode === "bars") {
        const bars = harmonics(f, 48);
        ctx.fillStyle = "#ff722e";
        bars.forEach((v, i) => {
          const height = Math.max(1, Math.min(h, h * Math.sqrt(v) * 1.25));
          ctx.fillRect((i * w) / 48, h - height, w / 48 - 2, height);
        });
        return;
      }
      const samples = Array.from({ length: Math.ceil(w / 2) + 1 }, (_, j) =>
        f((j * 2) / w),
      );
      const sin = Math.sin;
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k <= 26; k++) {
        const p = k / 26;
        ctx.beginPath();
        ctx.lineWidth = k === 0 ? 1.9 : 1;
        ctx.strokeStyle =
          k === 0
            ? "#ff8236"
            : k === 26
              ? "#ec4a0c"
              : "rgba(248,70,9," + (0.4 - p * 0.19) + ")";
        if (k === 0) {
          ctx.shadowColor = "#ff5500";
          ctx.shadowBlur = 8;
        }
        for (let j = 0; j < samples.length; j++) {
          const u = (j * 2) / w,
            x = u * w;
          const ph = u * 21 - t * 1.5 + p * 2.8 + samples[j] * 0.38;
          const env = 0.63 + 0.32 * sin(u * 12 + t * 0.72 + p * 3);
          let y =
            h / 2 +
            h *
              0.45 *
              (a * env * sin(ph + 0.48 * sin(9 * u + t + p * 3)) +
                0.22 * samples[j]);
          let xx = x;
          if (state.mode === "orbit") {
            xx = w / 2 + h * 0.78 * a * sin(u * 6.283 + t + p);
            y =
              h / 2 + h * 0.44 * a * sin(u * 12.566 + t * 1.2 + p + samples[j]);
          }
          if (j === 0) ctx.moveTo(xx, y);
          else ctx.lineTo(xx, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        if (!a) break;
      }
      ctx.globalCompositeOperation = "source-over";
    }
    raf = requestAnimationFrame(draw);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="screen">
      <div className="flex justify-between items-center">
        <span className="inline-flex items-center gap-2">
          <i className="led" />
          Signal monitor
        </span>
        <div className="modes">
          {[Activity, ChartNoAxesColumn, Orbit].map((Icon, i) => (
            <button
              key={i}
              aria-label={modes[i] + " display"}
              aria-pressed={s.mode === modes[i]}
              onClick={() => setMode(modes[i])}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
      </div>
      <canvas
        ref={canvas}
        aria-label="Play signal. Press keys 1 through 6 or tap the trace."
        onPointerDown={(e) =>
          strike(
            Math.min(
              5,
              Math.floor(
                (6 * e.nativeEvent.offsetX) / e.currentTarget.clientWidth,
              ),
            ),
          )
        }
      />
      <div className="meter flex items-center gap-2">
        Bus load <b>{load}%</b>
        <span>
          <i style={{ width: load + "%" }} />
        </span>
        <div className="ml-auto">
          Patched <b>{String(count).padStart(2, "0")}/08</b>
        </div>
      </div>
    </div>
  );
}

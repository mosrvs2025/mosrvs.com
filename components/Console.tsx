import { useEffect, useRef, useState } from "react";
import { Terminal, X } from "lucide-react";
import { BAYS } from "@/lib/bays";
import { audible, get } from "@/lib/store";
import * as a from "@/lib/actions";
import { click } from "@/lib/sound";

const commands = [
  "help",
  "status",
  ...BAYS.map((b) => "open " + b.id),
  "lamp",
  "audio",
  "test rack",
  "patch all",
  "unpatch all",
  "overclock",
  "connect",
];
export default function Console() {
  const modal = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [result, show] = useState("");
  const [selected, select] = useState(0);
  useEffect(() => {
    modal.current?.showModal();
  }, []);
  const q = query.toLowerCase().trim();
  const list = commands.filter((c) => c.includes(q));
  function execute(cmd: string) {
    const close = () => a.toggleConsole(false);
    const bay = BAYS.find((b) => b.aliases.includes(cmd.replace(/^open /, "")));
    if (bay) {
      close();
      a.go(bay.links[0].href);
      return;
    }
    setQuery("");
    select(0);
    const state = get();
    switch (cmd) {
      case "help":
        show(
          "Choose a command below. Drag dials to tune the signal. Play keys 1–6 with the console closed. Try typing moe.",
        );
        return;
      case "status":
        show(
          BAYS.map((b, i) => {
            const p = state.probes[b.id];
            return (
              b.name +
              " · " +
              (audible(state, i) ? state.patch[i] : "muted") +
              " · " +
              (p?.ok
                ? p.ms + " ms"
                : state.probing
                  ? "checking"
                  : "unconfirmed")
            );
          }).join("\n"),
        );
        return;
      case "lamp":
        a.toggleLamp();
        break;
      case "audio":
        a.toggleAudio();
        break;
      case "test rack":
        a.testRack();
        break;
      case "patch all":
        a.patchAll();
        break;
      case "unpatch all":
        a.unpatchAll();
        break;
      case "overclock":
        a.overclock();
        break;
      case "connect":
        a.connect();
        break;
      case "moe":
        show("Mo Services. Mo Servers. Mo knobs.\nTry the secret command: jam");
        return;
      case "jam":
        a.toggleRun();
        a.say(get().running ? "Sequencer on · jam to stop" : "Sequencer off");
        break;
      default:
        show("Unknown command. Try help.");
        return;
    }
    close();
  }
  return (
    <dialog
      ref={modal}
      aria-label="Command console"
      onCancel={() => a.toggleConsole(false)}
      onClick={(e) => {
        if (e.target === modal.current) a.toggleConsole(false);
      }}
    >
      <div className="terminal">
        <form
          className="flex items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            execute(list[selected] || q);
          }}
        >
          <Terminal size={21} />
          <input
            autoFocus
            autoComplete="off"
            aria-label="Command"
            placeholder="Type a command…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              select(0);
              show("");
              click();
            }}
            onKeyDown={(e) => {
              if (list.length && ["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const index =
                  (selected + list.length + (e.key === "ArrowDown" ? 1 : -1)) %
                  list.length;
                select(index);
                modal.current
                  ?.querySelectorAll("li")
                  [index].scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button
            type="button"
            aria-label="Close"
            onClick={() => a.toggleConsole(false)}
          >
            <X />
          </button>
        </form>
        {result && <pre>{result}</pre>}
        <ul>
          {list.map((cmd, i) => (
            <li key={cmd}>
              <button
                className={selected === i ? "selected" : ""}
                onClick={() => execute(cmd)}
              >
                {cmd}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

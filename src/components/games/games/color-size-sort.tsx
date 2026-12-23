"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { binForToy, chuteSeconds, sortBins, theToy, TOY_COLORS, toyName, toyRun, type Toy } from "@/lib/games/early";
import "./new-games.css";
import "./fix-color-size-sort.css";

export function ToyPicture({ toy }: { toy: Toy }) {
  const c = TOY_COLORS[toy.color];
  const s = { fill: c.hex, stroke: c.dark, strokeWidth: 3 };
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {toy.kind === "ball" && (<g><circle cx="32" cy="32" r="26" {...s} /><path d="M8 28q24 10 48 0" stroke="#fff" strokeWidth="5" fill="none" opacity=".8" /></g>)}
      {toy.kind === "star" && <path d="m32 4 8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2Z" {...s} strokeLinejoin="round" />}
      {toy.kind === "heart" && <path d="M32 56 8 32a13 13 0 0 1 24-16 13 13 0 0 1 24 16Z" {...s} strokeLinejoin="round" />}
      {toy.kind === "balloon" && (<g><path d="M32 46v16" stroke="#5b5275" strokeWidth="2" /><ellipse cx="32" cy="24" rx="19" ry="22" {...s} /><path d="M29 46h6l-3-4Z" fill={c.dark} /><ellipse cx="25" cy="15" rx="4" ry="6" fill="#fff" opacity=".55" /></g>)}
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const bins = sortBins(api.level);
  // Every toy of the level once, shuffled: the same toy never slides down twice in a run.
  const [run] = useState<Toy[]>(() => toyRun(api.level, Math.random));
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const done = useRef(0);
  const busy = useRef(false);
  const [fly, setFly] = useState<{ bin: number; ok: boolean } | null>(null);
  const [n, setN] = useState(0);
  const toy = run[n % run.length];
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const binX = (i: number) => ((bins.length - i - 0.5) / bins.length) * 100; // first basket on the right

  function next() {
    done.current += 1;
    busy.current = false;
    posRef.current = 0;
    setPos(0);
    setFly(null);
    setN((k) => k + 1);
  }

  useLoop((dt) => {
    if (busy.current) return;
    posRef.current += (dt / chuteSeconds(api.level, done.current)) * 100;
    setPos(posRef.current);
    if (posRef.current >= 100) {
      busy.current = true;
      const right = binForToy(api.level, toy);
      setFly({ bin: right, ok: false });
      api.miss(theToy(toy) + " נפל. הוא שייך לסל: " + bins[right].label + ".");
      timer.current = window.setTimeout(next, 800);
    }
  }, !api.paused);

  function drop(i: number) {
    if (api.paused || busy.current || i >= bins.length) return;
    busy.current = true;
    const right = binForToy(api.level, toy);
    setFly({ bin: i, ok: i === right });
    if (i === right) {
      api.sfx("pop");
      api.hit(10 + Math.round((100 - posRef.current) / 10), { x: binX(i), y: 72 });
      timer.current = window.setTimeout(() => { api.roundDone(); next(); }, api.reducedMotion ? 250 : 520);
    } else {
      api.miss("זה " + toyName(toy) + ". הוא שייך לסל: " + bins[right].label + ".");
      timer.current = window.setTimeout(next, 800);
    }
  }
  useKeys((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= bins.length) { e.preventDefault(); drop(k - 1); }
    if (bins.length === 2 && e.key === "ArrowRight") { e.preventDefault(); drop(0); }
    if (bins.length === 2 && e.key === "ArrowLeft") { e.preventDefault(); drop(1); }
  }, !api.paused);

  const rule = api.level === 0 ? "לפי הצבע" : api.level === 1 ? "לפי הגודל" : "לפי הצבע וגם לפי הגודל";
  return (
    <div className="cs">
      <p className="ag-prompt">ממיינים {rule}</p>
      <div className="ag-field cs-room">
        <div className="cs-chute" aria-hidden="true" />
        <div
          key={n}
          className={"cs-toy" + (toy.big ? " is-big" : "") + (fly ? (fly.ok ? " is-ok" : " is-bad") : "")}
          style={fly ? { left: binX(fly.bin) + "%", top: "86%" } : { left: "50%", top: 8 + pos * 0.62 + "%" }}
          role="img"
          aria-label={toyName(toy)}
        >
          <ToyPicture toy={toy} />
        </div>
      </div>
      <div className="cs-bins" style={{ gridTemplateColumns: `repeat(${bins.length}, 1fr)` }} role="group" aria-label="סלים">
        {bins.map((b, i) => (
          <button key={b.label} type="button" className={"cs-bin" + (fly?.bin === i ? (fly.ok ? " is-right" : " is-wrong") : "")} onClick={() => drop(i)} aria-label={"סל " + b.label + " (מקש " + (i + 1) + ")"}>
            <svg viewBox="0 0 80 50" aria-hidden="true">
              <path d="M6 10h68l-8 36H14Z" fill={b.color ? TOY_COLORS[b.color].hex : "#c48a4a"} stroke="#5b3b1a" strokeWidth="3" />
              <path d="M10 22h60M12 34h56" stroke="#fff" strokeOpacity=".45" strokeWidth="3" />
              {b.big !== undefined && (b.big ? <circle cx="40" cy="28" r="13" fill="#fff" stroke="#231942" strokeWidth="2" /> : <circle cx="40" cy="28" r="6" fill="#fff" stroke="#231942" strokeWidth="2" />)}
            </svg>
            <span>{b.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "color-size-sort",
  title: "מיון צבעים וגדלים",
  howTo: "צעצועים מחליקים במגלשה. שלחו כל צעצוע לסל הנכון לפני שהוא נופל: לפי הצבע, לפי הגודל, ובסוף לפי שניהם.",
  controls: "הקישו על הסל. במקלדת: מקשי המספרים 1–4, או חץ ימינה ושמאלה כשיש שני סלים.",
  levels: [
    { name: "קל", hint: "אדום או כחול" },
    { name: "בינוני", hint: "גדול או קטן, בכל הצבעים" },
    { name: "מאתגר", hint: "ארבעה סלים: צבע וגם גודל" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "צעצוע",
  theme: ["#ff5fa2", "#ffc531"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { useCountdown, useKeys } from "../engine/hooks";
import { BUS_SEATS, busFact, busRun, busSeconds, busSolutions, busWhy, checkBus, leftOutText, rabbitsText, type BusRound } from "@/lib/games/ten-bus";
import "./games.css";
import "./fix-ten-bus.css";

const ROUNDS = 8;

type Phase = "arrive" | "board" | "full" | "leave";

function Bus({ seated, boarded, phase }: { seated: number; boarded: number; phase: Phase }) {
  const seats = Array.from({ length: BUS_SEATS }, (_, i) => (i < seated ? "cat" : i < seated + boarded ? "rabbit" : "empty"));
  const outside = Math.max(0, seated + boarded - BUS_SEATS);
  return (
    <svg viewBox="0 0 340 170" className={"tb-bus is-" + phase} role="img" aria-label={"באוטובוס יושבים " + Math.min(BUS_SEATS, seated + boarded) + " מתוך 10"}>
      <rect x="20" y="20" width="290" height="110" rx="18" fill="#ffc531" stroke="#d99a00" strokeWidth="4" />
      <rect x="276" y="34" width="26" height="60" rx="6" fill="#cfe9ff" />
      <rect x="20" y="104" width="290" height="10" fill="#ff8a3d" />
      {seats.map((s, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const x = 40 + col * 46, y = 34 + row * 36;
        return (
          <g key={i} transform={`translate(${x} ${y})`} className={s === "rabbit" ? "tb-new" : ""} style={{ animationDelay: (i - seated) * 0.07 + "s" }}>
            <rect width="40" height="30" rx="6" fill={s === "empty" ? "#cfe9ff" : "#eaf6ff"} />
            {s === "cat" && (<g><path d="M10 12 13 3l5 6M30 12l-3-9-5 6" fill="#ff8a3d" /><circle cx="20" cy="17" r="10" fill="#ff8a3d" /><circle cx="16.5" cy="15" r="1.6" fill="#231942" /><circle cx="23.5" cy="15" r="1.6" fill="#231942" /></g>)}
            {s === "rabbit" && (<g><ellipse cx="15" cy="5" rx="3" ry="7" fill="#f1f1f7" stroke="#9a95b5" /><ellipse cx="25" cy="5" rx="3" ry="7" fill="#f1f1f7" stroke="#9a95b5" /><circle cx="20" cy="18" r="9.5" fill="#f1f1f7" stroke="#9a95b5" /><circle cx="17" cy="16" r="1.5" fill="#231942" /><circle cx="23" cy="16" r="1.5" fill="#231942" /></g>)}
          </g>
        );
      })}
      <circle cx="80" cy="132" r="18" fill="#231942" /><circle cx="80" cy="132" r="7" fill="#9a95b5" />
      <circle cx="255" cy="132" r="18" fill="#231942" /><circle cx="255" cy="132" r="7" fill="#9a95b5" />
      {outside > 0 && (
        <text x="170" y="162" textAnchor="middle" fontSize="15" fontWeight="800" fill="#c2185b">{leftOutText(outside)}</text>
      )}
    </svg>
  );
}

function Group({ n }: { n: number }) {
  return (
    <span className="tb-group" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} />)}
    </span>
  );
}

function Play({ api }: PlayProps) {
  // The buses of the run are dealt in advance, so the same bus does not come twice. A bus that left empty adds one.
  const [run] = useState<BusRound[]>(() => busRun(api.level, Math.random, ROUNDS + 4));
  const [step, setStep] = useState(0);
  const r = run[step % run.length];
  const [chosen, setChosen] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("arrive");
  const [wrong, setWrong] = useState<number[]>([]);
  const [busKey, setBusKey] = useState(0);
  const boarded = phase === "full" || phase === "leave" || wrong.length ? chosen.reduce((s, i) => s + r.groups[i], 0) : 0;

  useEffect(() => {
    if (phase !== "arrive") return;
    const t = window.setTimeout(() => setPhase("board"), api.reducedMotion ? 50 : 650);
    return () => window.clearTimeout(t);
  }, [phase, api.reducedMotion]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  function nextBus() {
    setStep((n) => n + 1);
    setChosen([]);
    setWrong([]);
    setPhase("arrive");
    setBusKey((k) => k + 1);
  }

  const left = useCountdown(busSeconds(api.level), phase === "board" && !api.paused, () => {
    const answer = busSolutions(r)[0].map((i) => r.groups[i]);
    const why = "האוטובוס יצא לא מלא. " + busFact(r.seated, answer) + ".";
    api.miss(why);
    // The bus drives off, and the next one comes only when the explanation has left the screen.
    setChosen([]);
    setPhase("leave");
    later(nextBus, toastMs(why) + 100);
  }, busKey);

  function choose(i: number) {
    if (phase !== "board" || api.paused || wrong.length) return;
    if (chosen.includes(i)) { setChosen(chosen.filter((c) => c !== i)); return; }
    const next = [...chosen, i];
    api.sfx("tap");
    setChosen(next);
    if (next.length < r.pick) return;
    const result = checkBus(r.seated, next.map((c) => r.groups[c]));
    if (result === "full") {
      setPhase("full");
      api.hit(10 + Math.round(left), { x: 50, y: 30 });
      // The number fact is short and belongs to this bus: the next bus comes only after the banner is gone.
      const fact = busFact(r.seated, next.map((c) => r.groups[c]));
      api.announce(fact);
      later(() => setPhase("leave"), toastMs(fact) - 800);
      later(() => { api.roundDone(); nextBus(); }, toastMs(fact) + 100);
    } else {
      const total = r.seated + next.reduce((s, c) => s + r.groups[c], 0);
      setWrong(next);
      api.miss(busWhy(result, Math.abs(BUS_SEATS - total)));
      later(() => { setWrong([]); setChosen([]); }, 1100);
    }
  }

  useKeys((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= r.groups.length) { e.preventDefault(); choose(n - 1); }
  }, !api.paused);

  return (
    <div className="tb">
      <p className="ag-prompt">
        {r.pick === 2 ? "בחרו שתי קבוצות ארנבים שימלאו את האוטובוס בדיוק" : "איזו קבוצת ארנבים תמלא את האוטובוס בדיוק?"}
      </p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / busSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="tb-road">
        <Bus key={busKey} seated={r.seated} boarded={boarded} phase={phase} />
      </div>
      {/* From the medium level the child counts the cats on the bus; the number is not printed. */}
      <p className="tb-count">{api.level === 0 ? <>יושבים {r.seated} חתולים · מקומות ריקים: ?</> : "ספרו: כמה מושבים ריקים באוטובוס?"}</p>
      <div className={"ag-choices tb-choices" + (r.groups.length === 4 ? " tb-four" : "")} role="group" aria-label="קבוצות בתחנה">
        {r.groups.map((g, i) => (
          <button
            key={busKey + "-" + i}
            type="button"
            className={"ag-choice tb-choice" + (chosen.includes(i) ? (wrong.includes(i) ? " is-wrong" : phase === "full" || phase === "leave" ? " is-right" : " is-picked") : "")}
            aria-pressed={chosen.includes(i)}
            aria-label={"קבוצה של " + rabbitsText(g)}
            onClick={() => choose(i)}
          >
            <Group n={g} />
            <b>{g}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "ten-bus",
  title: "אוטובוס העשר",
  howTo: "בכל אוטובוס יש 10 מושבים. כמה חתולים כבר יושבים? שלחו לאוטובוס את קבוצת הארנבים שתמלא אותו בדיוק, לפני שייגמר הזמן.",
  controls: "הקישו על קבוצה, או לחצו על המקשים 1–4.",
  levels: [
    { name: "קל", hint: "יושבים 5 עד 9, חסרים מעט" },
    { name: "בינוני", hint: "כל השלמה ל־10, סופרים לבד, פחות זמן" },
    { name: "מאתגר", hint: "צריך שתי קבוצות יחד" },
  ],
  lives: 3,
  rounds: () => ROUNDS,
  roundLabel: "אוטובוס",
  theme: ["#ff8a3d", "#ffc531"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { barConfirm, confirmBarred, PLACE_NAMES, placeSeconds, placeTask, placeValue, WRONG_HOLD_MS, type ConfirmBar, type PlaceTask } from "@/lib/games/measures";
import "./new-games.css";
import "./fix-place-value-factory.css";

const COLORS = ["#ffc531", "#35b8ff", "#2fbf5f", "#ff5fa2"];

/** A unit cube, a rod of ten, a flat of a hundred or a big cube of a thousand. */
function Block({ place }: { place: number }) {
  const c = COLORS[place];
  if (place === 0) return <svg viewBox="0 0 10 10" className="pv-b pv-b0" aria-hidden="true"><rect x=".5" y=".5" width="9" height="9" fill={c} stroke="#231942" /></svg>;
  if (place === 1)
    return (
      <svg viewBox="0 0 10 100" className="pv-b pv-b1" aria-hidden="true">
        <rect x=".5" y=".5" width="9" height="99" fill={c} stroke="#231942" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" x2="10" y1={(i + 1) * 10} y2={(i + 1) * 10} stroke="#231942" strokeWidth=".6" />)}
      </svg>
    );
  if (place === 2)
    return (
      <svg viewBox="0 0 100 100" className="pv-b pv-b2" aria-hidden="true">
        <rect x="1" y="1" width="98" height="98" fill={c} stroke="#231942" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => <g key={i} stroke="#231942" strokeWidth=".8"><line x1="0" x2="100" y1={(i + 1) * 10} y2={(i + 1) * 10} /><line y1="0" y2="100" x1={(i + 1) * 10} x2={(i + 1) * 10} /></g>)}
      </svg>
    );
  return (
    <svg viewBox="0 0 100 100" className="pv-b pv-b3" aria-hidden="true">
      <path d="M10 30 40 10h50L60 30Z" fill="#ff8fc0" stroke="#231942" strokeWidth="2" />
      <path d="M60 30 90 10v60L60 90Z" fill="#c2185b" stroke="#231942" strokeWidth="2" />
      <rect x="10" y="30" width="50" height="60" fill={c} stroke="#231942" strokeWidth="2" />
      <path d="M10 50h50M10 70h50M27 30v60M43 30v60" stroke="#231942" strokeWidth="1" />
    </svg>
  );
}

/** A button that repeats while it is held down, so nine blocks do not need nine taps. */
function HoldButton({ onStep, className, label, children }: { onStep: () => void; className: string; label: string; children: React.ReactNode }) {
  const step = useRef(onStep);
  step.current = onStep;
  const timer = useRef<number | undefined>(undefined);
  const stop = () => { window.clearTimeout(timer.current); window.clearInterval(timer.current); timer.current = undefined; };
  useEffect(() => stop, []);
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onPointerDown={(e) => {
        if (e.button > 0) return;
        stop();
        step.current();
        timer.current = window.setTimeout(() => { timer.current = window.setInterval(() => step.current(), 150); }, 450);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      // Keyboard and assistive activation arrive as a click without a pointer press (detail 0).
      onClick={(e) => { if (e.detail === 0) step.current(); }}
    >
      {children}
    </button>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [task, setTask] = useState<PlaceTask>(() => placeTask(api.level, Math.random));
  const [counts, setCounts] = useState<number[]>(() => Array(task.places).fill(0));
  const [sel, setSel] = useState(0);
  const [truck, setTruck] = useState(false);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const secs = placeSeconds(api.level);
  const built = placeValue(counts);
  const num = (n: number) => n.toLocaleString("en-US");
  const answerKey = counts.join(",");
  // A wrong answer cannot be confirmed again: the button sleeps for a second and until the answer is changed.
  const [bar, setBar] = useState<ConfirmBar | null>(null);
  const [, wake] = useState(0);
  const barred = confirmBarred(bar, answerKey, Date.now());
  const sleep = () => { setBar(barConfirm(answerKey, Date.now())); later(() => wake((n) => n + 1), WRONG_HOLD_MS + 30); };

  function next() {
    used.current.add(String(task.target));
    setTask(placeTask(api.level, Math.random, task.target, used.current));
    setCounts(Array(task.places).fill(0));
    setTruck(false);
    setBar(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    const why = "הזמן עבר. המספר היה " + num(task.target);
    api.miss(why);
    later(next, toastMs(why) + 300);
  }, key);

  function change(place: number, d: number) {
    if (api.paused || lock.current || place >= task.places) return;
    setSel(place);
    setCounts((c) => c.map((v, i) => (i === place ? Math.max(0, Math.min(9, v + d)) : v)));
    api.sfx("tap");
  }
  function ship() {
    if (api.paused || lock.current || confirmBarred(bar, answerKey, Date.now())) return;
    if (built === task.target) {
      lock.current = true;
      setTruck(true);
      api.hit(10 + Math.round(left / 4), { x: 50, y: 42 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1000);
    } else {
      sleep();
      api.miss("בניתם " + num(built) + ", וצריך " + num(task.target));
    }
  }
  useKeys((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= task.places) { e.preventDefault(); change(n - 1, 1); return; }
    const d = keyDir(e);
    if (d === "left") { e.preventDefault(); setSel((s) => Math.min(task.places - 1, s + 1)); }
    if (d === "right") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    if (d === "up") { e.preventDefault(); change(sel, 1); }
    if (d === "down" || e.key === "Backspace") { e.preventDefault(); change(sel, -1); }
    if (e.key === "Enter" || e.key === " ") {
      // Enter on a focused + or − button presses that button; anywhere else it sends the truck.
      if ((e.target as HTMLElement | null)?.closest?.(".pv-btn")) return;
      e.preventDefault();
      ship();
    }
  }, !api.paused);

  const places = Array.from({ length: task.places }, (_, i) => task.places - 1 - i); // thousands … ones, left to right
  return (
    <div className={"pv pv-places" + task.places}>
      <p className="ag-prompt pv-ask">
        <span>בנו את המספר</span>{" "}
        {task.form === "words" ? <b className="pv-target">{task.prompt}</b> : <b dir="ltr" className="pv-target">{task.prompt}</b>}
      </p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="pv-floor" dir="ltr">
        {places.map((p) => (
          <div key={p} className={"pv-col" + (sel === p ? " is-sel" : "")}>
            <span className="pv-name" dir="rtl">{PLACE_NAMES[p]}</span>
            <div className={"pv-stack pv-stack" + p} aria-hidden="true">
              {Array.from({ length: counts[p] }, (_, i) => <Block key={i} place={p} />)}
            </div>
            <HoldButton className="pv-btn is-add" onStep={() => change(p, 1)} label={"הוסיפו ל" + PLACE_NAMES[p] + " (מקש " + (p + 1) + ")"}>+</HoldButton>
            <span className="pv-digit" aria-label={PLACE_NAMES[p] + ": " + counts[p]}>{counts[p]}</span>
            <HoldButton className="pv-btn" onStep={() => change(p, -1)} label={"הורידו מה" + PLACE_NAMES[p]}>−</HoldButton>
          </div>
        ))}
      </div>
      <div className="pv-out">
        {/* The running total is a scaffold for the easy level only; later the child checks the columns alone. */}
        {api.level === 0 && <span className="pv-built" aria-live="polite">בניתם: <b dir="ltr">{num(built)}</b></span>}
        <button type="button" className="arcade-start pv-ship" onClick={ship} disabled={barred} data-testid="pv-ship">שלחו במשאית</button>
        <svg className={"pv-truck" + (truck ? " is-go" : "")} viewBox="0 0 80 40" aria-hidden="true">
          <rect x="2" y="8" width="48" height="22" rx="3" fill="#ff8a3d" /><path d="M50 14h16l10 10v6H50Z" fill="#7c3aed" />
          <circle cx="16" cy="32" r="6" fill="#231942" /><circle cx="62" cy="32" r="6" fill="#231942" />
        </svg>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "place-value-factory",
  title: "מפעל המספרים",
  howTo: "המפעל צריך לשלוח מספר, והוא כתוב במילים או כתרגיל חיבור. בנו אותו מקוביות: יחידות, מוטות של עשר, לוחות של מאה וקוביות של אלף, ושלחו במשאית לפני שהזמן נגמר.",
  controls: "הקישו על + ו־−, או החזיקו אותם לחוצים כדי להוסיף מהר. במקלדת: חצים לבחירת עמודה, למעלה ולמטה להוספה ולהורדה, Enter לשליחה. המקשים 1–4 מוסיפים יחידות, עשרות, מאות ואלפים.",
  levels: [
    { name: "קל", hint: "עשרות ויחידות, עד 99, במילים או כתרגיל" },
    { name: "בינוני", hint: "מאות, גם עם אפס כמו ארבע מאות וחמש" },
    { name: "מאתגר", hint: "אלפים, והמספר כתוב כתרגיל מעורבב" },
  ],
  lives: 3,
  rounds: (level) => [8, 7, 6][level] ?? 6,
  roundLabel: "משלוח",
  theme: ["#35b8ff", "#7c3aed"],
  Play,
});

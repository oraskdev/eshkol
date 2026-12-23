"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { FLOOR_MAX, FLOOR_MIN, floorKey, floorSeconds, floorTask, floorWhy, ltr, signed, type FloorTask } from "@/lib/games/algebra";
import "./new-games.css";
import "./fix-elevator-negatives.css";

const FLOORS = Array.from({ length: FLOOR_MAX - FLOOR_MIN + 1 }, (_, i) => FLOOR_MAX - i);
const rowOf = (f: number) => FLOOR_MAX - f;

/** Numbers inside a Hebrew sentence, each drawn left to right so "−3" keeps its minus in front. */
const withNumbers = (text: string) => text.split(/(−?\d+)/).map((part, i) => (i % 2 ? <span key={i} dir="ltr">{part}</span> : part));

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [t, setT] = useState<FloorTask>(() => floorTask(api.level, Math.random));
  const [car, setCar] = useState(t.start);
  const [sel, setSel] = useState(t.start);
  const [state, setState] = useState<"wait" | "ok" | "bad">("wait");
  const [reveal, setReveal] = useState(false);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const secs = floorSeconds(api.level);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  /** Scrolls the building so a floor can be seen: to the middle, or just enough to bring it into view. */
  function show(floor: number, how: "center" | "near", smooth = true) {
    const el = box.current;
    if (!el) return;
    const row = el.scrollHeight / FLOORS.length, top = rowOf(floor) * row;
    let to = el.scrollTop;
    if (how === "center") to = top - (el.clientHeight - row) / 2;
    else if (top < el.scrollTop + row) to = top - row;
    else if (top + row > el.scrollTop + el.clientHeight - row) to = top + 2 * row - el.clientHeight;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: to, behavior: smooth && !api.reducedMotion ? "smooth" : "auto" });
    else el.scrollTop = to;
  }
  // Every passenger starts with the lift in the middle of the view.
  useEffect(() => { show(t.start, "center", key > 0); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);

  function next() {
    used.current.add(floorKey(t));
    const n = floorTask(api.level, Math.random, t.answer, used.current);
    setT(n);
    setCar(n.start);
    setSel(n.start);
    setState("wait");
    setReveal(false);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setState("bad");
    setReveal(true);
    setCar(t.answer);
    show(t.answer, "center");
    const why = "הזמן עבר. " + floorWhy(t);
    api.miss(why);
    // The next task waits until the explanation has left the screen: it covers the question.
    later(next, toastMs(why) + 300);
  }, key);

  function pick(floor: number) {
    if (api.paused || lock.current) return;
    api.sfx("tap");
    setSel(floor);
    show(floor, "near");
  }
  function go() {
    if (api.paused || lock.current) return;
    lock.current = true;
    const floor = sel;
    setCar(floor);
    show(floor, "center");
    const ok = floor === t.answer;
    setState(ok ? "ok" : "bad");
    if (ok) {
      api.hit(10 + Math.round(left / 2), { x: 20, y: 34 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1100);
    } else {
      const why = "הגעתם לקומה " + ltr(signed(floor)) + ". " + floorWhy(t);
      api.miss(why);
      // First the lift arrives at the wrong floor, then the right floor lights up.
      later(() => { setReveal(true); show(t.answer, "near"); }, api.reducedMotion ? 200 : 900);
      later(next, toastMs(why) + 300);
    }
  }
  const move = (d: number) => pick(Math.max(FLOOR_MIN, Math.min(FLOOR_MAX, sel + d)));
  useKeys((e) => {
    const d = keyDir(e);
    if (d === "up") { e.preventDefault(); move(1); }
    if (d === "down") { e.preventDefault(); move(-1); }
    if (e.key === "Enter" || e.key === " ") {
      // Enter on a focused floor button chooses that floor; anywhere else it sends the lift.
      if ((e.target as HTMLElement | null)?.closest?.(".en-floor")) return;
      e.preventDefault();
      go();
    }
  }, !api.paused);

  return (
    <div className="en">
      <div className="en-task">
        <p className="ag-prompt">{withNumbers(t.text)}</p>
        {t.expr && <p className="en-expr" dir="ltr">{t.expr} = ?</p>}
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="en-body">
        <div className="en-shaft">
          <div className="en-building" ref={box} role="group" aria-label="קומות הבניין, מ־10 למעלה עד מינוס 10 במרתף. אפשר לגלול">
            <div className="en-floors">
              {FLOORS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={"en-floor" + (f < 0 ? " is-under" : f === 0 ? " is-ground" : "") + (f === sel ? " is-sel" : "") + (reveal && f === t.answer ? " is-answer" : "")}
                  onClick={() => pick(f)}
                  aria-pressed={f === sel}
                  aria-label={"קומה " + signed(f) + (f === 0 ? ", קומת הקרקע" : "")}
                >
                  <span dir="ltr">{signed(f)}</span>
                  {f === 0 && <small>קרקע</small>}
                  {reveal && f === t.answer && <small>לכאן</small>}
                </button>
              ))}
              <span className={"en-car is-" + state} style={{ top: `calc(var(--en-row) * ${rowOf(car)})` }} aria-hidden="true">
                <svg viewBox="0 0 40 40">
                  <rect x="2" y="2" width="36" height="36" rx="4" fill="#ffc531" stroke="#231942" strokeWidth="2.5" />
                  <path d={state === "ok" ? "M6 6h8v28H6zM26 6h8v28h-8z" : "M6 6h14v28H6zM20 6h14v28H20z"} fill="#fff8e0" stroke="#231942" strokeWidth="1.5" />
                  {state === "ok" && <g><circle cx="20" cy="14" r="5" fill="#ffd9b8" /><path d="M13 34q0-12 7-12t7 12Z" fill="#ff5fa2" /></g>}
                </svg>
              </span>
            </div>
          </div>
        </div>
        <div className="en-panel">
          <div className="en-help">
            {api.level === 0 ? <p>מעל 0 עולים. מתחת ל־0 יורדים למרתף.</p> : (
              <>
                <p><span dir="ltr">+ (−3)</span> כמו <span dir="ltr">− 3</span></p>
                <p><span dir="ltr">− (−3)</span> כמו <span dir="ltr">+ 3</span></p>
              </>
            )}
          </div>
          <p className="en-pick">בחרתם קומה</p>
          <span className="en-display" dir="ltr" aria-live="polite">{signed(sel)}</span>
          <button type="button" className="ag-choice" onClick={() => move(1)} aria-label="קומה אחת למעלה">▲</button>
          <button type="button" className="ag-choice" onClick={() => move(-1)} aria-label="קומה אחת למטה">▼</button>
          <button type="button" className="arcade-start en-go" onClick={go} data-testid="en-go">סעו!</button>
        </div>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "elevator-negatives",
  title: "המעלית למרתף",
  howTo: "המעלית נוסעת בין 10 קומות מעל הקרקע ל־10 קומות במרתף, שהן המספרים השליליים. חשבו לאיזו קומה צריך להגיע, בחרו אותה ולחצו סעו.",
  controls: "הקישו על קומה כדי לבחור אותה (אפשר לגלול את הבניין), או בחרו עם ▲ ▼, ואז לחצו סעו. במקלדת: חץ למעלה ולמטה ו־Enter.",
  levels: [
    { name: "קל", hint: "עולים ויורדים קומות" },
    { name: "בינוני", hint: "חיבור וחיסור עם מספרים שליליים" },
    { name: "מאתגר", hint: "חיסור של מספר שלילי וחיבור שלו" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "נוסע",
  theme: ["#35b8ff", "#8b5a2b"],
  Play,
});

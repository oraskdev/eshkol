"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { FLOOR_MAX, FLOOR_MIN, floorSeconds, floorTask, signed, type FloorTask } from "@/lib/games/algebra";
import "./new-games.css";

const FLOORS = Array.from({ length: FLOOR_MAX - FLOOR_MIN + 1 }, (_, i) => FLOOR_MAX - i);
const rowOf = (f: number) => FLOOR_MAX - f;

function Play({ api }: PlayProps) {
  const [t, setT] = useState<FloorTask>(() => floorTask(api.level, Math.random));
  const [car, setCar] = useState(t.start);
  const [sel, setSel] = useState(t.start);
  const [state, setState] = useState<"wait" | "ok" | "bad">("wait");
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const secs = floorSeconds(api.level);

  function next() {
    const n = floorTask(api.level, Math.random, t.answer);
    setT(n);
    setCar(n.start);
    setSel(n.start);
    setState("wait");
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setState("bad");
    setCar(t.answer);
    api.miss("הזמן עבר. התשובה: קומה " + signed(t.answer));
    window.setTimeout(next, 1300);
  }, key);

  function go(floor = sel) {
    if (api.paused || lock.current) return;
    lock.current = true;
    setSel(floor);
    setCar(floor);
    const ok = floor === t.answer;
    setState(ok ? "ok" : "bad");
    if (ok) {
      api.hit(10 + Math.round(left), { x: 30, y: 15 + (rowOf(floor) / FLOORS.length) * 75 });
      window.setTimeout(() => { api.roundDone((t.expr ? t.expr + " = " : "קומה ") + signed(t.answer)); next(); }, api.reducedMotion ? 400 : 1100);
    } else {
      api.miss("הגעתם לקומה " + signed(floor) + ". התשובה: " + signed(t.answer));
      window.setTimeout(next, 1500);
    }
  }
  const move = (d: number) => { if (!lock.current) setSel((s) => Math.max(FLOOR_MIN, Math.min(FLOOR_MAX, s + d))); };
  useKeys((e) => {
    const d = keyDir(e);
    if (d === "up") { e.preventDefault(); move(1); }
    if (d === "down") { e.preventDefault(); move(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
  }, !api.paused);

  return (
    <div className="en">
      <div className="en-task">
        <p className="ag-prompt">{t.text}</p>
        {t.expr && <p className="en-expr" dir="ltr">{t.expr} = ?</p>}
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="en-body">
        <div className="en-building" key={key} role="group" aria-label="קומות הבניין, מ־10 למעלה עד מינוס 10 במרתף">
          {FLOORS.map((f) => (
            <button
              key={f}
              type="button"
              className={"en-floor" + (f < 0 ? " is-under" : f === 0 ? " is-ground" : "") + (f === sel ? " is-sel" : "")}
              onClick={() => go(f)}
              aria-label={"קומה " + signed(f)}
            >
              <span dir="ltr">{f === 0 ? "0" : signed(f)}</span>
            </button>
          ))}
          <span className={"en-car is-" + state} style={{ top: (rowOf(car) / FLOORS.length) * 100 + "%" }} aria-hidden="true">
            <svg viewBox="0 0 40 40">
              <rect x="2" y="2" width="36" height="36" rx="4" fill="#ffc531" stroke="#231942" strokeWidth="2.5" />
              <path d={state === "ok" ? "M6 6h8v28H6zM26 6h8v28h-8z" : "M6 6h14v28H6zM20 6h14v28H20z"} fill="#fff8e0" stroke="#231942" strokeWidth="1.5" />
              {state === "ok" && <g><circle cx="20" cy="14" r="5" fill="#ffd9b8" /><path d="M13 34q0-12 7-12t7 12Z" fill="#ff5fa2" /></g>}
            </svg>
          </span>
        </div>
        <div className="en-panel">
          <button type="button" className="ag-choice" onClick={() => move(1)} aria-label="קומה אחת למעלה">▲</button>
          <span className="en-display" dir="ltr" aria-live="polite">{signed(sel)}</span>
          <button type="button" className="ag-choice" onClick={() => move(-1)} aria-label="קומה אחת למטה">▼</button>
          <button type="button" className="arcade-start" onClick={() => go()} data-testid="en-go">סעו!</button>
          <p className="en-help">{api.level === 2 ? "חיסור של מספר שלילי הוא כמו חיבור: 2 − (−3) = 2 + 3" : "מעל 0 עולים, מתחת ל־0 יורדים למרתף"}</p>
        </div>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "elevator-negatives",
  title: "המעלית למרתף",
  howTo: "המעלית נוסעת בין 10 קומות מעל הקרקע ל־10 קומות במרתף, שהן המספרים השליליים. חשבו לאיזו קומה צריך להגיע ושלחו את המעלית לשם.",
  controls: "הקישו על קומה, או בחרו עם ▲ ▼ ולחצו סעו. במקלדת: חץ למעלה ולמטה ו־Enter.",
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

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import {
  newRace, RACE_LENGTH, RACE_STALL, RACE_TURBO_EVERY, raceAnswer, raceDrive, raceMaker, sumWords, type Race, type Sum,
} from "@/lib/games/numbers";
import "./games.css";
import "./fix-addition-race.css";

function Car({ color, x, spin }: { color: string; x: number; spin?: boolean }) {
  return (
    <svg viewBox="0 0 60 30" className={"ar-car" + (spin ? " is-spin" : "")} style={{ left: x + "%" }} aria-hidden="true">
      <path d="M4 20c0-6 4-8 10-8l8-7h16l8 7c6 0 10 2 10 8v4H4Z" fill={color} stroke="#231942" strokeWidth="1.5" />
      <path d="M24 7h12l5 5H20Z" fill="#cfe9ff" />
      <circle cx="16" cy="24" r="5" fill="#231942" /><circle cx="46" cy="24" r="5" fill="#231942" />
    </svg>
  );
}

/** Left edge of a car in % of the track. */
const track = (pos: number) => 4 + (pos / RACE_LENGTH) * 80;

function Play({ api }: PlayProps) {
  const [nextProblem] = useState(() => raceMaker(api.level, Math.random));
  const [q, setQ] = useState<Sum>(() => nextProblem());
  const race = useRef<Race>(newRace());
  const [view, setView] = useState<Race>(race.current);
  // "wait": a right answer is being counted. "stall": a wrong one, the right answer is shown.
  const [lock, setLock] = useState<"" | "wait" | "stall">("");
  const locked = useRef(false);
  const [picked, setPicked] = useState<number | null>(null);
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const lose = () => {
    done.current = true;
    api.end(false, "המכונית הכחולה הגיעה ראשונה. נסו שוב!");
  };
  useLoop((dt) => {
    if (done.current) return;
    race.current = raceDrive(race.current, api.level, dt);
    setView(race.current);
    if (race.current.rival >= RACE_LENGTH) lose();
  }, !api.paused);

  function unlock() {
    locked.current = false;
    setLock("");
    setPicked(null);
    setQ(nextProblem());
  }
  function answer(v: number) {
    // One answer per question: a second tap on the same button must not count again.
    if (api.paused || locked.current || done.current) return;
    locked.current = true;
    setPicked(v);
    const right = v === q.answer;
    const r = raceAnswer(race.current, right);
    race.current = r;
    setView(r);
    if (right) {
      setLock("wait");
      // The popup rises over the track, next to the player's car, not over the next question.
      api.hit(10, { x: Math.min(88, 12 + track(r.me)), y: 13 });
      if (r.me >= RACE_LENGTH) done.current = true;
      api.roundDone();
      if (r.turbo && r.me < RACE_LENGTH) api.sfx("whoosh");
      later(unlock, 280);
    } else {
      setLock("stall");
      api.miss(sumWords(q) + ". המכונית הכחולה התקדמה!");
      if (r.rival >= RACE_LENGTH) lose();
      else later(unlock, RACE_STALL * 1000);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < q.choices.length) { e.preventDefault(); answer(q.choices[i]); }
  }, !api.paused);

  return (
    <div className="ar">
      <div role="img" className="ar-track" dir="ltr" aria-label={"אתם במקום " + view.me + " מתוך " + RACE_LENGTH + ". היריב ב־" + Math.floor(view.rival)}>
        <div className="ar-lane"><Car color="#ff5fa2" x={track(view.me)} spin={lock === "stall"} /></div>
        <div className="ar-lane"><Car color="#35b8ff" x={track(view.rival)} /></div>
        <span className="ar-flag" aria-hidden="true" />
      </div>
      {/* Three right answers in a row stop the rival for a moment: a reason to think instead of guessing. */}
      <p className={"ar-streak" + (view.hold > 0 ? " is-turbo" : "")}>
        {Array.from({ length: RACE_TURBO_EVERY }, (_, i) => <i key={i} className={view.hold > 0 || i < view.streak % RACE_TURBO_EVERY ? "is-on" : ""} aria-hidden="true" />)}
        <span>{view.hold > 0 ? "טורבו! הכחולה נעצרה" : RACE_TURBO_EVERY + " נכונות ברצף עוצרות את הכחולה"}</span>
      </p>
      <p className="ag-prompt ar-q" dir="ltr">{q.a} {q.op === "-" ? "−" : "+"} {q.b} = {lock === "stall" ? <b className="ar-answer">{q.answer}</b> : "?"}</p>
      <div className="ag-choices" role="group" aria-label="תשובות">
        {q.choices.map((c, i) => (
          <button
            key={i + "-" + c}
            type="button"
            className={"ag-choice" + (lock && c === q.answer ? " is-right" : picked === c ? " is-wrong" : "")}
            onClick={() => answer(c)}
            aria-label={"תשובה " + c + " (מקש " + (i + 1) + ")"}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "addition-race",
  title: "מרוץ החשבון",
  howTo: "כל תשובה נכונה מקדמת את המכונית הוורודה. הגיעו לקו הסיום אחרי 10 תשובות לפני המכונית הכחולה. טעות מקפיצה את הכחולה קדימה, ושלוש תשובות נכונות ברצף עוצרות אותה לרגע.",
  controls: "הקישו על התשובה, או לחצו 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "חיבור עד 10" },
    { name: "בינוני", hint: "חיבור וחיסור עד 20" },
    { name: "מאתגר", hint: "חיבור וחיסור עד 100" },
  ],
  lives: 0,
  rounds: () => RACE_LENGTH,
  roundLabel: "תחנה",
  theme: ["#ff5fa2", "#7c3aed"],
  Play,
});

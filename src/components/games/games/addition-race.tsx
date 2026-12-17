"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { RACE_LENGTH, raceProblem, rivalSeconds, type Sum } from "@/lib/games/numbers";
import "./games.css";

function Car({ color, x, spin }: { color: string; x: number; spin?: boolean }) {
  return (
    <svg viewBox="0 0 60 30" className={"ar-car" + (spin ? " is-spin" : "")} style={{ left: x + "%" }} aria-hidden="true">
      <path d="M4 20c0-6 4-8 10-8l8-7h16l8 7c6 0 10 2 10 8v4H4Z" fill={color} stroke="#231942" strokeWidth="1.5" />
      <path d="M24 7h12l5 5H20Z" fill="#cfe9ff" />
      <circle cx="16" cy="24" r="5" fill="#231942" /><circle cx="46" cy="24" r="5" fill="#231942" />
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const [q, setQ] = useState<Sum>(() => raceProblem(api.level, Math.random));
  const [me, setMe] = useState(0);
  const [rival, setRival] = useState(0);
  const rivalRef = useRef(0);
  const [stall, setStall] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const done = useRef(false);

  useLoop((dt) => {
    if (done.current) return;
    rivalRef.current = Math.min(RACE_LENGTH, rivalRef.current + (RACE_LENGTH / rivalSeconds(api.level)) * dt);
    setRival(rivalRef.current);
    if (rivalRef.current >= RACE_LENGTH) {
      done.current = true;
      api.end(false, "המכונית הכחולה הגיעה ראשונה. נסו שוב!");
    }
  }, !api.paused);

  function answer(v: number) {
    if (api.paused || stall || done.current) return;
    setPicked(v);
    if (v === q.answer) {
      const pos = me + 1;
      setMe(pos);
      api.hit(10, { x: 50, y: 30 });
      api.roundDone(pos < RACE_LENGTH ? "קדימה!" : undefined);
      if (pos >= RACE_LENGTH) done.current = true;
      window.setTimeout(() => { setQ(raceProblem(api.level, Math.random)); setPicked(null); }, 250);
    } else {
      setStall(true);
      api.miss(q.a + " " + q.op + " " + q.b + " = " + q.answer);
      window.setTimeout(() => { setStall(false); setPicked(null); setQ(raceProblem(api.level, Math.random)); }, 1100);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < q.choices.length) { e.preventDefault(); answer(q.choices[i]); }
  }, !api.paused);

  const track = (pos: number) => 4 + (pos / RACE_LENGTH) * 80;
  return (
    <div className="ar">
      <div role="img" className="ar-track" dir="ltr" aria-label={"אתם במקום " + me + " מתוך " + RACE_LENGTH + ". היריב ב־" + Math.floor(rival)}>
        <div className="ar-lane"><Car color="#ff5fa2" x={track(me)} spin={stall} /></div>
        <div className="ar-lane"><Car color="#35b8ff" x={track(rival)} /></div>
        <span className="ar-flag" aria-hidden="true" />
      </div>
      <p className="ag-prompt ar-q" dir="ltr">{q.a} {q.op === "-" ? "−" : "+"} {q.b} = ?</p>
      <div className="ag-choices" role="group" aria-label="תשובות">
        {q.choices.map((c, i) => (
          <button
            key={i + "-" + c}
            type="button"
            className={"ag-choice" + (picked === c ? (c === q.answer ? " is-right" : " is-wrong") : "")}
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
  howTo: "כל תשובה נכונה מקדמת את המכונית הוורודה. הגיעו לקו הסיום אחרי 10 תשובות לפני המכונית הכחולה. טעות עוצרת אתכם לרגע.",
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

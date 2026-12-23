"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import {
  applyStep, equationSeconds, equationTask, equationText, isSolved, nextStep, sameStep, signed, stepChoices, stepLabel, stepText, stepWhy, valueAsk, valueWhy,
  type Equation, type Side, type Step, type ValueAsk,
} from "@/lib/games/algebra";
import "./new-games.css";
import "./fix-equation-balance.css";

/** x bags and a weight for the number; a negative number is a balloon that lifts the pan. */
function Pan({ side }: { side: Side }) {
  const bags = Math.min(Math.abs(side.x), 8);
  return (
    <div className="eb-pan">
      <div className="eb-load">
        {Array.from({ length: bags }, (_, i) => (
          <svg key={"x" + i} className="eb-bag" viewBox="0 0 30 34" aria-hidden="true">
            <path d="M8 10q-6 8-4 16 2 7 11 7t11-7q2-8-4-16Z" fill="#7c3aed" stroke="#231942" strokeWidth="1.5" />
            <path d="M9 9h12l-3-5h-6Z" fill="#7c3aed" stroke="#231942" strokeWidth="1.5" />
            <text x="15" y="25" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">x</text>
          </svg>
        ))}
        {side.c > 0 && (
          <svg className="eb-weight" viewBox="0 0 40 34" aria-hidden="true">
            <path d="M8 8h24l6 24H2Z" fill="#ff8a3d" stroke="#231942" strokeWidth="1.5" />
            <text x="20" y="27" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">{side.c}</text>
          </svg>
        )}
        {side.c < 0 && (
          <svg className="eb-balloon" viewBox="0 0 34 44" aria-hidden="true">
            <ellipse cx="17" cy="15" rx="14" ry="14" fill="#ff5fa2" stroke="#231942" strokeWidth="1.5" />
            <path d="M17 29v14" stroke="#231942" />
            <text x="17" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{signed(side.c)}</text>
          </svg>
        )}
        {side.x === 0 && side.c === 0 && <span className="eb-empty">0</span>}
      </div>
      <svg className="eb-plate" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100l-10 10H10Z" fill="#ffc531" stroke="#231942" strokeWidth="1.5" /></svg>
    </div>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [first] = useState(() => equationTask(api.level, Math.random));
  const [eq, setEq] = useState<Equation>(first.eq);
  const [choices, setChoices] = useState<Step[]>(() => stepChoices(first.eq, Math.random));
  // After the last step the child works out x: the equation shows "x = 12 − 5" and three values.
  const [ask, setAsk] = useState<ValueAsk | null>(null);
  const [tilt, setTilt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [steps, setSteps] = useState(0);
  const [slips, setSlips] = useState(0);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  function fresh() {
    used.current.add(equationText(eq)).add(equationText(first.eq));
    const t = equationTask(api.level, Math.random, used.current);
    used.current.add(equationText(t.eq));
    setEq(t.eq);
    setChoices(stepChoices(t.eq, Math.random));
    setAsk(null);
    setSteps(0);
    setSlips(0);
    setPicked(null);
    lock.current = false;
  }
  function chooseStep(i: number) {
    const s = choices[i];
    const right = nextStep(eq)!;
    setPicked(i);
    lock.current = true;
    if (sameStep(s, right)) {
      const value = valueAsk(eq, Math.random);
      api.hit(slips ? 2 : 5, { x: 50, y: 52 });
      later(() => {
        if (value) setAsk(value);
        else { const n = applyStep(eq, s); setEq(n); setChoices(stepChoices(n, Math.random)); }
        setSteps((k) => k + 1);
        setPicked(null);
        lock.current = false;
      }, api.reducedMotion ? 150 : 450);
    } else {
      setSlips((k) => k + 1);
      setTilt(s.op === "+" || s.op === "×" ? -10 : 10);
      api.miss(stepWhy(eq));
      later(() => { setTilt(0); setPicked(null); lock.current = false; }, 900);
    }
  }
  function chooseValue(i: number) {
    if (!ask) return;
    setPicked(i);
    lock.current = true;
    if (ask.choices[i] === ask.answer) {
      setEq(applyStep(eq, nextStep(eq)!));
      // A value found after a slip is worth less than one worked out straight away.
      api.hit(slips ? 5 : 10 + 5 * steps, { x: 50, y: 52 });
      later(() => { api.roundDone(); fresh(); }, api.reducedMotion ? 500 : 1300);
    } else {
      setSlips((k) => k + 1);
      api.miss(valueWhy(ask));
      later(() => { setPicked(null); lock.current = false; }, 900);
    }
  }
  function choose(i: number) {
    if (api.paused || lock.current || i >= 3) return;
    if (ask) chooseValue(i);
    else if (i < choices.length) chooseStep(i);
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < 3) { e.preventDefault(); choose(i); }
  }, !api.paused);

  const solved = isSolved(eq);
  const line = solved ? "x = " + signed(eq.right.c) : ask ? "x = " + ask.text : equationText(eq);
  // While x is being worked out the pans already show one bag against a covered weight.
  const pans: [Side, Side | null] = ask && !solved ? [{ x: 1, c: 0 }, null] : [eq.left, eq.right];
  return (
    <div className="eb">
      {/* The question is on top and the equation under it: a message after a mistake covers the top of the stage, and the equation must stay readable. */}
      <p className="ag-prompt eb-say">{solved ? "המאזניים מאוזנים!" : ask ? "x נשאר לבד. כמה שווה x?" : "מה עושים לשני הצדדים כדי ש־x יישאר לבד?"}</p>
      <p className="eb-eq" dir="ltr" aria-label={"המשוואה: " + line}>{line}{ask && !solved ? " = ?" : ""}</p>
      <div className={"eb-scale" + (solved ? " is-solved" : "")} dir="ltr">
        <div className="eb-beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <Pan side={pans[0]} />
          {pans[1] ? <Pan side={pans[1]} /> : <div className="eb-pan"><div className="eb-load"><span className="eb-empty eb-unknown">?</span></div><svg className="eb-plate" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100l-10 10H10Z" fill="#ffc531" stroke="#231942" strokeWidth="1.5" /></svg></div>}
        </div>
        <svg className="eb-stand" viewBox="0 0 60 50" aria-hidden="true"><path d="M30 0 50 46H10Z" fill="#9a95b5" stroke="#231942" strokeWidth="2" /></svg>
      </div>
      <div className="ag-choices eb-choices">
        {!solved && !ask && choices.map((s, i) => (
          <button key={"s" + steps + "-" + i} type="button" className={"ag-choice" + (picked === i ? (sameStep(s, nextStep(eq) ?? s) ? " is-right" : " is-wrong") : "")} onClick={() => choose(i)} aria-label={stepText(s) + " (מקש " + (i + 1) + ")"}>
            <b dir="ltr">{stepLabel(s)}</b>
          </button>
        ))}
        {!solved && ask && ask.choices.map((v, i) => (
          <button key={"v" + steps + "-" + i} type="button" className={"ag-choice" + (picked === i ? (v === ask.answer ? " is-right" : " is-wrong") : "")} onClick={() => choose(i)} aria-label={"x שווה " + signed(v) + " (מקש " + (i + 1) + ")"}>
            <b dir="ltr">{signed(v)}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "equation-balance",
  title: "מאזני המשוואות",
  howTo: "המשוואה היא מאזניים מאוזנים. שקי x ומשקולות על הכפות, ובלון ורוד מושך למעלה מספר שלילי. בחרו בכל פעם מה עושים לשני הצדדים עד ש־x נשאר לבד, ואז חשבו כמה שווה x.",
  controls: "הקישו על צעד או על תשובה. במקלדת: 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "צעד אחד: x + 5 = 12 או 3x = 15" },
    { name: "בינוני", hint: "שני צעדים: 3x + 4 = 19" },
    { name: "מאתגר", hint: "x בשני הצדדים ומספרים שליליים" },
  ],
  lives: 3,
  rounds: () => 8,
  seconds: (level) => equationSeconds(level),
  roundLabel: "משוואה",
  theme: ["#7c3aed", "#ffc531"],
  Play,
});

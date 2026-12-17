"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { applyStep, equationSeconds, equationTask, equationText, isSolved, nextStep, sameStep, signed, stepChoices, stepText, type Equation, type Side, type Step } from "@/lib/games/algebra";
import "./new-games.css";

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
  const [first] = useState(() => equationTask(api.level, Math.random));
  const [eq, setEq] = useState<Equation>(first.eq);
  const [choices, setChoices] = useState<Step[]>(() => stepChoices(first.eq, Math.random));
  const [tilt, setTilt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [steps, setSteps] = useState(0);
  const lock = useRef(false);

  function fresh() {
    const t = equationTask(api.level, Math.random);
    setEq(t.eq);
    setChoices(stepChoices(t.eq, Math.random));
    setSteps(0);
    setPicked(null);
    lock.current = false;
  }
  function choose(i: number) {
    if (api.paused || lock.current || i >= choices.length) return;
    const s = choices[i];
    const right = nextStep(eq)!;
    setPicked(i);
    if (sameStep(s, right)) {
      const n = applyStep(eq, s);
      setEq(n);
      setSteps((k) => k + 1);
      api.sfx("tap");
      if (isSolved(n)) {
        lock.current = true;
        api.hit(10 + 5 * (steps + 1), { x: 50, y: 40 });
        api.announce("x = " + n.right.c);
        window.setTimeout(() => { api.roundDone("פתרתם: x = " + signed(n.right.c)); fresh(); }, api.reducedMotion ? 500 : 1300);
      } else {
        lock.current = true;
        api.hit(5, { x: 50, y: 40 });
        window.setTimeout(() => { setChoices(stepChoices(n, Math.random)); setPicked(null); lock.current = false; }, api.reducedMotion ? 150 : 450);
      }
    } else {
      lock.current = true;
      setTilt(s.both ? (s.op === "+" || s.op === "×" ? -10 : 10) : 14);
      api.miss(s.both ? "כך x לא נשאר לבד. נסו צעד אחר" : "פעולה בצד אחד בלבד מוציאה את המאזניים מאיזון");
      window.setTimeout(() => { setTilt(0); setPicked(null); lock.current = false; }, 900);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < 3) { e.preventDefault(); choose(i); }
  }, !api.paused);

  const solved = isSolved(eq);
  return (
    <div className="eb">
      <p className="ag-prompt eb-eq" dir="ltr" aria-label={"המשוואה: " + equationText(eq)}>{equationText(eq)}</p>
      <div className={"eb-scale" + (solved ? " is-solved" : "")} dir="ltr">
        <div className="eb-beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <Pan side={eq.left} />
          <Pan side={eq.right} />
        </div>
        <svg className="eb-stand" viewBox="0 0 60 50" aria-hidden="true"><path d="M30 0 50 46H10Z" fill="#9a95b5" stroke="#231942" strokeWidth="2" /></svg>
      </div>
      <p className="eb-say">{solved ? "x = " + signed(eq.right.c) + " — המאזניים מאוזנים!" : "איזה צעד משאיר את המאזניים מאוזנים ומקרב את x להיות לבד?"}</p>
      <div className="ag-choices eb-choices">
        {!solved && choices.map((s, i) => (
          <button key={steps + "-" + i} type="button" className={"ag-choice" + (picked === i ? (sameStep(s, nextStep(eq) ?? s) ? " is-right" : " is-wrong") : "")} onClick={() => choose(i)} aria-label={stepText(s) + " (מקש " + (i + 1) + ")"}>
            <b dir="ltr">{s.op}{s.x ? (s.n === 1 ? "x" : s.n + "x") : s.n}</b>
            <small>{s.both ? "משני הצדדים" : "רק בצד אחד"}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "equation-balance",
  title: "מאזני המשוואות",
  howTo: "המשוואה היא מאזניים מאוזנים. שקי x ומשקולות על הכפות, ובלון ורוד מושך למעלה מספר שלילי. בחרו בכל פעם צעד שעושים בשני הצדדים, עד ש־x נשאר לבד.",
  controls: "הקישו על צעד. במקלדת: 1, 2 או 3.",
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

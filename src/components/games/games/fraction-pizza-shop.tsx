"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { pizzaMaker, pizzaSeconds, sameValue, type Fraction, type PizzaOrder } from "@/lib/games/numbers";
import "./games.css";
import "./fix-fraction-pizza-shop.css";

function Pizza({ f }: { f: Fraction }) {
  const slices = Array.from({ length: f.d }, (_, i) => {
    const a0 = (i / f.d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / f.d) * Math.PI * 2 - Math.PI / 2;
    const p = (a: number) => (50 + 42 * Math.cos(a)).toFixed(2) + " " + (50 + 42 * Math.sin(a)).toFixed(2);
    return <path key={i} d={`M50 50L${p(a0)}A42 42 0 0 1 ${p(a1)}Z`} fill={i < f.n ? "#ff8a3d" : "#ffe7b8"} stroke="#8b5a2b" strokeWidth="2" />;
  });
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="#d99a00" />
      {slices}
      {Array.from({ length: f.n }, (_, i) => {
        const a = ((i + 0.5) / f.d) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={50 + 26 * Math.cos(a)} cy={50 + 26 * Math.sin(a)} r={f.d > 8 ? 4 : 5} fill="#c62828" />;
      })}
    </svg>
  );
}

function FractionText({ f }: { f: Fraction }) {
  return (
    <span role="img" className="fp-frac" aria-label={f.n + " חלקי " + f.d}>
      <span>{f.n}</span><span>{f.d}</span>
    </span>
  );
}

const slices = (f: Fraction) => f.n + " מתוך " + f.d;
/** Where a button is on the stage, in the percentages the score popup uses. Works for every layout and for RTL. */
function above(el: HTMLElement | null) {
  const s = el?.closest(".arcade-stage")?.getBoundingClientRect(), r = el?.getBoundingClientRect();
  if (!s || !r || !s.width || !s.height) return { x: 50, y: 40 };
  return { x: ((r.left + r.width / 2 - s.left) / s.width) * 100, y: Math.max(24, ((r.top - s.top) / s.height) * 100) };
}

function Play({ api }: PlayProps) {
  const [nextOrder] = useState(() => pizzaMaker(api.level, Math.random));
  const [o, setO] = useState<PizzaOrder>(() => nextOrder());
  const [picked, setPicked] = useState<number | null>(null);
  // After a timeout the right pizza is shown before the next customer comes.
  const [shown, setShown] = useState(false);
  const [key, setKey] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  function next() {
    setO(nextOrder());
    setPicked(null);
    setShown(false);
    setKey((k) => k + 1);
  }
  const left = useCountdown(pizzaSeconds(api.level), !api.paused && picked === null && !shown, () => {
    setShown(true);
    api.miss("הלקוח הלך. בפיצה הנכונה יש תוספת על " + slices(o.right) + " משולשים.");
    later(next, api.reducedMotion ? 1300 : 2000);
  }, key);

  function serve(i: number) {
    if (api.paused || picked !== null || shown) return;
    setPicked(i);
    const p = o.pizzas[i];
    if (sameValue(p, o.order)) {
      api.hit(10 + Math.round(left), above(buttons.current[i]));
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 800);
    } else {
      // With equal fractions, say how many slices of this pizza the order is worth.
      const need = api.level >= 2 ? slices(o.order) + " הם " + slices(o.right) : "הזמינו " + slices(o.order);
      api.miss("בפיצה הזאת " + slices(p) + " משולשים. " + need + ".");
      later(() => setPicked(null), 800);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < 3) { e.preventDefault(); serve(i); }
  }, !api.paused);

  return (
    <div className="fp">
      <div className="fp-order">
        <svg viewBox="0 0 60 60" className="fp-chef" aria-hidden="true">
          <circle cx="30" cy="36" r="16" fill="#ffd9b8" /><path d="M14 22c-4-10 8-14 10-8 2-8 14-8 16 0 2-6 14-2 10 8Z" fill="#fff" stroke="#9a95b5" />
          <circle cx="24" cy="35" r="2" fill="#231942" /><circle cx="36" cy="35" r="2" fill="#231942" /><path d="M24 43q6 4 12 0" stroke="#231942" fill="none" strokeWidth="2" />
        </svg>
        <p className="ag-prompt">אני מזמין <FractionText f={o.order} /> פיצה{api.level >= 2 && <small className="fp-note">גם בחלוקה למשולשים קטנים יותר</small>}</p>
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / pizzaSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="fp-belt" key={key}>
        {o.pizzas.map((p, i) => {
          const right = sameValue(p, o.order);
          return (
            <button
              key={i}
              ref={(el) => { buttons.current[i] = el; }}
              type="button"
              className={"fp-pizza" + (picked === i ? (right ? " is-right" : " is-wrong") : shown && right ? " is-right" : "")}
              style={{ animationDelay: i * 0.12 + "s" }}
              onClick={() => serve(i)}
              aria-label={"פיצה " + (i + 1) + ": " + p.n + " משולשים עם תוספת מתוך " + p.d}
            >
              <Pizza f={p} />
            </button>
          );
        })}
      </div>
      <p className="fp-help">הפיצה הנכונה: החלק עם התוספת שווה בדיוק להזמנה</p>
    </div>
  );
}

export default defineGame({
  slug: "fraction-pizza-shop",
  title: "פיצריית השברים",
  howTo: "לקוחות מזמינים חלק מפיצה, למשל שלושה רבעים. הגישו את הפיצה שבה החלק עם התוספת שווה בדיוק להזמנה.",
  controls: "הקישו על פיצה, או לחצו 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "מחצאים ועד שישיות" },
    { name: "בינוני", hint: "עד שמיניות, פיצות דומות מאוד" },
    { name: "מאתגר", hint: "שברים שקולים: חצי שווה לשני רבעים" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "הזמנה",
  theme: ["#ff8a3d", "#ff5fa2"],
  Play,
});

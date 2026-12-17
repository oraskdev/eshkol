"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { pizzaOrder, pizzaSeconds, sameValue, type Fraction, type PizzaOrder } from "@/lib/games/numbers";
import "./games.css";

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
        return <circle key={i} cx={50 + 26 * Math.cos(a)} cy={50 + 26 * Math.sin(a)} r="5" fill="#c62828" />;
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

function Play({ api }: PlayProps) {
  const [o, setO] = useState<PizzaOrder>(() => pizzaOrder(api.level, Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const [key, setKey] = useState(0);

  function next() {
    setO(pizzaOrder(api.level, Math.random));
    setPicked(null);
    setKey((k) => k + 1);
  }
  const left = useCountdown(pizzaSeconds(api.level), !api.paused && picked === null, () => {
    api.miss("הלקוח התעייף מלחכות");
    next();
  }, key);

  function serve(i: number) {
    if (api.paused || picked !== null) return;
    setPicked(i);
    const p = o.pizzas[i];
    if (sameValue(p, o.order)) {
      api.hit(10 + Math.round(left), { x: 20 + i * 30, y: 55 });
      window.setTimeout(() => { api.roundDone("הזמנה הוגשה!"); next(); }, api.reducedMotion ? 300 : 800);
    } else {
      api.miss("בפיצה הזאת " + p.n + " מתוך " + p.d + " משולשים");
      window.setTimeout(() => setPicked(null), 800);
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
        <p className="ag-prompt">אני מזמין <FractionText f={o.order} /> פיצה{api.level >= 2 ? " (גם בחלוקה אחרת)" : ""}</p>
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / pizzaSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="fp-belt" key={key}>
        {o.pizzas.map((p, i) => (
          <button
            key={i}
            type="button"
            className={"fp-pizza" + (picked === i ? (sameValue(p, o.order) ? " is-right" : " is-wrong") : "")}
            style={{ animationDelay: i * 0.12 + "s" }}
            onClick={() => serve(i)}
            aria-label={"פיצה " + (i + 1) + ": " + p.n + " משולשים עם תוספת מתוך " + p.d}
          >
            <Pizza f={p} />
          </button>
        ))}
      </div>
      <p className="fp-help">הפיצה הנכונה: החלק הצבוע שווה להזמנה</p>
    </div>
  );
}

export default defineGame({
  slug: "fraction-pizza-shop",
  title: "פיצריית השברים",
  howTo: "לקוחות מזמינים חלק מפיצה, למשל שלושה רבעים. הגישו את הפיצה שבה החלק עם התוספת שווה בדיוק להזמנה.",
  controls: "הקישו על פיצה, או לחצו 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "חצאים, שלישים ורבעים" },
    { name: "בינוני", hint: "עד שמיניות" },
    { name: "מאתגר", hint: "שברים שקולים: 1/2 = 2/4" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "הזמנה",
  theme: ["#ff8a3d", "#ff5fa2"],
  Play,
});

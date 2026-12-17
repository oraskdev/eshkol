"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { trainPattern, trainSeconds, type Pattern } from "@/lib/games/numbers";
import { TOKEN_NAMES, TrainToken } from "./art";
import "./games.css";

function Cargo({ p, value }: { p: Pattern; value: string }) {
  return p.kind === "numbers" ? <b className="pt-num">{value}</b> : <TrainToken token={value} />;
}
const say = (p: Pattern, v: string) => (p.kind === "numbers" ? v : TOKEN_NAMES[v] ?? v);

function Play({ api }: PlayProps) {
  const [p, setP] = useState<Pattern>(() => trainPattern(api.level, Math.random));
  const [picked, setPicked] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [key, setKey] = useState(0);

  function next() {
    setP(trainPattern(api.level, Math.random));
    setPicked(null);
    setLeaving(false);
    setKey((k) => k + 1);
  }
  const left = useCountdown(trainSeconds(api.level), !api.paused && !leaving, () => {
    api.miss("הרכבת יצאה. התשובה הייתה " + say(p, p.answer));
    next();
  }, key);

  function choose(v: string) {
    if (api.paused || leaving) return;
    setPicked(v);
    if (v === p.answer) {
      setLeaving(true);
      api.hit(10 + Math.round(left), { x: 50, y: 40 });
      window.setTimeout(() => { api.roundDone("הרכבת יצאה לדרך!"); next(); }, api.reducedMotion ? 300 : 1100);
    } else {
      api.miss("זה לא ממשיך את הדפוס");
      window.setTimeout(() => setPicked(null), 600);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < p.choices.length) { e.preventDefault(); choose(p.choices[i]); }
  }, !api.paused);

  return (
    <div className="pt">
      <p className="ag-prompt">מה מגיע בקרון הריק?</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / trainSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="pt-rail">
        {/* Trains travel right to left, so the first car is on the right, like Hebrew text. */}
        <div key={key} role="img" className={"pt-train" + (leaving ? " is-leaving" : "")} aria-label={"הרכבת: " + p.cars.map((c) => say(p, c)).join(", ") + ", ואז קרון ריק"}>
          <span className="pt-engine" aria-hidden="true">
            <svg viewBox="0 0 60 50"><rect x="14" y="14" width="40" height="26" rx="5" fill="#e53935" /><rect x="34" y="4" width="16" height="16" rx="3" fill="#e53935" /><rect x="38" y="8" width="8" height="8" fill="#cfe9ff" /><rect x="4" y="22" width="12" height="10" fill="#e53935" /><circle cx="22" cy="42" r="6" fill="#231942" /><circle cx="44" cy="42" r="6" fill="#231942" /></svg>
          </span>
          {p.cars.map((c, i) => (
            <span key={i} className="pt-car" aria-hidden="true"><Cargo p={p} value={c} /></span>
          ))}
          <span className={"pt-car is-empty" + (leaving ? " is-filled" : "")} aria-hidden="true">
            {leaving ? <Cargo p={p} value={p.answer} /> : "?"}
          </span>
        </div>
      </div>
      <div className="ag-choices pt-choices" role="group" aria-label="מה שמים בקרון">
        {p.choices.map((c, i) => (
          <button key={key + c} type="button" className={"ag-choice" + (picked === c ? (c === p.answer ? " is-right" : " is-wrong") : "")} onClick={() => choose(c)} aria-label={say(p, c) + " (מקש " + (i + 1) + ")"}>
            <Cargo p={p} value={c} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "pattern-train",
  title: "רכבת הדפוסים",
  howTo: "בכל קרון יש צורה או מספר לפי חוקיות. גלו את החוק ובחרו מה מגיע בקרון הריק, לפני שהרכבת יוצאת.",
  controls: "הקישו על תשובה, או לחצו 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "דפוס של שתי צורות" },
    { name: "בינוני", hint: "דפוסים של שלוש: אבג, אאב, אבב" },
    { name: "מאתגר", hint: "סדרות מספרים: קפיצות קבועות" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "רכבת",
  theme: ["#e53935", "#ffc531"],
  Play,
});

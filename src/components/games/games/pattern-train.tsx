"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { trainMaker, trainSeconds, type Pattern } from "@/lib/games/numbers";
import { TOKEN_NAMES, TrainToken } from "./art";
import "./games.css";
import "./fix-pattern-train.css";

function Cargo({ p, value }: { p: Pattern; value: string }) {
  return p.kind === "numbers" ? <b className="pt-num">{value}</b> : <TrainToken token={value} />;
}
const say = (p: Pattern, v: string) => (p.kind === "numbers" ? v : TOKEN_NAMES[v] ?? v);
/** Every shape has its own colour, so the shape alone names a car: "עיגול". */
const shape = (v: string) => (TOKEN_NAMES[v] ?? v).split(" ")[0];
/**
 * The rule of the train in words, for the explanation after a mistake. For numbers it names only the size
 * of the jump: the train is read from the engine on the right, and a child who reads it from the left sees
 * the same jump in the other direction.
 */
const ruleText = (p: Pattern) =>
  p.kind === "numbers"
    ? "הכלל: קפיצה של " + Math.abs(p.step) + " בין קרון לקרון"
    : "הדפוס חוזר: " + [...p.rule, ...p.rule].slice(0, p.rule.length > 3 ? 4 : p.rule.length * 2).map(shape).join(", ");

function Play({ api }: PlayProps) {
  const [nextTrain] = useState(() => trainMaker(api.level, Math.random));
  const [p, setP] = useState<Pattern>(() => nextTrain());
  const [picked, setPicked] = useState<string | null>(null);
  // "leaving": solved. "shown": time ran out and the answer is in the empty car.
  const [phase, setPhase] = useState<"play" | "leaving" | "shown">("play");
  const [key, setKey] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  function next() {
    setP(nextTrain());
    setPicked(null);
    setPhase("play");
    setKey((k) => k + 1);
  }
  const left = useCountdown(trainSeconds(api.level), !api.paused && phase === "play", () => {
    setPhase("shown");
    api.miss("הרכבת יצאה. " + ruleText(p) + ".");
    later(next, api.reducedMotion ? 1400 : 2200);
  }, key);

  function choose(v: string) {
    if (api.paused || phase !== "play") return;
    setPicked(v);
    if (v === p.answer) {
      setPhase("leaving");
      // Above the train, below the question.
      api.hit(10 + Math.round(left), { x: 50, y: 30 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 1100);
    } else {
      api.miss(ruleText(p) + ".");
      later(() => setPicked(null), 600);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < p.choices.length) { e.preventDefault(); choose(p.choices[i]); }
  }, !api.paused);

  const filled = phase !== "play";
  return (
    <div className="pt">
      <p className="ag-prompt">מה מגיע בקרון הריק?</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / trainSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="pt-rail">
        {/* Trains travel right to left, so the first car is on the right, like Hebrew text. */}
        <div
          key={key}
          role="img"
          className={"pt-train" + (phase === "leaving" ? " is-leaving" : "")}
          aria-label={"הרכבת: " + p.seq.map((c, i) => (i === p.gap ? "קרון ריק" : say(p, c))).join(", ")}
        >
          <span className="pt-engine" aria-hidden="true">
            <svg viewBox="0 0 60 50"><rect x="14" y="14" width="40" height="26" rx="5" fill="#e53935" /><rect x="34" y="4" width="16" height="16" rx="3" fill="#e53935" /><rect x="38" y="8" width="8" height="8" fill="#cfe9ff" /><rect x="4" y="22" width="12" height="10" fill="#e53935" /><circle cx="22" cy="42" r="6" fill="#231942" /><circle cx="44" cy="42" r="6" fill="#231942" /></svg>
          </span>
          {p.seq.map((c, i) => i === p.gap ? (
            <span key={i} className={"pt-car is-empty" + (filled ? " is-filled" : "")} aria-hidden="true">
              {filled ? <Cargo p={p} value={p.answer} /> : "?"}
            </span>
          ) : (
            <span key={i} className="pt-car" aria-hidden="true"><Cargo p={p} value={c} /></span>
          ))}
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
  howTo: "בכל קרון יש צורה או מספר לפי חוקיות. גלו את החוק ובחרו מה מגיע בקרון הריק, לפני שהרכבת יוצאת. הקרון הריק לא תמיד האחרון!",
  controls: "הקישו על תשובה, או לחצו 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "דפוסים קצרים של שתיים או שלוש צורות" },
    { name: "בינוני", hint: "דפוסים ארוכים של שלוש או ארבע צורות" },
    { name: "מאתגר", hint: "סדרות מספרים: קפיצות קבועות" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "רכבת",
  theme: ["#e53935", "#ffc531"],
  Play,
});

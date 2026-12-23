"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { bitsParts, bitsValue, vaultBits, vaultMaker, vaultMoves, vaultSeconds } from "@/lib/games/numbers";
import "./games.css";
import "./fix-binary-lock.css";

/** "13: 8 ועוד 4 ועוד 1": the code and the switches that make it. */
const solution = (code: number) => {
  const parts = bitsParts(code);
  return code + ": " + (parts.length === 1 ? "רק המתג " + parts[0] : parts.join(" ועוד "));
};

function Play({ api }: PlayProps) {
  const n = vaultBits(api.level);
  const budget = vaultMoves(api.level);
  const [nextCode] = useState(() => vaultMaker(api.level, Math.random));
  const [target, setTarget] = useState(() => nextCode());
  const [bits, setBits] = useState<boolean[]>(() => Array(n).fill(false));
  const [moves, setMoves] = useState(0);
  // "open": solved. "shown": time or moves ran out and the switches show the answer.
  const [phase, setPhase] = useState<"play" | "open" | "shown">("play");
  const [key, setKey] = useState(0);
  const value = bitsValue(bits);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  function next() {
    setTarget(nextCode());
    setBits(Array(n).fill(false));
    setMoves(0);
    setPhase("play");
    setKey((k) => k + 1);
  }
  function fail(why: string) {
    setPhase("shown");
    setBits(Array.from({ length: n }, (_, i) => (target & (2 ** i)) !== 0));
    api.miss(why + " הקוד היה " + solution(target) + ".");
    later(next, api.reducedMotion ? 1600 : 2400);
  }
  const left = useCountdown(vaultSeconds(api.level), !api.paused && phase === "play", () => fail("הכספת ננעלה."), key);

  function toggle(i: number) {
    if (api.paused || phase !== "play") return;
    api.sfx("tap");
    const nb = bits.slice();
    nb[i] = !nb[i];
    setBits(nb);
    setMoves(moves + 1);
    const v = bitsValue(nb);
    if (v === target) {
      setPhase("open");
      api.hit(10 + Math.round(left), { x: 50, y: 34 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 900);
    } else if (moves + 1 >= budget) fail("נגמרו ההזזות.");
    else if (v > target && bitsValue(bits) <= target) api.sfx("bad");
  }
  useKeys((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= n) { e.preventDefault(); toggle(k - 1); }
  }, !api.paused);

  // Switches are shown with the biggest value on the left, as binary numbers are written.
  const order = Array.from({ length: n }, (_, i) => n - 1 - i);
  const movesLeft = budget - moves;
  return (
    <div className="bl">
      <p className="ag-prompt">הרכיבו את הקוד <b className="bl-target">{target}</b></p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / vaultSeconds(api.level)) * 100 + "%" }} /></div>
      <div className={"bl-vault" + (phase === "open" ? " is-open" : "")} aria-hidden="true">
        <svg viewBox="0 0 120 80">
          <rect x="10" y="8" width="100" height="64" rx="8" fill="#5b5275" />
          <g className="bl-door"><rect x="16" y="14" width="88" height="52" rx="6" fill="#9a95b5" /><circle cx="60" cy="40" r="14" fill="none" stroke="#3a157a" strokeWidth="4" /><path d="M60 26v28M46 40h28" stroke="#3a157a" strokeWidth="3" /></g>
          <text x="60" y="46" textAnchor="middle" fontSize="18" fontWeight="900" fill={value === target ? "#2fcf6f" : value > target ? "#ff5fa2" : "#fff"} className="bl-sum">{value}</text>
        </svg>
      </div>
      <p className="bl-now" aria-live="off">
        {phase === "shown" ? "כך מרכיבים את " + target : <>על הלוח: {value} {value > target ? "· יותר מדי" : value < target ? "· חסר " + (target - value) : "· בדיוק!"}</>}
      </p>
      <p className={"bl-moves" + (movesLeft <= 2 && phase === "play" ? " is-low" : "")}>נשארו {movesLeft} הזזות</p>
      <div className={"bl-switches" + (phase === "shown" ? " is-shown" : "")} dir="ltr" role="group" aria-label="מתגים">
        {order.map((i) => (
          <button key={i} type="button" className={"bl-switch" + (bits[i] ? " is-on" : "")} aria-pressed={bits[i]} onClick={() => toggle(i)} aria-label={"מתג " + 2 ** i + " (מקש " + (i + 1) + ")"}>
            <span className="bl-lever" aria-hidden="true" />
            <b>{2 ** i}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "binary-lock",
  title: "מנעול בינארי",
  howTo: "כל מתג שווה מספר: 1, 2, 4, 8 ועוד. הדליקו את המתגים שסכומם שווה לקוד, והכספת תיפתח. מהרו, השעון רץ, ומספר ההזזות מוגבל: חשבו לפני שמזיזים מתג.",
  controls: "הקישו על מתג. במקלדת: המקש 1 הוא המתג 1, המקש 2 הוא המתג 2, המקש 3 הוא המתג 4 וכן הלאה.",
  levels: [
    { name: "קל", hint: "4 מתגים: קודים עד 15" },
    { name: "בינוני", hint: "5 מתגים: קודים עד 31" },
    { name: "מאתגר", hint: "6 מתגים: קודים עד 63" },
  ],
  lives: 3,
  rounds: () => 8,
  roundLabel: "כספת",
  theme: ["#261052", "#35b8ff"],
  Play,
});

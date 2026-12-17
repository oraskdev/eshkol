"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { bisectGuess, bisectShape } from "@/lib/games/number-puzzles";
import { int } from "@/lib/games/rng";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";

type Hunt = { secret: number; lo: number; hi: number; tries: { n: number; r: "higher" | "lower" | "hit" }[]; lost: boolean };

const fresh = (max: number): Hunt => ({ secret: int(Math.random, 1, max), lo: 1, hi: max, tries: [], lost: false });

function Play({ api }: PlayProps) {
  const { max, guesses } = bisectShape(api.level);
  const cols = max <= 15 ? 5 : max <= 31 ? 8 : 10;
  const [g, setG] = useState<Hunt>(() => fresh(max));
  const [cursor, setCursor] = useState(Math.ceil(max / 2));
  const flow = useBoards(api);
  const left = guesses - g.tries.length;
  const last = g.tries[g.tries.length - 1];

  function dig(n: number) {
    if (api.paused || flow.busy || g.lost) return;
    setCursor(n);
    if (n < g.lo || n > g.hi) { api.announce(n + " כבר מחוץ לטווח: בין " + g.lo + " ל־" + g.hi); api.sfx("tap"); return; }
    const r = bisectGuess(g.lo, g.hi, n, g.secret);
    const tries = [...g.tries, { n, r: r.result }];
    if (r.result === "hit") {
      setG({ ...g, lo: n, hi: n, tries });
      api.announce("מצאתם! האוצר ב־" + n);
      flow.solve(20 + (guesses - tries.length) * 12, "האוצר נמצא ב־" + n + "!", { x: 50, y: 40 }, () => setG(fresh(max)));
      return;
    }
    api.sfx(r.result === "higher" ? "whoosh" : "flip");
    const next = { ...g, lo: r.lo, hi: r.hi, tries };
    api.announce(r.result === "higher" ? "גדול יותר מ־" + n + ". הטווח עכשיו " + r.lo + " עד " + r.hi : "קטן יותר מ־" + n + ". הטווח עכשיו " + r.lo + " עד " + r.hi);
    if (tries.length >= guesses) {
      setG({ ...next, lost: true });
      api.miss("נגמרו הניחושים. האוצר היה ב־" + g.secret);
      window.setTimeout(() => { setG(fresh(max)); }, 1600);
      return;
    }
    setG(next);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const next = Math.max(1, Math.min(max, cursor + (d === "right" ? 1 : d === "left" ? -1 : d === "down" ? cols : -cols)));
      setCursor(next);
      (document.querySelector(`[data-n="${next}"]`) as HTMLElement | null)?.focus();
    }
  }, !api.paused);

  const mid = Math.floor((g.lo + g.hi) / 2);
  return (
    <div className="nb2">
      <p className="ag-prompt pk-prompt">האוצר קבור באחד המספרים מ־1 עד {max}. מצאו אותו!</p>
      <div className="pk-bar">
        <span className="pk-moves">טווח <b dir="ltr">{g.lo}–{g.hi}</b></span>
        <span className="nb2-shovels" aria-label={"נשארו " + left + " ניחושים"}>
          {Array.from({ length: guesses }, (_, i) => (
            <svg key={i} viewBox="0 0 20 30" className={i < left ? "" : "is-used"} aria-hidden="true"><path d="M9 2h2v14H9z" fill="#8b5a2b" /><path d="M4 16h12l-2 10-4 3-4-3Z" fill="#9aa3b5" stroke="#5b5275" /></svg>
          ))}
        </span>
      </div>
      <p className={"nb2-clue" + (last ? " is-" + last.r : "")} key={g.tries.length}>
        {!last ? "נחשו מספר. אחרי כל חפירה תדעו אם האוצר גדול או קטן יותר" : last.r === "higher" ? "↑ האוצר במספר גדול מ־" + last.n : last.r === "lower" ? "↓ האוצר במספר קטן מ־" + last.n : "מצאתם את האוצר!"}
      </p>
      <div className="nb2-grid" dir="ltr" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="group" aria-label="מספרים">
        {Array.from({ length: max }, (_, k) => {
          const n = k + 1;
          const out = n < g.lo || n > g.hi;
          const tried = g.tries.find((t) => t.n === n);
          const found = tried?.r === "hit" || (g.lost && n === g.secret);
          return (
            <button
              key={n}
              type="button"
              data-n={n}
              tabIndex={n === cursor ? 0 : -1}
              className={"nb2-tile" + (out ? " is-out" : "") + (found ? " is-found" : "") + (tried && !found ? " is-dug" : "")}
              style={{ transitionDelay: out ? (Math.abs(n - mid) % 12) * 0.02 + "s" : "0s" }}
              onClick={() => dig(n)}
              aria-label={String(n) + (out ? ", מחוץ לטווח" : "")}
            >
              {found ? <svg viewBox="0 0 30 26" aria-hidden="true"><rect x="2" y="10" width="26" height="14" rx="2" fill="#c27c2c" stroke="#7a4f22" strokeWidth="2" /><path d="M2 12c0-8 26-8 26 0Z" fill="#e0a040" stroke="#7a4f22" strokeWidth="2" /><rect x="12" y="10" width="6" height="7" rx="1" fill="#ffc531" /></svg> : n}
            </button>
          );
        })}
      </div>
      <p className="pk-hint">טיפ: חפרו באמצע הטווח ({mid}). כך כל תשובה מוציאה חצי מהמספרים.</p>
      <WinBurst show={flow.busy} text="אוצר!" />
    </div>
  );
}

export default defineGame({
  slug: "number-bisection",
  title: "חוצים את הטווח",
  howTo: "אוצר קבור באחד המספרים. אחרי כל ניחוש תגלו אם הוא במספר גדול או קטן יותר, והמספרים שכבר לא אפשריים נעלמים. מצאו אותו לפני שנגמרים הניחושים.",
  controls: "הקישו על מספר כדי לחפור בו. במקלדת: חצים ו־Enter.",
  levels: [
    { name: "קל", hint: "1 עד 15, ארבעה ניחושים" },
    { name: "בינוני", hint: "1 עד 31, חמישה ניחושים" },
    { name: "מאתגר", hint: "1 עד 100, שבעה ניחושים" },
  ],
  lives: 3,
  rounds: () => 4,
  roundLabel: "אוצר",
  theme: ["#c27c2c", "#2fcf6f"],
  Play,
});

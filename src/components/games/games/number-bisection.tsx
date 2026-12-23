"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { bisectGuess, bisectShape, unseen } from "@/lib/games/number-puzzles";
import { int } from "@/lib/games/rng";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-number-bisection.css";

type Hunt = { secret: number; lo: number; hi: number; tries: { n: number; r: "higher" | "lower" | "hit" }[]; lost: boolean };

/** A new treasure. No hiding place comes twice in a run. */
const fresh = (max: number, used: Set<string>): Hunt =>
  ({ secret: unseen(used, () => int(Math.random, 1, max), (n) => n), lo: 1, hi: max, tries: [], lost: false });

function Play({ api }: PlayProps) {
  const { max, guesses } = bisectShape(api.level);
  // 7 columns keep the tiles of the middle board 40px wide on a narrow phone; 100 numbers need 10 columns.
  const cols = max <= 15 ? 5 : max <= 31 ? 7 : 10;
  // On the 100 board the tiles are small, so a tap only chooses a number and a second tap (or the big button) digs.
  const confirm = cols >= 10;
  const used = useRef(new Set<string>());
  const [g, setG] = useState<Hunt>(() => fresh(max, used.current));
  const [cursor, setCursor] = useState(Math.ceil(max / 2));
  const [chosen, setChosen] = useState<number | null>(null);
  // The halving tip appears only after a treasure was lost, and never names a number.
  const [tip, setTip] = useState(false);
  const flow = useBoards(api);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const left = guesses - g.tries.length;
  const last = g.tries[g.tries.length - 1];

  function tap(n: number) {
    if (api.paused || flow.busy || g.lost) return;
    setCursor(n);
    if (n < g.lo || n > g.hi) { api.announce(n + " כבר לא אפשרי: האוצר בין " + g.lo + " ל־" + g.hi + "."); api.sfx("tap"); return; }
    if (confirm && chosen !== n) { setChosen(n); api.sfx("tap"); return; }
    dig(n);
  }

  function dig(n: number) {
    if (api.paused || flow.busy || g.lost || n < g.lo || n > g.hi) return;
    setChosen(null);
    const r = bisectGuess(g.lo, g.hi, n, g.secret);
    const tries = [...g.tries, { n, r: r.result }];
    if (r.result === "hit") {
      setG({ ...g, lo: n, hi: n, tries });
      flow.solve(20 + (guesses - tries.length) * 12, "האוצר נמצא ב־" + n + "!", { x: 50, y: 40 }, () => setG(fresh(max, used.current)));
      return;
    }
    api.sfx(r.result === "higher" ? "whoosh" : "flip");
    const next = { ...g, lo: r.lo, hi: r.hi, tries };
    if (tries.length >= guesses) {
      setG({ ...next, lost: true });
      setTip(true);
      api.miss("נגמרו הניחושים. האוצר היה ב־" + g.secret + ". נסו לחפור באמצע הטווח.");
      timer.current = window.setTimeout(() => { setG(fresh(max, used.current)); }, 2600);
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
  const clue = g.lost ? "נגמרו הניחושים. האוצר היה ב־" + g.secret
    : !last ? (tip ? "טיפ: חפרו באמצע הטווח. כך כל תשובה מוציאה חצי מהמספרים" : "חפרו ותגלו: האוצר גדול או קטן יותר?")
    : last.r === "higher" ? "↑ האוצר במספר גדול מ־" + last.n : last.r === "lower" ? "↓ האוצר במספר קטן מ־" + last.n : "מצאתם את האוצר!";
  return (
    <div className={"nb2" + (confirm ? " is-big" : "")}>
      <p className="ag-prompt pk-prompt">מצאו את האוצר שקבור בין 1 ל־{max}</p>
      <div className="pk-bar">
        <span className="pk-moves">טווח <b dir="ltr">{g.lo}–{g.hi}</b></span>
        <span className="nb2-shovels" aria-label={"נשארו " + left + " ניחושים"}>
          {Array.from({ length: guesses }, (_, i) => (
            <svg key={i} viewBox="0 0 20 30" className={i < left ? "" : "is-used"} aria-hidden="true"><path d="M9 2h2v14H9z" fill="#8b5a2b" /><path d="M4 16h12l-2 10-4 3-4-3Z" fill="#9aa3b5" stroke="#5b5275" /></svg>
          ))}
        </span>
      </div>
      <p className={"nb2-clue" + (g.lost ? " is-lower" : last ? " is-" + last.r : "")} key={g.tries.length} aria-hidden="true">{clue}</p>
      <p className="arcade-sr" role="status" aria-live="polite">{!last ? "" : g.lost || last.r === "hit" ? clue : clue + ". הטווח עכשיו " + g.lo + " עד " + g.hi}</p>
      <div className={"nb2-grid is-c" + cols} dir="ltr" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="group" aria-label="מספרים">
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
              className={"nb2-tile" + (out ? " is-out" : "") + (found ? " is-found" : "") + (tried && !found ? " is-dug" : "") + (chosen === n ? " is-chosen" : "")}
              style={{ transitionDelay: out ? (Math.abs(n - mid) % 12) * 0.02 + "s" : "0s" }}
              onClick={() => tap(n)}
              aria-pressed={confirm ? chosen === n : undefined}
              aria-label={String(n) + (out ? ", מחוץ לטווח" : "")}
            >
              {found ? <svg viewBox="0 0 30 26" aria-hidden="true"><rect x="2" y="10" width="26" height="14" rx="2" fill="#c27c2c" stroke="#7a4f22" strokeWidth="2" /><path d="M2 12c0-8 26-8 26 0Z" fill="#e0a040" stroke="#7a4f22" strokeWidth="2" /><rect x="12" y="10" width="6" height="7" rx="1" fill="#ffc531" /></svg> : n}
            </button>
          );
        })}
      </div>
      {confirm && (
        <button type="button" className="pk-go nb2-dig" disabled={chosen === null || flow.busy || g.lost} onClick={() => chosen !== null && dig(chosen)}>
          {chosen === null ? "בחרו מספר" : "חפרו ב־" + chosen}
        </button>
      )}
      <WinBurst show={flow.busy} text="אוצר!" />
    </div>
  );
}

export default defineGame({
  slug: "number-bisection",
  title: "חוצים את הטווח",
  howTo: "אוצר קבור באחד המספרים. אחרי כל ניחוש תגלו אם הוא במספר גדול או קטן יותר, והמספרים שכבר לא אפשריים נעלמים. מצאו אותו לפני שנגמרים הניחושים.",
  controls: "הקישו על מספר כדי לחפור בו. ברמה המאתגרת הקשה ראשונה בוחרת מספר, והקשה שנייה או הכפתור חופרים. במקלדת: חצים ו־Enter.",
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

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { allDark, lightsBudget, lightsPoints, lightsPresses, lightsSize, pressLight, scrambleLights, unseen } from "@/lib/games/grids";
import { isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useHistory } from "./puzzle-kit";
import "./games.css";
import "./fix-lights-out.css";

function Play({ api }: PlayProps) {
  const size = lightsSize(api.level);
  const par = lightsPresses(api.level);
  const budget = lightsBudget(api.level);
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => scrambleLights(size, par, Math.random).board, (b) => b.map(Number).join(""), used.current);
  const h = useHistory(deal);
  const [cursor, setCursor] = useState(0);
  const [solved, setSolved] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const board = h.now;
  const moves = h.moves;

  function press(i: number) {
    if (api.paused || solved) return;
    api.sfx("tap");
    const next = pressLight(board, size, i);
    const m = moves + 1;
    if (allDark(next)) {
      h.push(next);
      setSolved(true);
      api.hit(lightsPoints(size, m, par), { x: 50, y: 30 });
      api.sfx("level");
      timer.current = window.setTimeout(() => {
        api.roundDone(m <= par ? "הלוח חשוך, בהכי מעט לחיצות! לוח חדש בדרך" : "הלוח חשוך! לוח חדש בדרך");
        h.load(deal());
        setSolved(false);
      }, api.reducedMotion ? 300 : 900);
      return;
    }
    if (outOfMoves(api, m, budget, "לחיצות")) { h.restart(); return; }
    h.push(next);
    // One friendly reminder when the recommended number is passed; it costs nothing.
    if (m === par + 1 && budget - m > 3) api.announce("עברתם את " + par + " הלחיצות המומלצות. אפשר לבטל לחיצה או להתחיל את הלוח מחדש");
  }

  useKeys((e) => {
    if (isUndoKey(e) && !isButtonKey(e)) { e.preventDefault(); if (!solved) h.undo(); return; }
    const r = Math.floor(cursor / size), c = cursor % size;
    const go: Record<string, number> = {
      ArrowUp: r > 0 ? cursor - size : cursor,
      ArrowDown: r < size - 1 ? cursor + size : cursor,
      ArrowLeft: c > 0 ? cursor - 1 : cursor,
      ArrowRight: c < size - 1 ? cursor + 1 : cursor,
    };
    if (e.key in go) {
      e.preventDefault();
      setCursor(go[e.key]);
      (document.querySelector(`[data-light="${go[e.key]}"]`) as HTMLElement | null)?.focus();
    }
  }, !api.paused);

  const lit = board.filter(Boolean).length;
  return (
    <div className="lo">
      <p className="ag-prompt pk-prompt">כבו את כל הנורות</p>
      <PuzzleBar moves={moves} budget={budget} label="לחיצות" onUndo={() => { if (!solved) h.undo(); }} onRestart={() => { if (!solved) h.restart(); }} canUndo={moves > 0 && !solved} />
      <div className={"lo-grid" + (solved ? " is-solved" : "")} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} dir="ltr">
        {board.map((on, i) => (
          <button
            key={i}
            type="button"
            data-light={i}
            tabIndex={i === cursor ? 0 : -1}
            className={"lo-cell" + (on ? " is-on" : "")}
            aria-label={"נורה בשורה " + (Math.floor(i / size) + 1) + " טור " + ((i % size) + 1) + (on ? ", דולקת" : ", כבויה")}
            aria-pressed={on}
            onClick={() => { setCursor(i); press(i); }}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="17" r="11" className="lo-bulb" />
              <rect x="15" y="28" width="10" height="6" rx="2" fill="#5b5275" />
            </svg>
          </button>
        ))}
      </div>
      <p className="lo-left">דולקות עכשיו: <b>{lit}</b> · <span className="lo-par">אפשר לכבות הכול ב־{par} לחיצות</span></p>
    </div>
  );
}

export default defineGame({
  slug: "lights-out",
  title: "לילה בלוח האורות",
  howTo: "כל לחיצה הופכת את הנורה ואת ארבע השכנות שלה. כבו את כל הנורות בכמה שפחות לחיצות: לוח גדול שווה יותר נקודות. לכל לוח יש מספר לחיצות מוגבל, ולוח שנגמרו בו הלחיצות מתחיל מחדש ועולה לב.",
  controls: "הקישו על נורה. במקלדת: חצים לבחירה, Enter ללחיצה ו־Z לביטול לחיצה.",
  levels: [
    { name: "קל", hint: "לוח 3×3, אפשר בשלוש לחיצות" },
    { name: "בינוני", hint: "לוח 4×4, אפשר בחמש לחיצות" },
    { name: "מאתגר", hint: "לוח 5×5, אפשר בשבע לחיצות" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#261052", "#4f1ba8"],
  Play,
});

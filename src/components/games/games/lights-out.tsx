"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { allDark, lightsPresses, lightsSize, pressLight, scrambleLights } from "@/lib/games/grids";
import "./games.css";

function Play({ api }: PlayProps) {
  const size = lightsSize(api.level);
  const par = lightsPresses(api.level);
  const [board, setBoard] = useState(() => scrambleLights(size, par, Math.random).board);
  const [moves, setMoves] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [solved, setSolved] = useState(false);

  function press(i: number) {
    if (api.paused || solved) return;
    api.sfx("tap");
    const next = pressLight(board, size, i);
    const m = moves + 1;
    setBoard(next);
    setMoves(m);
    if (m > par && (m - par) % 3 === 0) api.miss("כדאי לחשוב לפני לחיצה: עברתם את מספר הלחיצות המומלץ");
    if (allDark(next)) {
      setSolved(true);
      api.hit(Math.max(10, 60 - Math.max(0, m - par) * 5), { x: 50, y: 45 });
      window.setTimeout(() => {
        api.roundDone("הלוח חשוך! לוח חדש בדרך");
        setBoard(scrambleLights(size, par, Math.random).board);
        setMoves(0);
        setSolved(false);
      }, api.reducedMotion ? 300 : 900);
    }
  }

  useKeys((e) => {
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
      <p className="ag-prompt">כבו את כל הנורות · לחיצות: {moves} (מומלץ: {par})</p>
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
      <p className="lo-left">דולקות עכשיו: {lit}</p>
    </div>
  );
}

export default defineGame({
  slug: "lights-out",
  title: "לילה בלוח האורות",
  howTo: "כל לחיצה הופכת את הנורה ואת ארבע השכנות שלה. כבו את כל הנורות בכמה שפחות לחיצות כדי לקבל יותר נקודות.",
  controls: "הקישו על נורה. במקלדת: חצים לבחירה ו־Enter ללחיצה.",
  levels: [
    { name: "קל", hint: "לוח 3×3, שלושה לוחות" },
    { name: "בינוני", hint: "לוח 4×4" },
    { name: "מאתגר", hint: "לוח 5×5" },
  ],
  lives: 0,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#261052", "#4f1ba8"],
  Play,
});

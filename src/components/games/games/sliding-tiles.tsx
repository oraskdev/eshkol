"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys, useSwipe } from "../engine/hooks";
import { isSolved, shuffleTiles, slideTile, slidingBudget, slidingShuffle, slidingSize, unseen } from "@/lib/games/grids";
import { isUndoKey, outOfMoves, PuzzleBar, useHistory } from "./puzzle-kit";
import "./games.css";
import "./fix-sliding-tiles.css";

function Play({ api }: PlayProps) {
  const size = slidingSize(api.level);
  const par = slidingShuffle(api.level);
  const budget = slidingBudget(api.level);
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => shuffleTiles(size, par, Math.random), (t) => t.join(), used.current);
  const h = useHistory(deal);
  const [solved, setSolved] = useState(false);
  const [nope, setNope] = useState<number | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const tiles = h.now;
  const moves = h.moves;

  function move(i: number) {
    if (api.paused || solved) return;
    const next = slideTile(tiles, size, i);
    if (!next) {
      // Not a decision, just a tile that cannot move: explained, never punished.
      setNope(tiles[i]);
      later(() => setNope(null), 400);
      api.sfx("bad");
      api.announce("רק אריח שנוגע במשבצת הריקה יכול לזוז אליה");
      return;
    }
    api.sfx("tap");
    const m = moves + 1;
    if (isSolved(next)) {
      h.push(next);
      setSolved(true);
      api.hit(Math.max(20, 60 + size * 20 - Math.max(0, m - par) * 2), { x: 50, y: 30 });
      api.sfx("level");
      later(() => {
        api.roundDone("סידרתם את החלון! עוד אחד");
        h.load(deal());
        setSolved(false);
      }, api.reducedMotion ? 300 : 1000);
      return;
    }
    if (outOfMoves(api, m, budget, "הזזות")) { h.restart(); return; }
    h.push(next);
    if (m === Math.floor(budget / 2)) api.announce("טיפ: סדרו קודם את השורה העליונה, ואחר כך את השאר");
  }

  // A direction moves the tile on that side of the gap into it, like sliding it with a finger.
  function slide(d: "up" | "down" | "left" | "right") {
    const gap = tiles.indexOf(0), r = Math.floor(gap / size), c = gap % size;
    const from = d === "up" ? (r < size - 1 ? gap + size : -1) : d === "down" ? (r > 0 ? gap - size : -1) : d === "left" ? (c < size - 1 ? gap + 1 : -1) : c > 0 ? gap - 1 : -1;
    if (from >= 0) move(from);
  }
  useKeys((e) => {
    const d = keyDir(e);
    if (d) { e.preventDefault(); slide(d); }
    else if (isUndoKey(e)) { e.preventDefault(); if (!solved) h.undo(); }
  }, !api.paused);
  useSwipe(field, slide, !api.paused);

  const cell = 100 / size;
  return (
    <div className="st">
      <p className="ag-prompt pk-prompt">סדרו את המספרים לפי הסדר, מ־1</p>
      <PuzzleBar moves={moves} budget={budget} label="הזזות" onUndo={() => { if (!solved) h.undo(); }} onRestart={() => { if (!solved) h.restart(); }} canUndo={moves > 0 && !solved} />
      <div ref={field} className={"st-board" + (solved ? " is-solved" : "")} dir="ltr" role="group" aria-label="לוח האריחים">
        {tiles.map((t, i) =>
          t === 0 ? null : (
            <button
              key={t}
              type="button"
              className={"st-tile" + (t === i + 1 ? " is-home" : "") + (nope === t ? " is-nope" : "")}
              style={{ width: cell + "%", height: cell + "%", transform: `translate(${(i % size) * 100}%, ${Math.floor(i / size) * 100}%)` }}
              onClick={() => move(i)}
              aria-label={"אריח " + t}
            >
              <span>{t}</span>
            </button>
          ),
        )}
      </div>
      <p className="st-help">סדר המספרים משמאל לימין ומלמעלה למטה, והמשבצת הריקה בסוף. אריח ירוק כבר במקומו.</p>
    </div>
  );
}

export default defineGame({
  slug: "sliding-tiles",
  title: "חלון הזזה",
  howTo: "החליקו אריחים אל המשבצת הריקה עד שהמספרים מסודרים לפי הסדר, והמשבצת הריקה בפינה האחרונה. לכל לוח יש מספר הזזות מוגבל: לוח שנגמרו בו ההזזות מתחיל מחדש ועולה לב. אפשר לבטל הזזות.",
  controls: "הקישו על אריח שליד החלל, החליקו באצבע או השתמשו בחצים. Z מבטל הזזה.",
  levels: [
    { name: "קל", hint: "3×3, ערבוב קצר, עד 60 הזזות" },
    { name: "בינוני", hint: "3×3, ערבוב ארוך, עד 140 הזזות" },
    { name: "מאתגר", hint: "4×4 עם 15 אריחים, עד 300 הזזות" },
  ],
  lives: 3,
  rounds: () => 2,
  roundLabel: "לוח",
  theme: ["#35b8ff", "#7c3aed"],
  Play,
});

"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys, useSwipe } from "../engine/hooks";
import { isSolved, shuffleTiles, slideTile, slidingShuffle, slidingSize } from "@/lib/games/grids";
import "./games.css";

function Play({ api }: PlayProps) {
  const size = slidingSize(api.level);
  const [tiles, setTiles] = useState(() => shuffleTiles(size, slidingShuffle(api.level), Math.random));
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const par = slidingShuffle(api.level);

  function move(i: number) {
    if (api.paused || solved) return;
    const next = slideTile(tiles, size, i);
    if (!next) { api.sfx("bad"); return; }
    api.sfx("tap");
    setTiles(next);
    const m = moves + 1;
    setMoves(m);
    if (isSolved(next)) {
      setSolved(true);
      api.hit(Math.max(10, 80 - Math.max(0, m - par) * 2), { x: 50, y: 50 });
      window.setTimeout(() => {
        api.roundDone("סידרתם את החלון! עוד אחד");
        setTiles(shuffleTiles(size, par, Math.random));
        setMoves(0);
        setSolved(false);
      }, api.reducedMotion ? 300 : 1000);
    } else if (m > par * 3 && m % 20 === 0) api.miss("נסו לפתור שורה אחרי שורה");
  }

  // A direction moves the tile on that side of the gap into it, like sliding it with a finger.
  function slide(d: "up" | "down" | "left" | "right") {
    const gap = tiles.indexOf(0), r = Math.floor(gap / size), c = gap % size;
    const from = d === "up" ? (r < size - 1 ? gap + size : -1) : d === "down" ? (r > 0 ? gap - size : -1) : d === "left" ? (c < size - 1 ? gap + 1 : -1) : c > 0 ? gap - 1 : -1;
    if (from >= 0) move(from);
  }
  useKeys((e) => { const d = keyDir(e); if (d) { e.preventDefault(); slide(d); } }, !api.paused);
  useSwipe(field, slide, !api.paused);

  const cell = 100 / size;
  return (
    <div className="st">
      <p className="ag-prompt">סדרו את המספרים מ־1 לפי הסדר · מהלכים: {moves}</p>
      <div ref={field} className={"st-board" + (solved ? " is-solved" : "")} dir="ltr" role="group" aria-label="לוח האריחים">
        {tiles.map((t, i) =>
          t === 0 ? null : (
            <button
              key={t}
              type="button"
              className={"st-tile" + (t === i + 1 ? " is-home" : "")}
              style={{ width: cell + "%", height: cell + "%", transform: `translate(${(i % size) * 100}%, ${Math.floor(i / size) * 100}%)` }}
              onClick={() => move(i)}
              aria-label={"אריח " + t}
            >
              <span>{t}</span>
            </button>
          ),
        )}
      </div>
      <p className="st-help">האריחים מסודרים משמאל לימין, כמו מספרים בסרגל</p>
    </div>
  );
}

export default defineGame({
  slug: "sliding-tiles",
  title: "חלון הזזה",
  howTo: "החליקו אריחים אל המשבצת הריקה עד שהמספרים מסודרים לפי הסדר, והמשבצת הריקה בפינה האחרונה.",
  controls: "הקישו על אריח שליד החלל, החליקו באצבע או השתמשו בחצים.",
  levels: [
    { name: "קל", hint: "3×3, ערבוב קצר" },
    { name: "בינוני", hint: "3×3, ערבוב ארוך" },
    { name: "מאתגר", hint: "4×4 עם 15 אריחים" },
  ],
  lives: 0,
  rounds: () => 2,
  stars: ({ won, mistakes }) => (!won ? 0 : mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1),
  roundLabel: "לוח",
  theme: ["#35b8ff", "#7c3aed"],
  Play,
});

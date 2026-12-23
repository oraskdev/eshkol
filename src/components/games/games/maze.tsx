"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys, useSwipe, type Dir } from "../engine/hooks";
import { makeMaze, mazeCoins, mazeSeconds, mazeSize, mazeStep, type Maze } from "@/lib/games/grids";
import "./games.css";
import "./fix-maze.css";

/** `round` is the number of the maze in the level (0, 1, 2): each one is a size bigger than the last. */
function fresh(level: number, round: number) {
  const n = mazeSize(level, round);
  const maze = makeMaze(n, n, Math.random);
  return { maze, coins: mazeCoins(maze, 3, Math.random), seconds: mazeSeconds(level, round) };
}

function Walls({ maze }: { maze: Maze }) {
  const d: string[] = [];
  for (let i = 0; i < maze.w * maze.h; i++) {
    const x = i % maze.w, y = Math.floor(i / maze.w);
    const [t, r, b, l] = maze.walls[i];
    if (t && y === 0) d.push(`M${x} ${y}h1`);
    if (l && x === 0) d.push(`M${x} ${y}v1`);
    if (r) d.push(`M${x + 1} ${y}v1`);
    if (b) d.push(`M${x} ${y + 1}h1`);
  }
  return <path d={d.join("")} stroke="#3a157a" strokeWidth={0.12} strokeLinecap="round" fill="none" />;
}

function Play({ api }: PlayProps) {
  const round = useRef(0);
  const [{ maze, coins, seconds }, setLevelMaze] = useState(() => fresh(api.level, 0));
  const [pos, setPos] = useState(0);
  const [got, setGot] = useState<number[]>([]);
  const [mazeKey, setMazeKey] = useState(0);
  const [done, setDone] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const exit = maze.w * maze.h - 1;
  const leave = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(leave.current), []);

  function next() {
    setLevelMaze(fresh(api.level, round.current));
    setPos(0);
    setGot([]);
    setDone(false);
    setMazeKey((k) => k + 1);
  }
  const left = useCountdown(seconds, !api.paused && !done, () => {
    api.miss("נגמר הזמן במבוך הזה. הנה מבוך חדש באותו גודל.");
    next();
  }, mazeKey);

  function step(d: Dir) {
    if (api.paused || done) return;
    const n = mazeStep(maze, pos, d);
    if (n === pos) { api.sfx("tap"); return; }
    setPos(n);
    const at = { x: ((n % maze.w) + 0.5) / maze.w * 100, y: 14 + (Math.floor(n / maze.w) + 0.5) / maze.h * 80 };
    if (coins.includes(n) && !got.includes(n)) {
      setGot([...got, n]);
      api.hit(15, at);
    }
    if (n === exit) {
      setDone(true);
      api.hit(20 + Math.round(left), at);
      leave.current = window.setTimeout(() => {
        round.current += 1;
        api.roundDone("יצאתם מהמבוך! הבא גדול יותר");
        next();
      }, api.reducedMotion ? 300 : 800);
    }
  }
  useKeys((e) => { const d = keyDir(e); if (d) { e.preventDefault(); step(d); } }, !api.paused);
  useSwipe(field, step, !api.paused);

  const px = pos % maze.w, py = Math.floor(pos / maze.w);
  const grid = useMemo(() => <Walls maze={maze} />, [maze]);
  return (
    <div className="mz">
      <p className="ag-prompt">הגיעו לדלת הירוקה · אספו מטבעות בדרך</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / seconds) * 100 + "%" }} /></div>
      <div ref={field} className="mz-field" dir="ltr">
        <svg viewBox={`-0.2 -0.2 ${maze.w + 0.4} ${maze.h + 0.4}`} role="img" aria-label={"מבוך " + maze.w + " על " + maze.h + ". אתם בשורה " + (py + 1) + " טור " + (px + 1)}>
          <rect x={maze.w - 1 + 0.12} y={maze.h - 1 + 0.12} width={0.76} height={0.76} rx={0.12} fill="#2fcf6f" />
          {coins.filter((c) => !got.includes(c)).map((c) => (
            <circle key={c} cx={(c % maze.w) + 0.5} cy={Math.floor(c / maze.w) + 0.5} r={0.24} fill="#ffc531" stroke="#d99a00" strokeWidth={0.06} className="mz-coin" />
          ))}
          {grid}
          <g className="mz-hero" style={{ transform: `translate(${px + 0.5}px, ${py + 0.5}px)` }}>
            <circle r={0.32} fill="#ff5fa2" />
            <circle cx={-0.1} cy={-0.06} r={0.06} fill="#231942" />
            <circle cx={0.1} cy={-0.06} r={0.06} fill="#231942" />
          </g>
        </svg>
      </div>
      <div className="mz-pad" dir="ltr" role="group" aria-label="כפתורי כיוון">
        <button type="button" className="mz-up" onClick={() => step("up")} aria-label="למעלה">▲</button>
        <button type="button" className="mz-left" onClick={() => step("left")} aria-label="שמאלה">◀</button>
        <button type="button" className="mz-right" onClick={() => step("right")} aria-label="ימינה">▶</button>
        <button type="button" className="mz-down" onClick={() => step("down")} aria-label="למטה">▼</button>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "maze",
  title: "המבוך הסגור",
  howTo: "הובילו את הכדור הוורוד מהפינה העליונה אל הדלת הירוקה לפני שהזמן נגמר. מטבעות בדרך שווים נקודות. כל מבוך חדש וגדול יותר מהקודם. מבוך שהזמן שלו נגמר עולה לב.",
  controls: "חצים או WASD, החלקה על המבוך או כפתורי הכיוון.",
  levels: [
    { name: "קל", hint: "מבוכים 5×5, 6×6 ו־7×7" },
    { name: "בינוני", hint: "מבוכים 7×7, 8×8 ו־9×9" },
    { name: "מאתגר", hint: "מבוכים 9×9, 10×10 ו־11×11" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "מבוך",
  theme: ["#2fcf6f", "#4f1ba8"],
  Play,
});

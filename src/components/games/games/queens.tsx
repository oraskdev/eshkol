"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { queenAttacks, queenConflict, queensDone, queensRound, type Cell } from "@/lib/games/boards";
import { unseen } from "@/lib/games/grids";
import { boardPoints, isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-queens.css";

function Crown({ fixed }: { fixed?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M7 30 5 12l9 7 6-11 6 11 9-7-2 18Z" fill={fixed ? "#7c3aed" : "#ffc531"} stroke={fixed ? "#3a157a" : "#b37b00"} strokeWidth="2" strokeLinejoin="round" />
      <rect x="7" y="30" width="26" height="5" rx="2" fill={fixed ? "#3a157a" : "#d99a00"} />
      <circle cx="20" cy="22" r="2.5" fill="#ff5fa2" />
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => queensRound(api.level, Math.random), (q) => q.fixed.r + "," + q.fixed.c + ":" + q.solution.join(""), used.current);
  const [board, setBoard] = useState(deal);
  const clashTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(clashTimer.current), []);
  const h = useHistory<Cell[]>(() => []);
  const flow = useBoards(api);
  const [cursor, setCursor] = useState(0);
  const [clash, setClash] = useState<{ a: Cell; b: Cell } | null>(null);
  const n = board.n;
  const hints = api.level < 2;
  const queens = [board.fixed, ...h.now];
  const at = (r: number, c: number) => queens.findIndex((q) => q.r === r && q.c === c);
  const isFixed = (r: number, c: number) => board.fixed.r === r && board.fixed.c === c;

  function tap(i: number) {
    if (api.paused || flow.busy) return;
    const r = Math.floor(i / n), c = i % n;
    setCursor(i);
    if (isFixed(r, c)) { api.announce("המלכה הסגולה קבועה במקומה"); return; }
    const k = at(r, c);
    if (k > 0) {
      api.sfx("tap");
      h.push(h.now.filter((q) => !(q.r === r && q.c === c)));
      return;
    }
    const enemy = queenConflict(queens, { r, c });
    if (enemy) {
      setClash({ a: enemy, b: { r, c } });
      const how = enemy.r === r ? "היא באותה שורה" : enemy.c === c ? "היא באותו טור" : "היא באותו אלכסון";
      api.miss("כאן אי אפשר: המלכה שבשורה " + (enemy.r + 1) + " מאיימת על המשבצת, " + how + ".");
      window.clearTimeout(clashTimer.current);
      clashTimer.current = window.setTimeout(() => setClash(null), 1000);
      return;
    }
    api.sfx("pop");
    const next = [...h.now, { r, c }];
    h.push(next);
    if (queensDone(n, [board.fixed, ...next])) {
      const moves = h.moves + 1;
      flow.solve(boardPoints(moves, n - 1), "כל " + n + " המלכות בטוחות!", { x: 50, y: 50 }, () => {
        setBoard(deal());
        h.load([]);
      });
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const r = Math.floor(cursor / n), c = cursor % n;
      const next = d === "up" ? (r > 0 ? cursor - n : cursor) : d === "down" ? (r < n - 1 ? cursor + n : cursor) : d === "left" ? (c > 0 ? cursor - 1 : cursor) : c < n - 1 ? cursor + 1 : cursor;
      setCursor(next);
      (document.querySelector(`[data-q="${next}"]`) as HTMLElement | null)?.focus();
    } else if (isUndoKey(e)) { e.preventDefault(); h.undo(); }
  }, !api.paused);

  const threatened = (r: number, c: number) => hints && at(r, c) < 0 && queens.some((q) => queenAttacks(q, { r, c }));
  const inClash = (r: number, c: number) => !!clash && ((clash.a.r === r && clash.a.c === c) || (clash.b.r === r && clash.b.c === c));
  const onRay = (r: number, c: number) => !!clash && queenAttacks(clash.a, { r, c }) && queenAttacks(clash.b, { r, c }) &&
    Math.min(clash.a.r, clash.b.r) <= r && r <= Math.max(clash.a.r, clash.b.r) && Math.min(clash.a.c, clash.b.c) <= c && c <= Math.max(clash.a.c, clash.b.c);

  const stuck = hints ? Array.from({ length: n }, (_, r) => r).find((r) => !queens.some((q) => q.r === r) && Array.from({ length: n }, (_, c) => c).every((c) => threatened(r, c))) : undefined;

  return (
    <div className="qn">
      <p className="ag-prompt pk-prompt">הציבו {n} מלכות שלא מאיימות זו על זו</p>
      <PuzzleBar moves={h.moves} onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0 && !flow.busy}>
        <span className="pk-moves">מלכות <b>{queens.length}</b>/{n}</span>
      </PuzzleBar>
      <div className={"qn-board" + (flow.busy ? " is-solved" : "")} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} dir="ltr" role="group" aria-label={"לוח " + n + " על " + n}>
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n), c = i % n;
          const q = at(r, c) >= 0;
          return (
            <button
              key={i}
              type="button"
              data-q={i}
              tabIndex={i === cursor ? 0 : -1}
              className={"qn-cell" + ((r + c) % 2 ? " is-dark" : "") + (threatened(r, c) ? " is-hot" : "") + (inClash(r, c) ? " is-clash" : "") + (onRay(r, c) ? " is-ray" : "")}
              onClick={() => tap(i)}
              aria-label={"שורה " + (r + 1) + " טור " + (c + 1) + (q ? (isFixed(r, c) ? ", מלכה קבועה" : ", מלכה") : threatened(r, c) ? ", מאוימת" : "")}
            >
              {q && <span className={"qn-queen" + (isFixed(r, c) ? " is-fixed" : "")}><Crown fixed={isFixed(r, c)} /></span>}
            </button>
          );
        })}
      </div>
      <p className={"pk-hint" + (stuck !== undefined ? " is-warn" : "")}>{stuck !== undefined ? "בשורה " + (stuck + 1) + " לא נשארה משבצת בטוחה. הסירו מלכה או בטלו מהלך." : hints ? "משבצות עם נקודה אדומה נמצאות בטווח של מלכה. מלכה מאיימת על השורה, הטור והאלכסונים שלה." : "ברמה הזאת אין סימון של משבצות מאוימות. חשבו לפני כל הצבה!"}</p>
      <WinBurst show={flow.busy} text="מלכות בטוחות!" />
    </div>
  );
}

export default defineGame({
  slug: "queens",
  title: "מלכות בטוחות",
  howTo: "מלכה מאיימת על כל המשבצות בשורה, בטור ובאלכסונים שלה. הציבו מלכה בכל שורה כך שאף מלכה לא נמצאת בטווח של מלכה אחרת. מלכה סגולה אחת כבר קבועה בלוח. הצבה על משבצת מאוימת עולה לב; להסיר מלכה מותר תמיד.",
  controls: "הקישו על משבצת כדי להציב או להסיר מלכה. במקלדת: חצים ו־Enter, Z לביטול.",
  levels: [
    { name: "קל", hint: "לוח 4×4 עם סימון מאוימים" },
    { name: "בינוני", hint: "לוח 5×5 עם סימון מאוימים" },
    { name: "מאתגר", hint: "לוח 6×6 בלי סימונים" },
  ],
  lives: 4,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#3a157a", "#ff5fa2"],
  Play,
});

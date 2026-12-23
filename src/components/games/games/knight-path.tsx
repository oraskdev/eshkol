"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { knightRound, knightTargets, type Knight } from "@/lib/games/boards";
import { moveBudget, unseen } from "@/lib/games/grids";
import { KnightPiece, StarGem } from "./puzzle-art";
import { boardPoints, isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

type Walk = { pos: number; got: number[]; trail: number[] };

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => knightRound(api.level, Math.random), (b) => [b.start, b.stars.join(), b.blocks.join()].join("|"), used.current);
  const [k, setK] = useState<Knight>(deal);
  const h = useHistory<Walk>(() => ({ pos: k.start, got: [], trail: [k.start] }));
  const flow = useBoards(api);
  const [cursor, setCursor] = useState(k.start);
  const [bad, setBad] = useState<number | null>(null);
  const badTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  const n = k.size;
  const w = h.now;
  const moves = knightTargets(n, w.pos, k.blocks);
  const budget = moveBudget(k.par);

  function tap(i: number) {
    if (api.paused || flow.busy) return;
    setCursor(i);
    if (i === w.pos) return;
    if (k.blocks.includes(i)) { api.sfx("bad"); api.announce("על סלע אי אפשר לנחות. קפצו רק אל נקודה ירוקה"); return; }
    if (!moves.includes(i)) {
      setBad(i);
      window.clearTimeout(badTimer.current);
      badTimer.current = window.setTimeout(() => setBad(null), 450);
      api.miss("פרש קופץ כמו האות L: שתי משבצות לכיוון אחד ואחת הצידה. קפצו אל נקודה ירוקה.");
      return;
    }
    const got = k.stars.includes(i) && !w.got.includes(i) ? [...w.got, i] : w.got;
    if (got.length > w.got.length) api.sfx("pop"); else api.sfx("tap");
    const m = h.moves + 1;
    const step = { pos: i, got, trail: [...w.trail, i] };
    if (got.length === k.stars.length) {
      h.push(step);
      flow.solve(boardPoints(m, k.par), m <= k.par ? "כל הכוכבים, בהכי מעט קפיצות!" : "הפרש אסף את כל הכוכבים!", { x: (((i % n) + 0.5) / n) * 100, y: 30 + (Math.floor(i / n) / n) * 60 }, () => {
        const next = deal();
        setK(next);
        h.load({ pos: next.start, got: [], trail: [next.start] });
        setCursor(next.start);
      });
    } else if (outOfMoves(api, m, budget, "קפיצות")) { h.restart(); setCursor(k.start); }
    else h.push(step);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const r = Math.floor(cursor / n), c = cursor % n;
      const next = d === "up" ? (r > 0 ? cursor - n : cursor) : d === "down" ? (r < n - 1 ? cursor + n : cursor) : d === "left" ? (c > 0 ? cursor - 1 : cursor) : c < n - 1 ? cursor + 1 : cursor;
      setCursor(next);
      (document.querySelector(`[data-k="${next}"]`) as HTMLElement | null)?.focus();
    } else if (isUndoKey(e)) { e.preventDefault(); h.undo(); }
  }, !api.paused);

  const pr = Math.floor(w.pos / n), pc = w.pos % n;
  const pts = w.trail.map((t) => `${(t % n) + 0.5},${Math.floor(t / n) + 0.5}`).join(" ");

  return (
    <div className="kp">
      <p className="ag-prompt pk-prompt">אספו את הכוכבים בקפיצות פרש</p>
      <PuzzleBar moves={h.moves} budget={budget} label="קפיצות" onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0 && !flow.busy}>
        <span className="pk-moves">כוכבים <b>{w.got.length}</b>/{k.stars.length}</span>
      </PuzzleBar>
      <div className="kp-board" dir="ltr" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} role="group" aria-label={"לוח " + n + " על " + n}>
        <svg className="kp-trail" viewBox={`0 0 ${n} ${n}`} aria-hidden="true"><polyline points={pts} /></svg>
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n), c = i % n;
          const star = k.stars.includes(i) && !w.got.includes(i);
          const can = moves.includes(i);
          const block = k.blocks.includes(i);
          return (
            <button
              key={i}
              type="button"
              data-k={i}
              tabIndex={i === cursor ? 0 : -1}
              className={"kp-cell" + ((r + c) % 2 ? " is-dark" : "") + (can ? " is-can" : "") + (block ? " is-block" : "") + (bad === i ? " is-bad" : "")}
              onClick={() => tap(i)}
              aria-label={"שורה " + (r + 1) + " טור " + (c + 1) + (i === w.pos ? ", הפרש כאן" : "") + (star ? ", כוכב" : "") + (block ? ", חסום" : "") + (can ? ", אפשר לקפוץ לכאן" : "")}
            >
              {star && <span className="kp-star"><StarGem /></span>}
              {block && <svg viewBox="0 0 40 40" aria-hidden="true" className="kp-rock"><path d="M6 32 12 14l10-6 10 8 4 16Z" fill="#7d7891" stroke="#4b4760" strokeWidth="2" /></svg>}
            </button>
          );
        })}
        <span className="kp-knight" style={{ left: ((pc + 0.5) / n) * 100 + "%", top: ((pr + 0.5) / n) * 100 + "%", inlineSize: 100 / n + "%" }} aria-hidden="true" key={"k" + flow.board}>
          <KnightPiece />
        </span>
      </div>
      <p className="pk-hint">נקודה ירוקה: לשם הפרש יכול לקפוץ · אפשר ב־{k.par} קפיצות</p>
      <WinBurst show={flow.busy} text="כל הכוכבים!" />
    </div>
  );
}

export default defineGame({
  slug: "knight-path",
  title: "מסלול הפרש",
  howTo: "הפרש קופץ שתי משבצות בכיוון אחד ומשבצת אחת בניצב, בצורת L. אספו את כל הכוכבים בכמה שפחות קפיצות. הקשה על משבצת שהפרש לא יכול לקפוץ אליה עולה לב, וגם לוח שנגמרו בו הקפיצות.",
  controls: "הקישו על משבצת עם נקודה ירוקה כדי לקפוץ. במקלדת: חצים ו־Enter, Z לביטול.",
  levels: [
    { name: "קל", hint: "לוח 5×5 ושני כוכבים" },
    { name: "בינוני", hint: "לוח 6×6, שלושה כוכבים וסלעים" },
    { name: "מאתגר", hint: "לוח 7×7 וארבעה כוכבים" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#3a157a", "#35b8ff"],
  Play,
});

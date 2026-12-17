"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { knightRound, knightTargets, type Knight } from "@/lib/games/boards";
import { KnightPiece, StarGem } from "./puzzle-art";
import { boardPoints, isButtonKey, isUndoKey, overPar, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

type Walk = { pos: number; got: number[]; trail: number[] };

function Play({ api }: PlayProps) {
  const [k, setK] = useState<Knight>(() => knightRound(api.level, Math.random));
  const h = useHistory<Walk>(() => ({ pos: k.start, got: [], trail: [k.start] }));
  const flow = useBoards(api);
  const [cursor, setCursor] = useState(k.start);
  const [bad, setBad] = useState<number | null>(null);
  const n = k.size;
  const w = h.now;
  const moves = knightTargets(n, w.pos, k.blocks);

  function tap(i: number) {
    if (api.paused || flow.busy) return;
    setCursor(i);
    if (i === w.pos) return;
    if (k.blocks.includes(i)) { api.announce("זאת משבצת חסומה"); return; }
    if (!moves.includes(i)) {
      setBad(i);
      window.setTimeout(() => setBad(null), 450);
      api.miss("פרש זז שתי משבצות בכיוון אחד ומשבצת אחת הצידה, כמו האות L");
      return;
    }
    const got = k.stars.includes(i) && !w.got.includes(i) ? [...w.got, i] : w.got;
    if (got.length > w.got.length) api.sfx("pop"); else api.sfx("tap");
    h.push({ pos: i, got, trail: [...w.trail, i] });
    const m = h.moves + 1;
    if (got.length === k.stars.length) {
      flow.solve(boardPoints(m, k.par), "הפרש אסף את כל הכוכבים!", { x: (((i % n) + 0.5) / n) * 100, y: 30 + (Math.floor(i / n) / n) * 60 }, () => {
        const next = knightRound(api.level, Math.random);
        setK(next);
        h.load({ pos: next.start, got: [], trail: [next.start] });
        setCursor(next.start);
      });
    } else overPar(api, m, k.par);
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
      <p className="ag-prompt pk-prompt">אספו את כל הכוכבים בקפיצות של פרש</p>
      <PuzzleBar moves={h.moves} par={k.par} parLabel="אפשר ב־" onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0}>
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
      <p className="pk-hint">נקודות ירוקות מראות לאן הפרש יכול לקפוץ עכשיו. סלעים חוסמים נחיתה.</p>
      <WinBurst show={flow.busy} text="כל הכוכבים!" />
    </div>
  );
}

export default defineGame({
  slug: "knight-path",
  title: "מסלול הפרש",
  howTo: "הפרש קופץ שתי משבצות בכיוון אחד ומשבצת אחת בניצב, בצורת L. אספו את כל הכוכבים בכמה שפחות קפיצות.",
  controls: "הקישו על משבצת עם נקודה ירוקה כדי לקפוץ. במקלדת: חצים ו־Enter, Z לביטול.",
  levels: [
    { name: "קל", hint: "לוח 5×5 ושני כוכבים" },
    { name: "בינוני", hint: "לוח 6×6, שלושה כוכבים וסלעים" },
    { name: "מאתגר", hint: "לוח 7×7 וארבעה כוכבים" },
  ],
  lives: 0,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#3a157a", "#35b8ff"],
  Play,
});

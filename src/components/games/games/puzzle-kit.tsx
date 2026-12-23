"use client";
// Shared pieces for the turn-based puzzle games: undo history, the moves/par bar,
// a short celebration when a board is solved and the move-to-next-board flow.
import { useEffect, useRef, useState } from "react";
import type { GameApi } from "../engine/types";
import "./rebuilt.css";

/** Board history: the current state is the last entry; undo pops it. */
export function useHistory<T>(init: () => T) {
  const [stack, setStack] = useState<T[]>(() => [init()]);
  return {
    now: stack[stack.length - 1],
    moves: stack.length - 1,
    push(s: T) { setStack((st) => [...st, s]); },
    undo() { setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)); },
    restart() { setStack((st) => [st[0]]); },
    load(s: T) { setStack([s]); },
  };
}

/** Points for a solved board: full points at par, fewer for each extra move. */
export const boardPoints = (moves: number, par: number, base = 100) => Math.max(20, base - Math.max(0, moves - par) * 8);

/** Every third move over par costs the streak and a star, like the lights board. */
export function overPar(api: GameApi, moves: number, par: number) {
  if (moves > par && (moves - par) % 3 === 0) api.miss("עברתם את מספר המהלכים המומלץ. אפשר לבטל מהלך ולחשוב שוב");
}

/**
 * Move budget for the puzzles that are lost by aimless play. Call it after a move that did not solve the
 * board. It warns once when three moves are left; when none are left it costs a heart and returns true,
 * and the caller puts the board back to its start. Undo gives moves back, thinking time costs nothing.
 */
export function outOfMoves(api: GameApi, moves: number, budget: number, unit = "מהלכים") {
  if (moves >= budget) {
    api.miss("נגמרו " + budget + " ה" + unit + ", והכול חזר להתחלה. כדאי לתכנן כמה צעדים קדימה.");
    return true;
  }
  if (budget - moves === 3) api.announce("נשארו רק 3 " + unit + ". אפשר לבטל או להתחיל מחדש.");
  return false;
}

/**
 * Where an element sits on the stage, as the percentages `api.hit` expects, so a "+points" popup appears on it.
 * `raise` lifts the spot by that many pixels (lowers it when negative): quick taps that land on the same
 * place pass different lifts, so their popups stand apart instead of on top of each other.
 */
export function stageSpot(el: Element | null | undefined, raise = 0): { x: number; y: number } | undefined {
  const stage = el?.closest(".arcade-stage");
  if (!el || !stage) return undefined;
  const a = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  if (!s.width || !s.height) return undefined;
  const pct = (v: number) => Math.max(8, Math.min(92, Math.round(v * 100)));
  return { x: pct((a.left + a.width / 2 - s.left) / s.width), y: pct((a.top + a.height / 2 - raise - s.top) / s.height) };
}

/** Enter and Space on a focused button already click it; global key handlers skip them. */
export const isButtonKey = (e: KeyboardEvent) =>
  (e.key === "Enter" || e.key === " ") && (e.target as HTMLElement | null)?.tagName === "BUTTON";

export const isUndoKey = (e: KeyboardEvent) => e.key === "Backspace" || e.key === "z" || e.key === "Z" || e.key === "ז";

/**
 * Solve flow: `solve` scores the board, shows the burst, then finishes the round and
 * loads the next board. `busy` is true while the burst is on screen.
 */
export function useBoards(api: GameApi) {
  const [busy, setBusy] = useState(false);
  const [board, setBoard] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return {
    busy,
    board,
    solve(points: number, message: string, at?: { x: number; y: number }, next?: () => void) {
      if (busy) return;
      setBusy(true);
      api.hit(points, at ?? { x: 50, y: 40 });
      api.sfx("level");
      timer.current = window.setTimeout(() => {
        setBusy(false);
        setBoard((b) => b + 1);
        next?.();
        api.roundDone(message);
      }, api.reducedMotion ? 350 : 1300);
    },
  };
}

export function PuzzleBar({ moves, par, parLabel = "הכי מעט: ", budget, label = "מהלכים", onUndo, onRestart, canUndo, children }: {
  moves: number; par?: number; parLabel?: string;
  /** Moves allowed on this board; shown as "moves/budget". */
  budget?: number;
  label?: string; onUndo?: () => void; onRestart?: () => void; canUndo?: boolean; children?: React.ReactNode;
}) {
  const good = par !== undefined && moves <= par;
  return (
    <div className="pk-bar">
      <span className={"pk-moves" + (par !== undefined && !good ? " is-over" : "")} aria-live="off">
        {label} <span dir="ltr"><b>{moves}</b>{budget !== undefined && "/" + budget}</span>
        {par !== undefined && <small> · {parLabel}{par}</small>}
      </span>
      {children}
      <span className="pk-tools">
        {onUndo && (
          <button type="button" className="pk-btn" onClick={onUndo} disabled={!canUndo} aria-label="ביטול המהלך האחרון (מקש Z)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>ביטול</span>
          </button>
        )}
        {onRestart && (
          <button type="button" className="pk-btn" onClick={onRestart} disabled={!canUndo} aria-label="התחלת הלוח מחדש">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>מחדש</span>
          </button>
        )}
      </span>
    </div>
  );
}

/** Stars and a word that burst over the board when it is solved. */
export function WinBurst({ show, text = "פתרתם!" }: { show: boolean; text?: string }) {
  if (!show) return null;
  return (
    <div className="pk-burst" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ "--a": i * 36 + "deg", animationDelay: (i % 3) * 0.06 + "s" } as React.CSSProperties}>
          <path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6Z" />
        </svg>
      ))}
      <b>{text}</b>
    </div>
  );
}

/** A thin bar that shows the time left for the current board. */
export function TimeBar({ left, total }: { left: number; total: number }) {
  return (
    <div className="ag-bar" aria-hidden="true">
      {/* Redrawn every frame: a CSS transition here would restart on every frame and freeze the bar. */}
      <i style={{ inlineSize: Math.max(0, (left / total) * 100) + "%", transition: "none" }} />
    </div>
  );
}

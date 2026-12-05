"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { board, startPuzzle, type Position } from "@/lib/learning/puzzle-engine";
import { ART_SLUGS, PuzzleArt } from "./PuzzleArt";
import "./puzzle-player.css";

// The puzzle engine is pure, so every game runs in the browser: no account, no network per move.
function opening(slug: string): Position {
  const s = startPuzzle(slug).slice();
  if (slug === "garden-memory-pairs") s[3] = Math.floor(Math.random() * 6);
  return s;
}
const grid = (line: string) => !/[֐-׿]/.test(line) && /\S\s{2,}\S/.test(line);

export function PuzzlePlayer({ slug, title }: { slug: string; title: string }) {
  const [history, setHistory] = useState<Position[]>(() => [startPuzzle(slug)]);
  const [stuck, setStuck] = useState(false);
  const logged = useRef(false);
  useEffect(() => {
    // Random layouts are chosen after hydration so server and client markup agree.
    if (slug === "garden-memory-pairs") setHistory([opening(slug)]);
  }, [slug]);
  const state = history[history.length - 1];
  const b = useMemo(() => board(slug, state), [slug, state]);
  const moves = history.length - 1;

  function play(label: string) {
    const move = b.turns.find((t) => t.label === label);
    if (!move) return;
    const same = String(move.next) === String(state);
    setStuck(same);
    if (!same) setHistory((h) => [...h, move.next]);
    if (!logged.current) {
      logged.current = true;
      // Signed-in learners keep their activity history; anonymous play needs nothing.
      fetch("/api/learning/auth", { credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((s) =>
          s?.signedIn
            ? fetch("/api/learning/action", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug: "game-" + slug, action: "play" }),
              })
            : null,
        )
        .catch(() => {});
    }
  }
  function restart() {
    setStuck(false);
    setHistory([opening(slug)]);
  }
  function undo() {
    setStuck(false);
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  }

  const lines = b.view.split("\n");
  return (
    <section className="puzzle-player" aria-label={"משחק: " + title}>
      <div className="puzzle-status" aria-live="polite">
        <span>מהלכים: {moves}</span>
        {b.won ? (
          <strong className="puzzle-win">כל הכבוד! פתרתם את האתגר ב־{moves} מהלכים 🎉</strong>
        ) : b.turns.length === 0 ? (
          <strong>אין מהלך נוסף. נסו לבטל צעד או להתחיל מחדש.</strong>
        ) : stuck ? (
          <strong>המהלך הזה עוד לא אפשרי. נסו צעד אחר.</strong>
        ) : (
          <span>בחרו את המהלך הבא</span>
        )}
      </div>
      {ART_SLUGS.has(slug) && (
        <div className="puzzle-art" aria-hidden="true">
          <PuzzleArt slug={slug} state={state} turns={b.won ? [] : b.turns} onPlay={play} />
        </div>
      )}
      <div className={ART_SLUGS.has(slug) ? "puzzle-board puzzle-board-compact" : "puzzle-board"}>
        {lines.map((line, i) => (
          <div key={i} className={grid(line) ? "puzzle-row puzzle-grid" : "puzzle-row"}>
            {line}
          </div>
        ))}
      </div>
      {!b.won && b.turns.length > 0 && (
        <div className="puzzle-moves" role="group" aria-label="מהלכים אפשריים">
          {b.turns.map((t) => (
            <button key={t.label} type="button" onClick={() => play(t.label)}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div className="puzzle-controls">
        <button type="button" onClick={undo} disabled={moves === 0}>
          ↶ ביטול מהלך
        </button>
        <button type="button" onClick={restart}>
          ↻ התחלה מחדש
        </button>
      </div>
    </section>
  );
}

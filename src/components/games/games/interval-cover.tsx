"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { coverCounts, coverRound, coverShelf, type Cover } from "@/lib/games/number-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-interval-cover.css";

const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531", "#14b8a6", "#e53935", "#6366f1", "#a3e635", "#f472b6"];

type Board = { c: Cover; rows: number[] };

/** A new line with its shelf. The shelf is shuffled so that the exact cover is never one row read from left to right. */
function deal(level: number, used: Set<string>): Board {
  const c = coverRound(level, Math.random, used);
  return { c, rows: coverShelf(c, Math.random) };
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [board, setBoard] = useState<Board>(() => deal(api.level, used.current));
  const { c, rows } = board;
  const [on, setOn] = useState<boolean[]>(() => c.pieces.map(() => false));
  const [bad, setBad] = useState<number | null>(null);
  const [warn, setWarn] = useState("");
  const [cursor, setCursor] = useState(0);
  const [moves, setMoves] = useState(0);
  const flow = useBoards(api);
  // Pieces that already cost a heart on this line: trying the same blocked piece again is free.
  const blamed = useRef(new Set<number>());
  const badTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  const counts = coverCounts(c.n, c.pieces, on);
  const nRows = Math.max(...rows) + 1;
  const covered = counts.filter((x) => x === 1).length;
  const w = 100 / c.n;

  function toggle(i: number) {
    if (api.paused || flow.busy) return;
    setCursor(i);
    const p = c.pieces[i];
    const next = on.slice();
    next[i] = !on[i];
    if (next[i]) {
      const block = c.pieces.find((q, j) => on[j] && q.a <= p.b && p.a <= q.b);
      if (block) {
        // The piece bounces back. Ranges are written in words: a dash between numbers flips in Hebrew text.
        const name = (q: { a: number; b: number }) => (q.a === q.b ? "המקטע של " + q.a : "המקטע מ־" + q.a + " עד " + q.b);
        const text = name(p) + " עולה על " + name(block) + " שכבר על הישר";
        setBad(i);
        setWarn(text + ". הרימו אחד מהם או בחרו מקטע אחר.");
        window.clearTimeout(badTimer.current);
        badTimer.current = window.setTimeout(() => setBad(null), 450);
        if (blamed.current.has(i)) api.sfx("bad");
        else {
          blamed.current.add(i);
          api.miss(text + ".");
        }
        return;
      }
      api.sfx("pop");
    } else api.sfx("tap");
    setWarn("");
    setOn(next);
    setMoves((m) => m + 1);
    const nc = coverCounts(c.n, c.pieces, next);
    if (nc.every((x) => x === 1)) {
      flow.solve(30 + c.n * 3 - Math.max(0, moves + 1 - c.solution.length) * 3, "הישר מכוסה בדיוק פעם אחת!", { x: 50, y: 70 }, () => {
        const nb = deal(api.level, used.current);
        blamed.current.clear();
        setBoard(nb);
        setOn(nb.c.pieces.map(() => false));
        setWarn("");
        setMoves(0);
        setCursor(0);
      });
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const order = c.pieces.map((_, i) => i).sort((x, y) => c.pieces[x].a - c.pieces[y].a || rows[x] - rows[y]);
      const at = order.indexOf(cursor);
      const next = order[(at + (d === "right" || d === "down" ? 1 : order.length - 1)) % order.length];
      setCursor(next);
      (document.querySelector(`[data-seg="${next}"]`) as HTMLElement | null)?.focus();
    }
  }, !api.paused);

  const piece = (i: number, placed: boolean) => {
    const p = c.pieces[i];
    return (
      <button
        key={i + (placed ? "p" : "s")}
        type="button"
        data-seg={placed ? undefined : i}
        tabIndex={placed ? -1 : i === cursor ? 0 : -1}
        className={"ic-seg" + (placed ? " is-placed" : on[i] ? " is-ghost" : "") + (bad === i ? " is-bad" : "")}
        style={{ left: (p.a - 1) * w + "%", inlineSize: (p.b - p.a + 1) * w + "%", top: placed ? undefined : rows[i] * 3.1 + "rem", "--seg": HUES[i % HUES.length] } as React.CSSProperties}
        onClick={() => toggle(i)}
        aria-pressed={on[i]}
        aria-label={"מקטע מ־" + p.a + " עד " + p.b + (on[i] ? ", מונח על הישר. הקישו כדי להרים" : "")}
      >
        <span>{p.a === p.b ? p.a : p.a + "–" + p.b}</span>
      </button>
    );
  };

  return (
    <div className={"ic is-n" + c.n}>
      <p className="ag-prompt pk-prompt">כסו כל משבצת מ־1 עד {c.n} בדיוק פעם אחת</p>
      <div className="pk-bar"><span className="pk-moves">מכוסות <b>{covered}</b>/{c.n}</span><span className="pk-moves">מהלכים <b>{moves}</b></span></div>
      <div className="ic-area" dir="ltr" style={{ "--n": c.n } as React.CSSProperties}>
        <div className="ic-shelf" style={{ blockSize: nRows * 3.1 + "rem" }}>
          {c.pieces.map((_, i) => piece(i, false))}
        </div>
        <div className="ic-line">
          {counts.map((x, j) => (
            <span key={j} className={"ic-cell" + (x === 1 ? " is-one" : "")} style={{ left: j * w + "%", inlineSize: w + "%" }}>{j + 1}</span>
          ))}
          {c.pieces.map((_, i) => (on[i] ? piece(i, true) : null))}
        </div>
      </div>
      <p className={"pk-hint" + (warn ? " is-warn" : "")} aria-live="polite">{warn || "הקישו על מקטע כדי להניח אותו על הישר או להרים אותו. מקטעים לא יכולים לעלות זה על זה."}</p>
      <WinBurst show={flow.busy} text="כיסוי מושלם!" />
    </div>
  );
}

export default defineGame({
  slug: "interval-cover",
  title: "כיסוי הישר",
  howTo: "מעל הישר יש מקטעים, וכל מקטע מכסה משבצות מסוימות. בחרו מקטעים שמכסים כל משבצת פעם אחת בדיוק: בלי חורים ובלי חפיפות. חלק מהמקטעים מיותרים.",
  controls: "הקישו על מקטע כדי להניח או להרים אותו. במקלדת: חצים לבחירה ו־Enter.",
  levels: [
    { name: "קל", hint: "ישר של 6 משבצות" },
    { name: "בינוני", hint: "ישר של 10 משבצות" },
    { name: "מאתגר", hint: "ישר של 14 משבצות והרבה מקטעים מיותרים" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [90, 120, 150][l],
  roundLabel: "ישר",
  theme: ["#14b8a6", "#7c3aed"],
  Play,
});

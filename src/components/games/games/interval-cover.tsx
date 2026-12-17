"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { coverCounts, coverRound, type Cover, type Segment } from "@/lib/games/number-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";

const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531", "#14b8a6", "#e53935", "#6366f1", "#a3e635", "#f472b6"];

/** Greedy rows so pieces on the shelf never overlap each other. */
function shelfRows(pieces: Segment[]): number[] {
  const ends: number[] = [];
  const order = pieces.map((p, i) => i).sort((x, y) => pieces[x].a - pieces[y].a);
  const row = Array(pieces.length).fill(0);
  for (const i of order) {
    let r = ends.findIndex((e) => e < pieces[i].a);
    if (r < 0) { r = ends.length; ends.push(0); }
    ends[r] = pieces[i].b;
    row[i] = r;
  }
  return row;
}

function Play({ api }: PlayProps) {
  const [c, setC] = useState<Cover>(() => coverRound(api.level, Math.random));
  const [on, setOn] = useState<boolean[]>(() => c.pieces.map(() => false));
  const [bad, setBad] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [moves, setMoves] = useState(0);
  const flow = useBoards(api);
  const counts = coverCounts(c.n, c.pieces, on);
  const rows = shelfRows(c.pieces);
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
      const clash = counts.slice(p.a - 1, p.b).some((x) => x > 0);
      if (clash) {
        setBad(i);
        window.setTimeout(() => setBad(null), 450);
        api.miss("המקטע " + p.a + "–" + p.b + " עולה על משבצת שכבר מכוסה");
        return;
      }
      api.sfx("pop");
    } else api.sfx("tap");
    setOn(next);
    setMoves((m) => m + 1);
    const nc = coverCounts(c.n, c.pieces, next);
    if (nc.every((x) => x === 1)) {
      flow.solve(30 + c.n * 3 - Math.max(0, moves + 1 - c.solution.length) * 3, "הישר מכוסה בדיוק פעם אחת!", { x: 50, y: 70 }, () => {
        const nc2 = coverRound(api.level, Math.random);
        setC(nc2);
        setOn(nc2.pieces.map(() => false));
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
    <div className="ic">
      <p className="ag-prompt pk-prompt">כסו כל משבצת מ־1 עד {c.n} בדיוק פעם אחת</p>
      <div className="pk-bar"><span className="pk-moves">מכוסות <b>{covered}</b>/{c.n}</span><span className="pk-moves">מהלכים <b>{moves}</b></span></div>
      <div className="ic-area" dir="ltr">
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
      <p className="pk-hint">הקישו על מקטע כדי להוריד אותו אל הישר, ועל מקטע שעל הישר כדי להרים אותו. מקטעים לא יכולים לעלות זה על זה.</p>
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

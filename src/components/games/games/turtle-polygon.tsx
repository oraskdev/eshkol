"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { edgeHeading, outlineClockwise, outlineKey, sameHeading, TURN_CHOICES, turtleRound, type Outline } from "@/lib/games/code-puzzles";
import { moveBudget, unseen } from "@/lib/games/grids";
import { boardPoints, isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-turtle-polygon.css";

type T = { v: number; h: number; drawn: number[] };
const begin = (o: Outline): T => ({ v: 0, h: edgeHeading(o, 0), drawn: [] });

function Turtle() {
  return (
    <g>
      <ellipse cx="0.42" cy="0" rx="0.16" ry="0.12" fill="#7bc96f" stroke="#2f8f44" strokeWidth="0.03" />
      {[[0.18, -0.22], [0.18, 0.22], [-0.2, -0.22], [-0.2, 0.22]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="0.1" ry="0.07" fill="#7bc96f" stroke="#2f8f44" strokeWidth="0.03" />)}
      <ellipse cx="0" cy="0" rx="0.32" ry="0.26" fill="#2f8f44" />
      <path d="M-0.2 0h0.4M0 -0.2v0.4" stroke="#7bc96f" strokeWidth="0.04" />
      <circle cx="0.48" cy="-0.05" r="0.03" fill="#231942" /><circle cx="0.48" cy="0.05" r="0.03" fill="#231942" />
    </g>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  /**
   * `round` is the number of the drawing in the level. On the grid levels the second drawing goes the
   * other way round from the first (`before`), so one of them needs left turns and the other right turns.
   */
  const deal = (round: number, before?: Outline) =>
    unseen(
      () => turtleRound(api.level, Math.random, { round, flip: before && round === 1 ? outlineClockwise(before) : undefined }),
      // On the hardest level a shape turned another way is still the same shape.
      (o) => (api.level === 2 ? o.name : outlineKey(o)),
      used.current,
    );
  const [o, setO] = useState<Outline>(() => deal(0));
  const h = useHistory<T>(() => begin(o));
  const flow = useBoards(api);
  const [bump, setBump] = useState(false);
  const bumpTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(bumpTimer.current), []);
  const free = api.level === 2;
  const t = h.now;
  const n = o.points.length;
  const budget = moveBudget(o.par);

  function commit(next: T) {
    const m = h.moves + 1;
    if (next.drawn.length === n) {
      h.push(next);
      flow.solve(boardPoints(m, o.par), "הצב צייר " + o.name + (m <= o.par ? " בהכי מעט מהלכים!" : "!"), { x: 50, y: 30 }, () => {
        const no = deal(api.round + 1, o);
        setO(no);
        h.load(begin(no));
      });
    } else if (outOfMoves(api, m, budget)) h.restart();
    else h.push(next);
  }

  function forward() {
    if (api.paused || flow.busy) return;
    const ahead = !t.drawn.includes(t.v) && sameHeading(t.h, edgeHeading(o, t.v));
    const prev = (t.v - 1 + n) % n;
    const back = !t.drawn.includes(prev) && sameHeading(t.h, edgeHeading(o, prev) + 180);
    if (!ahead && !back) {
      setBump(true);
      window.clearTimeout(bumpTimer.current);
      bumpTimer.current = window.setTimeout(() => setBump(false), 420);
      api.miss(free ? "בכיוון הזה הצב יוצא מהקו המקווקו. בטלו את הפנייה ובחרו זווית אחרת." : "בכיוון הזה הצב יוצא מהקו המקווקו. סובבו אותו קודם.");
      return;
    }
    api.sfx("pop");
    commit(ahead ? { ...t, v: (t.v + 1) % n, drawn: [...t.drawn, t.v] } : { ...t, v: prev, drawn: [...t.drawn, prev] });
  }

  function turn(deg: number) {
    if (api.paused || flow.busy) return;
    api.sfx("tap");
    commit({ ...t, h: t.h + deg });
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    if (e.key === "ArrowUp" || e.key === " ") { e.preventDefault(); forward(); }
    else if (!free && e.key === "ArrowRight") { e.preventDefault(); turn(90); }
    else if (!free && e.key === "ArrowLeft") { e.preventDefault(); turn(-90); }
    else if (free && /^[1-5]$/.test(e.key)) { e.preventDefault(); turn(TURN_CHOICES[Number(e.key) - 1]); }
    else if (isUndoKey(e)) { e.preventDefault(); h.undo(); }
  }, !api.paused);

  const xs = o.points.map((p) => p[0]), ys = o.points.map((p) => p[1]);
  const pad = 0.7;
  const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2];
  const size = Math.max(box[2], box[3]);
  const vb = [box[0] - (size - box[2]) / 2, box[1] - (size - box[3]) / 2, size, size];
  const sw = size / 40;
  const [px, py] = o.points[t.v];
  const outline = o.points.map((p) => p.join(",")).join(" ");

  return (
    <div className="tp">
      <p className="ag-prompt pk-prompt">ציירו: {o.name}</p>
      <PuzzleBar moves={h.moves} budget={budget} onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0 && !flow.busy} />
      <div className="tp-field">
        <svg viewBox={vb.join(" ")} role="img" aria-label={"צוירו " + t.drawn.length + " צלעות מתוך " + n}>
          {!free && Array.from({ length: Math.ceil(size) + 2 }, (_, i) => {
            const x = Math.floor(vb[0]) + i, y = Math.floor(vb[1]) + i;
            return <g key={i}><path d={`M${x} ${vb[1]}v${size}`} className="tp-grid" strokeWidth={sw / 4} /><path d={`M${vb[0]} ${y}h${size}`} className="tp-grid" strokeWidth={sw / 4} /></g>;
          })}
          <polygon points={outline} fill="none" stroke="#c9bfe3" strokeWidth={sw} strokeDasharray={`${sw * 1.5} ${sw}`} strokeLinejoin="round" />
          {t.drawn.map((i) => {
            const [a, b] = [o.points[i], o.points[(i + 1) % n]];
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#7c3aed" strokeWidth={sw * 1.6} strokeLinecap="round" className="tp-ink" />;
          })}
          <circle cx={o.points[0][0]} cy={o.points[0][1]} r={sw * 2} fill="#ffc531" stroke="#d99a00" strokeWidth={sw / 2} />
          <g className={"tp-turtle" + (bump ? " is-bump" : "")} style={{ transform: `translate(${px}px, ${py}px) rotate(${t.h}deg) scale(${size / 6})` }}>
            {/* A pointer that shows where the next step forward leads, so a turn can be checked before walking. */}
            <path d="M0.62 0h0.95M1.36 -0.14l0.24 0.14-0.24 0.14" className="tp-aim" />
            <Turtle />
          </g>
        </svg>
      </div>
      <div className={"tp-pad" + (free ? " is-free" : "")} dir="ltr" role="group" aria-label="פקודות לצב">
        {free ? (
          <>
            {TURN_CHOICES.map((a, i) => (
              <button key={a} type="button" className="ag-choice tp-turn" onClick={() => turn(a)} aria-label={"פנייה ימינה ב־" + a + " מעלות (מקש " + (i + 1) + ")"}>
                <small aria-hidden="true">↻</small>{a}°
              </button>
            ))}
            <button type="button" className="ag-choice tp-fwd" onClick={forward} aria-label="קדימה (חץ למעלה)">קדימה</button>
          </>
        ) : (
          <>
            <button type="button" className="ag-choice" onClick={() => turn(-90)} aria-label="פנייה שמאלה ב־90 מעלות (חץ שמאלה)">↺ 90°</button>
            <button type="button" className="ag-choice tp-fwd" onClick={forward} aria-label="קדימה (חץ למעלה)">קדימה</button>
            <button type="button" className="ag-choice" onClick={() => turn(90)} aria-label="פנייה ימינה ב־90 מעלות (חץ ימינה)">↻ 90°</button>
          </>
        )}
      </div>
      <p className="pk-hint">{free ? "החץ הירוק מראה לאן הצב פונה" : "הצב מצייר רק לאורך הקו המקווקו"} · אפשר ב־{o.par} מהלכים</p>
      <WinBurst show={flow.busy} text={o.name + "!"} />
    </div>
  );
}

export default defineGame({
  slug: "turtle-polygon",
  title: "הצב החוזר הביתה",
  howTo: "הצב מצייר קו בכל צעד קדימה. סובבו אותו והתקדמו לאורך הקו המקווקו עד שכל הצורה מצוירת והוא חוזר לנקודה הצהובה. ברמה המאתגרת בוחרים בעצמכם בכמה מעלות לפנות. צעד שיוצא מהקו עולה לב, וגם ציור שנגמרו בו המהלכים.",
  controls: "כפתורי פנייה וקדימה. במקלדת: חץ למעלה קדימה, חצים ימינה ושמאלה לפנייה. ברמה המאתגרת מקשים 1–5 לבחירת זווית. Z לביטול.",
  levels: [
    { name: "קל", hint: "ריבועים ומלבנים, פעם ימינה ופעם שמאלה" },
    { name: "בינוני", hint: "צורות עם פינה פנימית" },
    { name: "מאתגר", hint: "טרפז, מעוין, בית: בכל פינה זווית אחרת" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "ציור",
  theme: ["#2f8f44", "#35b8ff"],
  Play,
});

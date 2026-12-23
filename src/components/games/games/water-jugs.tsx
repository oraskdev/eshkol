"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { jugApply, jugDone, jugKey, jugNoop, jugRound, type JugMove, type Jugs } from "@/lib/games/crossings";
import { moveBudget, unseen } from "@/lib/games/grids";
import { boardPoints, isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-water-jugs.css";

function Jug({ cap, amount, max, selected, target, pouring }: { cap: number; amount: number; max: number; selected: boolean; target: number; pouring: "" | "out" | "in" }) {
  const H = 150;
  const top = 10 + (1 - cap / max) * (H - 20);
  const inner = H - 10 - top;
  const level = (amount / cap) * inner;
  return (
    <svg viewBox="0 0 80 160" className={"wj-art" + (pouring ? " is-" + pouring : "") + (selected ? " is-up" : "")} aria-hidden="true">
      <rect x="12" y={top} width="56" height={H - top} rx="10" fill="#e8f6ff" stroke={selected ? "#ffc531" : "#7aa7c7"} strokeWidth="4" />
      <rect x="16" y={H - 4 - level} width="48" height={level} rx="6" fill="#35b8ff" className="wj-water" />
      {Array.from({ length: cap - 1 }, (_, i) => {
        const y = H - 4 - ((i + 1) / cap) * inner;
        return <path key={i} d={`M16 ${y}h${i + 1 === target ? 48 : 10}`} stroke={i + 1 === target ? "#ff5fa2" : "#7aa7c7"} strokeWidth={i + 1 === target ? 2 : 1.5} strokeDasharray={i + 1 === target ? "4 3" : undefined} />;
      })}
      <text x="40" y={H - 14} textAnchor="middle" fontSize="20" fontWeight="900" fill={amount ? "#fff" : "#7aa7c7"}>{amount}</text>
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => jugRound(api.level, Math.random), jugKey, used.current);
  const [jugs, setJugs] = useState<Jugs>(deal);
  const h = useHistory(() => jugs.caps.map(() => 0));
  const flow = useBoards(api);
  const [from, setFrom] = useState<number | null>(null);
  const [anim, setAnim] = useState<{ out: number; into: number } | null>(null);
  const [noop, setNoop] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const max = Math.max(...jugs.caps);
  const s = h.now;
  const budget = moveBudget(jugs.par);

  function act(m: JugMove) {
    if (api.paused || flow.busy) return;
    const why = jugNoop(jugs.caps, s, m);
    if (why) {
      // A move that changes nothing is not counted and costs nothing, but the player is told why.
      setNoop(m.kind === "pour" ? (s[m.from] === 0 ? m.from : m.to) : m.jug);
      later(() => setNoop(null), 450);
      api.sfx("bad");
      api.announce(why);
      setFrom(null);
      return;
    }
    const next = jugApply(jugs.caps, s, m);
    api.sfx(m.kind === "empty" ? "whoosh" : "pop");
    if (m.kind === "pour") {
      setAnim({ out: m.from, into: m.to });
      later(() => setAnim(null), 500);
    }
    setFrom(null);
    const moves = h.moves + 1;
    if (jugDone(next, jugs.target)) {
      h.push(next);
      flow.solve(boardPoints(moves, jugs.par), "מדדתם בדיוק " + jugs.target + " ליטרים" + (moves <= jugs.par ? ", בהכי מעט מהלכים!" : "!"), { x: 50, y: 30 }, () => {
        const j = deal();
        setJugs(j);
        h.load(j.caps.map(() => 0));
      });
    } else if (outOfMoves(api, moves, budget)) h.restart();
    else h.push(next);
  }

  function tapJug(i: number) {
    if (api.paused || flow.busy) return;
    if (from === null) { setFrom(i); api.sfx("tap"); return; }
    if (from === i) { setFrom(null); return; }
    act({ kind: "pour", from, to: i });
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= jugs.caps.length) { e.preventDefault(); tapJug(k - 1); }
    else if ((e.key === "f" || e.key === "F" || e.key === "כ") && from !== null) { e.preventDefault(); act({ kind: "fill", jug: from }); }
    else if ((e.key === "e" || e.key === "E" || e.key === "ק") && from !== null) { e.preventDefault(); act({ kind: "empty", jug: from }); }
    else if (e.key === "Escape") setFrom(null);
    else if (isUndoKey(e)) { e.preventDefault(); setFrom(null); h.undo(); }
  }, !api.paused);

  return (
    <div className="wj">
      <p className="ag-prompt pk-prompt">מדדו בדיוק <b className="wj-target">{jugs.target} ליטרים</b> באחד הכלים</p>
      <PuzzleBar moves={h.moves} budget={budget} onUndo={() => { setFrom(null); h.undo(); }} onRestart={() => { setFrom(null); h.restart(); }} canUndo={h.moves > 0 && !flow.busy} />
      <div className="wj-row">
        {jugs.caps.map((cap, i) => (
          <div key={i + "-" + cap} className="wj-jug">
            <button
              type="button"
              className={"wj-pick" + (from === i ? " is-from" : "") + (from !== null && from !== i ? " is-to" : "") + (noop === i ? " is-noop" : "")}
              onClick={() => tapJug(i)}
              aria-pressed={from === i}
              aria-label={"כלי של " + cap + " ליטרים, יש בו " + s[i] + " (מקש " + (i + 1) + ")" + (from !== null && from !== i ? ". הקישו כדי למזוג לכאן" : "")}
            >
              <Jug cap={cap} amount={s[i]} max={max} selected={from === i} target={jugs.target} pouring={anim?.out === i ? "out" : anim?.into === i ? "in" : ""} />
              <span className="wj-cap">{cap} ל׳</span>
            </button>
            <span className="wj-acts">
              <button type="button" className="wj-act" onClick={() => act({ kind: "fill", jug: i })} aria-label={"מילוי הכלי של " + cap + " ליטרים מהברז"}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10v3H4zM14 7h4v6M18 15c-2 3-2 5 0 6 2-1 2-3 0-6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>מילוי
              </button>
              <button type="button" className="wj-act" onClick={() => act({ kind: "empty", jug: i })} aria-label={"ריקון הכלי של " + cap + " ליטרים"}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l-2 16H8ZM9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>ריקון
              </button>
            </span>
          </div>
        ))}
      </div>
      <p className="pk-hint">{from !== null ? "עכשיו הקישו על הכלי שאליו מוזגים." : "הקישו על כלי ואז על כלי אחר כדי למזוג, עד שאחד מתמלא או מתרוקן."} אפשר ב־{jugs.par} מהלכים.</p>
      <WinBurst show={flow.busy} text={jugs.target + " ליטרים!"} />
    </div>
  );
}

export default defineGame({
  slug: "water-jugs",
  title: "מודדים בדיוק",
  howTo: "אפשר רק למלא כלי עד הסוף מהברז, לרוקן אותו לגמרי או למזוג מכלי לכלי עד שאחד מהם מתמלא או מתרוקן. הגיעו לכמות המבוקשת באחד הכלים. לכל מדידה יש מספר מהלכים מוגבל: מדידה שנגמרו בה המהלכים מתחילה מחדש ועולה לב.",
  controls: "הקישו על כלי ואז על כלי אחר כדי למזוג. כפתורי מילוי וריקון מתחת לכל כלי. במקלדת: 1–3 לבחירה, F למילוי, E לריקון, Z לביטול.",
  levels: [
    { name: "קל", hint: "שני כלים קטנים, 4 עד 6 מהלכים" },
    { name: "בינוני", hint: "שני כלים גדולים יותר, 8 מהלכים" },
    { name: "מאתגר", hint: "שלושה כלים, 9 מהלכים ויותר" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "מדידה",
  theme: ["#1d8fd6", "#7c3aed"],
  Play,
});

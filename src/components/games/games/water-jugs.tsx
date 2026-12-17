"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { jugApply, jugDone, jugRound, type JugMove, type Jugs } from "@/lib/games/crossings";
import { boardPoints, isButtonKey, isUndoKey, overPar, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

const NAMES = ["הראשון", "השני", "השלישי"];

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
  const [jugs, setJugs] = useState<Jugs>(() => jugRound(api.level, Math.random));
  const h = useHistory(() => jugs.caps.map(() => 0));
  const flow = useBoards(api);
  const [from, setFrom] = useState<number | null>(null);
  const [anim, setAnim] = useState<{ out: number; into: number } | null>(null);
  const max = Math.max(...jugs.caps);
  const s = h.now;

  function act(m: JugMove, say: string) {
    if (api.paused || flow.busy) return;
    const next = jugApply(jugs.caps, s, m);
    if (next.join() === s.join()) { api.sfx("tap"); api.announce("שום דבר לא השתנה"); setFrom(null); return; }
    api.sfx(m.kind === "empty" ? "whoosh" : "pop");
    if (m.kind === "pour") {
      setAnim({ out: m.from, into: m.to });
      window.setTimeout(() => setAnim(null), 500);
    }
    setFrom(null);
    h.push(next);
    api.announce(say + ". עכשיו: " + next.join(", "));
    const moves = h.moves + 1;
    if (jugDone(next, jugs.target)) {
      flow.solve(boardPoints(moves, jugs.par), "מדדתם בדיוק " + jugs.target + " ליטרים!", undefined, () => {
        const j = jugRound(api.level, Math.random);
        setJugs(j);
        h.load(j.caps.map(() => 0));
      });
    } else overPar(api, moves, jugs.par);
  }

  function tapJug(i: number) {
    if (api.paused || flow.busy) return;
    if (from === null) { setFrom(i); api.sfx("tap"); api.announce("בחרתם את הכלי " + NAMES[i] + ". הקישו על כלי אחר כדי למזוג אליו"); return; }
    if (from === i) { setFrom(null); return; }
    act({ kind: "pour", from, to: i }, "מזגתם מהכלי " + NAMES[from] + " לכלי " + NAMES[i]);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= jugs.caps.length) { e.preventDefault(); tapJug(k - 1); }
    else if ((e.key === "f" || e.key === "F" || e.key === "כ") && from !== null) { e.preventDefault(); act({ kind: "fill", jug: from }, "מילאתם"); }
    else if ((e.key === "e" || e.key === "E" || e.key === "ק") && from !== null) { e.preventDefault(); act({ kind: "empty", jug: from }, "רוקנתם"); }
    else if (e.key === "Escape") setFrom(null);
    else if (isUndoKey(e)) { e.preventDefault(); setFrom(null); h.undo(); }
  }, !api.paused);

  return (
    <div className="wj">
      <p className="ag-prompt pk-prompt">מדדו בדיוק <b className="wj-target">{jugs.target} ליטרים</b> באחד הכלים</p>
      <PuzzleBar moves={h.moves} par={jugs.par} parLabel="אפשר ב־" onUndo={() => { setFrom(null); h.undo(); }} onRestart={() => { setFrom(null); h.restart(); }} canUndo={h.moves > 0} />
      <div className="wj-row">
        {jugs.caps.map((cap, i) => (
          <div key={i + "-" + cap} className="wj-jug">
            <button
              type="button"
              className={"wj-pick" + (from === i ? " is-from" : "") + (from !== null && from !== i ? " is-to" : "")}
              onClick={() => tapJug(i)}
              aria-pressed={from === i}
              aria-label={"כלי של " + cap + " ליטרים, יש בו " + s[i] + " (מקש " + (i + 1) + ")" + (from !== null && from !== i ? ". הקישו כדי למזוג לכאן" : "")}
            >
              <Jug cap={cap} amount={s[i]} max={max} selected={from === i} target={jugs.target} pouring={anim?.out === i ? "out" : anim?.into === i ? "in" : ""} />
              <span className="wj-cap">{cap} ל׳</span>
            </button>
            <span className="wj-acts">
              <button type="button" className="wj-act" onClick={() => act({ kind: "fill", jug: i }, "מילאתם את הכלי " + NAMES[i])} aria-label={"מילוי הכלי של " + cap + " ליטרים מהברז"}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10v3H4zM14 7h4v6M18 15c-2 3-2 5 0 6 2-1 2-3 0-6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>מילוי
              </button>
              <button type="button" className="wj-act" onClick={() => act({ kind: "empty", jug: i }, "רוקנתם את הכלי " + NAMES[i])} aria-label={"ריקון הכלי של " + cap + " ליטרים"}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l-2 16H8ZM9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>ריקון
              </button>
            </span>
          </div>
        ))}
      </div>
      <p className="pk-hint">הקישו על כלי ואז על כלי אחר כדי למזוג. מוזגים עד שהכלי השני מתמלא או שהראשון מתרוקן.</p>
      <WinBurst show={flow.busy} text={jugs.target + " ליטרים!"} />
    </div>
  );
}

export default defineGame({
  slug: "water-jugs",
  title: "מודדים בדיוק",
  howTo: "אפשר רק למלא כלי עד הסוף מהברז, לרוקן אותו לגמרי או למזוג מכלי לכלי עד שאחד מהם מתמלא או מתרוקן. הגיעו לכמות המבוקשת באחד הכלים.",
  controls: "הקישו על כלי ואז על כלי אחר כדי למזוג. כפתורי מילוי וריקון מתחת לכל כלי. במקלדת: 1–3 לבחירה, F למילוי, E לריקון, Z לביטול.",
  levels: [
    { name: "קל", hint: "שני כלים קטנים, עד 6 מהלכים" },
    { name: "בינוני", hint: "שני כלים גדולים יותר" },
    { name: "מאתגר", hint: "שלושה כלים" },
  ],
  lives: 0,
  rounds: () => 3,
  roundLabel: "מדידה",
  theme: ["#1d8fd6", "#7c3aed"],
  Play,
});

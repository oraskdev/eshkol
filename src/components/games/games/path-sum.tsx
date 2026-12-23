"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys, useSwipe } from "../engine/hooks";
import { pathNext, pathRound, type PathBoard } from "@/lib/games/boards";
import { unseen } from "@/lib/games/grids";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-path-sum.css";

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => pathRound(api.level, Math.random), (b) => b.cells.join() + ">" + b.target, used.current);
  const [p, setP] = useState<PathBoard>(deal);
  const badTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  const flashBad = (i: number) => {
    setBad(i);
    window.clearTimeout(badTimer.current);
    badTimer.current = window.setTimeout(() => setBad(null), 600);
  };
  const h = useHistory<number[]>(() => [0]);
  const flow = useBoards(api);
  const [bad, setBad] = useState<number | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const path = h.now;
  const at = path[path.length - 1];
  const sum = path.reduce((t, i) => t + p.cells[i], 0);
  const end = p.size * p.size - 1;
  const next = pathNext(p.size, at);

  function step(i: number) {
    if (api.paused || flow.busy) return;
    if (!next.includes(i)) { if (!path.includes(i)) api.announce("זזים רק משבצת אחת ימינה או למטה"); return; }
    const s = sum + p.cells[i];
    if (s > p.target) {
      flashBad(i);
      api.miss(sum + " ועוד " + p.cells[i] + " הם " + s + ", יותר מ־" + p.target + ". צריך דרך אחרת.");
      return;
    }
    if (i === end && s !== p.target) {
      flashBad(i);
      api.miss("בפינה הסכום יוצא " + s + " ולא " + p.target + ". בטלו כמה צעדים, צריך דרך אחרת.");
      return;
    }
    api.sfx("tap");
    h.push([...path, i]);
    if (i === end) {
      flow.solve(30 + p.size * 15, "הגעתם בדיוק ל־" + p.target + "!", { x: 80, y: 80 }, () => {
        setP(deal());
        h.load([0]);
      });
    }
  }

  function dir(d: "right" | "down") {
    const i = d === "right" ? (at % p.size < p.size - 1 ? at + 1 : -1) : at < p.size * (p.size - 1) ? at + p.size : -1;
    if (i >= 0) step(i);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d === "right" || d === "down") { e.preventDefault(); dir(d); }
    else if (isUndoKey(e) || d === "left" || d === "up") { e.preventDefault(); h.undo(); }
  }, !api.paused);
  useSwipe(field, (d) => (d === "right" || d === "down" ? dir(d) : h.undo()), !api.paused);

  const ratio = Math.min(1, sum / p.target);
  const ar = Math.floor(at / p.size), ac = at % p.size;
  return (
    <div className="ps">
      <p className="ag-prompt pk-prompt">לכו ימינה או למטה עד הפינה. סכום מדויק: <b className="ps-target">{p.target}</b></p>
      <PuzzleBar moves={h.moves} onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0 && !flow.busy}>
        <span className={"pk-moves ps-sum" + (sum === p.target ? " is-exact" : "")}>סכום <b>{sum}</b> / {p.target}</span>
      </PuzzleBar>
      <div className="ps-meter" aria-hidden="true"><i style={{ inlineSize: ratio * 100 + "%" }} /></div>
      <div ref={field} className="ps-grid" dir="ltr" style={{ gridTemplateColumns: `repeat(${p.size}, 1fr)`, "--n": p.size } as React.CSSProperties} role="group" aria-label="לוח המספרים">
        {p.cells.map((v, i) => {
          const on = path.includes(i);
          const can = next.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={"ps-cell" + (on ? " is-on" : "") + (can ? " is-can" : "") + (i === end ? " is-end" : "") + (bad === i ? " is-bad" : "")}
              onClick={() => step(i)}
              tabIndex={can ? 0 : -1}
              aria-label={"מספר " + v + (on ? ", במסלול" : "") + (can ? (i === at + 1 ? ", צעד ימינה" : ", צעד למטה") : "") + (i === end ? ", היעד" : "")}
            >
              {v}
            </button>
          );
        })}
        {/* The walker carries the running sum, in the corner of its square so the square's own number stays readable. */}
        <span className={"ps-ball" + (sum === p.target ? " is-exact" : "")} style={{ left: ((ac + 0.2) / p.size) * 100 + "%", top: ((ar + 0.18) / p.size) * 100 + "%" }} aria-hidden="true">{sum}</span>
      </div>
      <div className="ps-pad">
        <button type="button" className="pk-btn" onClick={() => dir("right")} aria-label="צעד ימינה">ימינה →</button>
        <button type="button" className="pk-btn" onClick={() => dir("down")} aria-label="צעד למטה">למטה ↓</button>
      </div>
      <WinBurst show={flow.busy} text={"בדיוק " + p.target + "!"} />
    </div>
  );
}

export default defineGame({
  slug: "path-sum",
  title: "שביל הסכום",
  howTo: "צאו מהפינה השמאלית העליונה והגיעו לפינה הימנית התחתונה. זזים רק ימינה או למטה, ומחברים את כל המספרים בדרך. הסכום צריך להיות בדיוק המספר המבוקש. צעד שמביא לסכום שגוי עולה לב, ויש שלושה לבבות: סכום שעובר את המספר המבוקש בדרך, או סכום לא מדויק בפינה. ביטול צעדים אינו עולה דבר.",
  controls: "הקישו על משבצת מוארת, החליקו או השתמשו בחצים ימינה ולמטה. חץ שמאלה או Z מבטלים צעד.",
  levels: [
    { name: "קל", hint: "לוח 3×3 ומספרים עד 5" },
    { name: "בינוני", hint: "לוח 4×4 ומספרים עד 9" },
    { name: "מאתגר", hint: "לוח 5×5, הרבה דרכים" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [120, 150, 180][l],
  roundLabel: "שביל",
  theme: ["#ff8a3d", "#7c3aed"],
  Play,
});

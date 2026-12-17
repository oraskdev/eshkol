"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys, useSwipe } from "../engine/hooks";
import { pathNext, pathRound, type PathBoard } from "@/lib/games/boards";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

function Play({ api }: PlayProps) {
  const [p, setP] = useState<PathBoard>(() => pathRound(api.level, Math.random));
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
      setBad(i);
      window.setTimeout(() => setBad(null), 500);
      api.miss("הסכום יהיה " + s + ", יותר מ־" + p.target + ". נסו דרך אחרת");
      return;
    }
    if (i === end && s !== p.target) {
      setBad(i);
      window.setTimeout(() => setBad(null), 500);
      api.miss("הגעתם לסוף עם " + s + " ולא " + p.target + ". בטלו כמה צעדים ונסו דרך אחרת");
      return;
    }
    api.sfx("tap");
    h.push([...path, i]);
    if (i === end) {
      flow.solve(30 + p.size * 15, "הגעתם בדיוק ל־" + p.target + "!", { x: 80, y: 80 }, () => {
        setP(pathRound(api.level, Math.random));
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
      <p className="ag-prompt pk-prompt">מהפינה העליונה לפינה התחתונה, רק ימינה או למטה. סכום מדויק: <b className="ps-target">{p.target}</b></p>
      <PuzzleBar moves={h.moves} onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0}>
        <span className={"pk-moves ps-sum" + (sum === p.target ? " is-exact" : "")}>סכום <b>{sum}</b> / {p.target}</span>
      </PuzzleBar>
      <div className="ps-meter" aria-hidden="true"><i style={{ inlineSize: ratio * 100 + "%" }} /></div>
      <div ref={field} className="ps-grid" dir="ltr" style={{ gridTemplateColumns: `repeat(${p.size}, 1fr)` }} role="group" aria-label="לוח המספרים">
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
        <span className="ps-ball" style={{ left: ((ac + 0.5) / p.size) * 100 + "%", top: ((ar + 0.5) / p.size) * 100 + "%" }} aria-hidden="true" />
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
  howTo: "צאו מהפינה השמאלית העליונה והגיעו לפינה הימנית התחתונה. זזים רק ימינה או למטה, ומחברים את כל המספרים בדרך. הסכום צריך להיות בדיוק המספר המבוקש.",
  controls: "הקישו על משבצת מוארת, החליקו או השתמשו בחצים ימינה ולמטה. חץ שמאלה או Z מבטלים צעד.",
  levels: [
    { name: "קל", hint: "לוח 3×3 ומספרים עד 5" },
    { name: "בינוני", hint: "לוח 4×4 ומספרים עד 9" },
    { name: "מאתגר", hint: "לוח 5×5, הרבה דרכים" },
  ],
  lives: 0,
  rounds: () => 3,
  seconds: (l) => [120, 150, 180][l],
  roundLabel: "שביל",
  theme: ["#ff8a3d", "#7c3aed"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { moveBudget, moveRing, startTower, towerBest, towerDone, towerRings } from "@/lib/games/grids";
import { isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useHistory, WinBurst } from "./puzzle-kit";
import "./games.css";
import "./fix-hanoi.css";

const COLORS = ["#ff5fa2", "#ff8a3d", "#ffc531", "#2fcf6f", "#35b8ff", "#7c3aed"];
const PEG_NAMES = ["השמאלי", "האמצעי", "הימני"];

function Play({ api }: PlayProps) {
  const rings = towerRings(api.level);
  const h = useHistory(() => startTower(rings));
  const [held, setHeld] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const pegs = h.now;
  const best = towerBest(rings);
  const budget = moveBudget(best);

  function tapPeg(p: number) {
    if (api.paused || solved) return;
    if (held === null) {
      if (!pegs[p].length) { api.sfx("bad"); api.announce("העמוד " + PEG_NAMES[p] + " ריק. הקישו על עמוד שיש עליו טבעות"); return; }
      api.sfx("whoosh");
      setHeld(p);
      return;
    }
    if (held === p) { setHeld(null); return; }
    const next = moveRing(pegs, held, p);
    if (!next) {
      setBad(p);
      setHeld(null);
      api.miss("אי אפשר להניח טבעת גדולה על טבעת קטנה ממנה.");
      later(() => setBad(null), 400);
      return;
    }
    api.sfx("tap");
    setHeld(null);
    const m = h.moves + 1;
    if (towerDone(next, rings)) {
      h.push(next);
      setSolved(true);
      api.hit(Math.max(20, 100 - (m - best) * 4), { x: 80, y: 30 });
      api.sfx("level");
      later(() => api.roundDone(m === best ? "המגדל עבר כולו, בהכי מעט מהלכים!" : "המגדל עבר כולו!"), api.reducedMotion ? 350 : 1100);
    } else if (outOfMoves(api, m, budget)) h.restart();
    else h.push(next);
  }

  function undo() {
    if (solved) return;
    setHeld(null);
    h.undo();
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = ({ "1": 0, "2": 1, "3": 2 } as Record<string, number>)[e.key];
    if (k !== undefined) { e.preventDefault(); tapPeg(k); }
    else if (isUndoKey(e)) { e.preventDefault(); undo(); }
  }, !api.paused);

  return (
    <div className="hn">
      <p className="ag-prompt pk-prompt">העבירו את כל המגדל לעמוד הימני</p>
      <PuzzleBar moves={h.moves} budget={budget} onUndo={undo} onRestart={() => { if (solved) return; setHeld(null); h.restart(); }} canUndo={h.moves > 0 && !solved} />
      <div className="hn-pegs" dir="ltr">
        {pegs.map((peg, p) => (
          <button
            key={p}
            type="button"
            className={"hn-peg" + (held === p ? " is-held" : "") + (bad === p ? " is-bad" : "") + (p === 2 ? " is-goal" : "")}
            onClick={() => tapPeg(p)}
            aria-label={p + 1 + " · העמוד " + PEG_NAMES[p] + ", " + (peg.length ? "טבעות: " + peg.join(", ") : "ריק")}
          >
            <span className="hn-pole" aria-hidden="true" />
            <span className="hn-stack" aria-hidden="true">
              {peg.map((size, i) => (
                <span
                  key={size}
                  className={"hn-ring" + (held === p && i === peg.length - 1 ? " is-up" : "")}
                  style={{ width: 30 + (size / rings) * 66 + "%", background: COLORS[(size - 1) % COLORS.length] }}
                />
              ))}
            </span>
            <span className="hn-key">{p + 1}</span>
          </button>
        ))}
      </div>
      <p className="pk-hint">הקישו על עמוד כדי להרים את הטבעת העליונה, ואז על העמוד שאליו היא עוברת. אפשר ב־{best} מהלכים.</p>
      <WinBurst show={solved} text="המגדל עבר!" />
    </div>
  );
}

export default defineGame({
  slug: "hanoi",
  title: "מגדלי האנוי",
  howTo: "העבירו את כל הטבעות לעמוד הימני. מרימים בכל פעם טבעת עליונה אחת, ומניחים אותה רק על עמוד ריק או על טבעת גדולה ממנה. ניסיון להניח טבעת גדולה על קטנה עולה לב, וגם מגדל שנגמרו בו המהלכים.",
  controls: "הקישו על עמוד כדי להרים טבעת ועל עמוד אחר כדי להניח אותה. במקלדת: 1, 2, 3, ו־Z לביטול מהלך.",
  levels: [
    { name: "קל", hint: "3 טבעות, 7 מהלכים לפחות" },
    { name: "בינוני", hint: "4 טבעות, 15 מהלכים לפחות" },
    { name: "מאתגר", hint: "5 טבעות, 31 מהלכים לפחות" },
  ],
  lives: 3,
  rounds: () => 1,
  roundLabel: "מגדל",
  theme: ["#7c3aed", "#ff5fa2"],
  Play,
});

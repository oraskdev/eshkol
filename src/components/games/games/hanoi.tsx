"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { moveRing, startTower, towerBest, towerDone, towerRings } from "@/lib/games/grids";
import "./games.css";

const COLORS = ["#ff5fa2", "#ff8a3d", "#ffc531", "#2fcf6f", "#35b8ff", "#7c3aed"];
const PEG_NAMES = ["השמאלי", "האמצעי", "הימני"];

function Play({ api }: PlayProps) {
  const rings = towerRings(api.level);
  const [pegs, setPegs] = useState(() => startTower(rings));
  const [held, setHeld] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  const best = towerBest(rings);

  function tapPeg(p: number) {
    if (api.paused) return;
    if (held === null) {
      if (!pegs[p].length) return;
      api.sfx("whoosh");
      setHeld(p);
      api.announce("הרמתם טבעת מהעמוד " + PEG_NAMES[p]);
      return;
    }
    if (held === p) { setHeld(null); return; }
    const next = moveRing(pegs, held, p);
    if (!next) {
      setBad(p);
      api.miss("אי אפשר להניח טבעת גדולה על טבעת קטנה");
      window.setTimeout(() => setBad(null), 400);
      return;
    }
    api.sfx("tap");
    setPegs(next);
    setHeld(null);
    const m = moves + 1;
    setMoves(m);
    if (towerDone(next, rings)) {
      api.hit(Math.max(20, 100 - (m - best) * 4), { x: 80, y: 40 });
      window.setTimeout(() => api.roundDone("המגדל עבר כולו!"), 600);
    }
  }
  useKeys((e) => {
    const k = ({ "1": 0, "2": 1, "3": 2 } as Record<string, number>)[e.key];
    if (k !== undefined) { e.preventDefault(); tapPeg(k); }
  }, !api.paused);

  return (
    <div className="hn">
      <p className="ag-prompt">העבירו את כל המגדל לעמוד הימני · מהלכים: {moves} (הכי מעט אפשרי: {best})</p>
      <div className="hn-pegs" dir="ltr">
        {pegs.map((peg, p) => (
          <button
            key={p}
            type="button"
            className={"hn-peg" + (held === p ? " is-held" : "") + (bad === p ? " is-bad" : "") + (p === 2 ? " is-goal" : "")}
            onClick={() => tapPeg(p)}
            aria-label={"העמוד " + PEG_NAMES[p] + " (מקש " + (p + 1) + "), " + (peg.length ? "טבעות: " + peg.join(", ") : "ריק")}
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
            <span className="hn-key" aria-hidden="true">{p + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "hanoi",
  title: "מגדלי האנוי",
  howTo: "העבירו את כל הטבעות לעמוד הימני. מרימים בכל פעם טבעת עליונה אחת, ומניחים אותה רק על עמוד ריק או על טבעת גדולה ממנה.",
  controls: "הקישו על עמוד כדי להרים טבעת ועל עמוד אחר כדי להניח אותה. במקלדת: 1, 2, 3.",
  levels: [
    { name: "קל", hint: "3 טבעות, 7 מהלכים לפחות" },
    { name: "בינוני", hint: "4 טבעות, 15 מהלכים לפחות" },
    { name: "מאתגר", hint: "5 טבעות, 31 מהלכים לפחות" },
  ],
  lives: 0,
  rounds: () => 1,
  roundLabel: "מגדל",
  theme: ["#7c3aed", "#ff5fa2"],
  Play,
});

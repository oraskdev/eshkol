"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { fillRound, fraction, type Fill } from "@/lib/games/number-puzzles";
import { isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";

const NAMES: Record<string, string> = { "1/2": "חצי", "1/3": "שליש", "1/4": "רבע", "1/6": "שישית", "1/8": "שמינית", "1/12": "חלק שנים־עשר" };

function Frac({ n, d }: { n: number; d: number }) {
  return (
    <span className="ff-frac" aria-label={n + " חלקי " + d}>
      <b>{n}</b><i /><b>{d}</b>
    </span>
  );
}

function Play({ api }: PlayProps) {
  const [f, setF] = useState<Fill>(() => fillRound(api.level, Math.random));
  const [pours, setPours] = useState<number[]>([]);
  const [spill, setSpill] = useState(false);
  const flow = useBoards(api);
  const total = pours.reduce((a, b) => a + b, 0);
  const [tn, td] = fraction(f.target, f.den);

  function pour(units: number) {
    if (api.paused || flow.busy || spill) return;
    const next = [...pours, units];
    const sum = total + units;
    const [cn, cd] = fraction(units, f.den);
    if (sum > f.target) {
      setPours(next);
      setSpill(true);
      api.miss("עלה מעל הקו! " + cn + "/" + cd + " זה יותר מדי כאן");
      window.setTimeout(() => { setPours(pours); setSpill(false); }, 900);
      return;
    }
    api.sfx("pop");
    setPours(next);
    if (sum === f.target) {
      flow.solve(next.length === f.pours ? 30 : 40, "מילאתם בדיוק " + tn + "/" + td + "!", { x: 50, y: 40 }, () => {
        setF(fillRound(api.level, Math.random));
        setPours([]);
      });
    } else if (next.length >= f.pours) {
      setSpill(true);
      api.miss("נגמרו המזיגות. הכלי לא הגיע לקו");
      window.setTimeout(() => { setPours([]); setSpill(false); }, 900);
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= f.cups.length) { e.preventDefault(); pour(f.cups[k - 1]); }
    else if (isUndoKey(e) && pours.length && !spill) { e.preventDefault(); setPours(pours.slice(0, -1)); }
  }, !api.paused);

  const H = 200, top = 20, inner = H - top - 10;
  const shown = Math.min(total, f.den + 0.6);
  let acc = 0;
  const hues = ["#35b8ff", "#2fcf6f", "#ff8a3d", "#ff5fa2"];
  return (
    <div className="ff">
      <p className="ag-prompt pk-prompt">מלאו בדיוק <Frac n={tn} d={td} /> מהכלי בעד {f.pours} מזיגות</p>
      <div className="pk-bar"><span className="pk-moves">מזיגות <b>{pours.length}</b>/{f.pours}</span></div>
      <div className={"ff-stage" + (spill ? " is-spill" : "")}>
        <svg viewBox="0 0 160 210" role="img" aria-label={"בכלי " + total + " מתוך " + f.den + " חלקים, היעד " + f.target}>
          <path d={`M30 ${top}v${inner}a10 10 0 0 0 10 10h80a10 10 0 0 0 10-10v-${inner}`} fill="#f3faff" stroke="#7aa7c7" strokeWidth="4" />
          {pours.map((u, i) => {
            const y0 = acc;
            acc += u;
            const hgt = (Math.min(acc, shown) - y0) / f.den * inner;
            if (hgt <= 0) return null;
            return <rect key={i} x="34" y={H - (Math.min(acc, shown) / f.den) * inner} width="92" height={hgt} fill={hues[i % hues.length]} className="ff-layer" />;
          })}
          {f.lines && Array.from({ length: f.den - 1 }, (_, i) => (
            <path key={i} d={`M34 ${H - ((i + 1) / f.den) * inner}h14`} stroke="#7aa7c7" strokeWidth="2" />
          ))}
          <path d={`M24 ${H - (f.target / f.den) * inner}h112`} stroke="#ff5fa2" strokeWidth="3" strokeDasharray="7 4" />
          <text x="140" y={H - (f.target / f.den) * inner - 5} textAnchor="end" fontSize="13" fontWeight="900" fill="#c2185b">{tn}/{td}</text>
        </svg>
        {spill && <span className="ff-drops" aria-hidden="true"><i /><i /><i /></span>}
      </div>
      <div className="ff-cups" role="group" aria-label="כוסות למזיגה">
        {f.cups.map((u, i) => {
          const [n, d] = fraction(u, f.den);
          return (
            <button key={u} type="button" className="ag-choice ff-cup" onClick={() => pour(u)} aria-label={"למזוג " + (NAMES[n + "/" + d] ?? n + "/" + d) + " (מקש " + (i + 1) + ")"}>
              <svg viewBox="0 0 30 36" aria-hidden="true"><path d="M3 3h24l-3 30H6Z" fill="#fff" stroke="#7aa7c7" strokeWidth="2" /><path d={`M${3 + 3 * (1 - u / f.den)} ${33 - 30 * (u / f.den)}h${24 - 6 * (1 - u / f.den)}L24 33H6Z`} fill="#35b8ff" /></svg>
              <Frac n={n} d={d} />
            </button>
          );
        })}
      </div>
      <div className="pk-bar">
        <button type="button" className="pk-btn" onClick={() => setPours(pours.slice(0, -1))} disabled={!pours.length || spill || flow.busy}>ביטול מזיגה</button>
      </div>
      <WinBurst show={flow.busy} text="בדיוק על הקו!" />
    </div>
  );
}

export default defineGame({
  slug: "fraction-fill",
  title: "ממלאים עד הקו",
  howTo: "מוזגים לכלי כוסות בגדלים של חצי, שליש, רבע או שישית מהכלי. מגיעים בדיוק לקו הוורוד בלי לעבור אותו ובלי לחרוג ממספר המזיגות.",
  controls: "הקישו על כוס כדי למזוג אותה, או לחצו על מקשי המספרים. Z מבטל מזיגה.",
  levels: [
    { name: "קל", hint: "חצאים ורבעים, עם קווי עזר" },
    { name: "בינוני", hint: "חצאים, שלישים ושישיות" },
    { name: "מאתגר", hint: "ארבעה סוגי כוסות, בלי קווי עזר" },
  ],
  lives: 3,
  rounds: () => 5,
  seconds: (l) => [120, 150, 180][l],
  roundLabel: "כלי",
  theme: ["#35b8ff", "#ff5fa2"],
  Play,
});

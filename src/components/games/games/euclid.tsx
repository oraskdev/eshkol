"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { euclidCut, euclidRound, euclidSteps, gcd } from "@/lib/games/number-puzzles";
import { boardPoints, isButtonKey, PuzzleBar, useBoards, WinBurst } from "./puzzle-kit";

type Rect = { x: number; y: number; w: number; h: number };
type Sq = { x: number; y: number; s: number; step: number };
const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

function Play({ api }: PlayProps) {
  const [pair, setPair] = useState(() => euclidRound(api.level, Math.random));
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, w: pair.a, h: pair.b });
  const [squares, setSquares] = useState<Sq[]>([]);
  const [moves, setMoves] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  const flow = useBoards(api);
  const done = flow.busy;
  const long = Math.max(rect.w, rect.h), short = Math.min(rect.w, rect.h);
  const par = euclidSteps(pair.a, pair.b);

  function cut(k: number) {
    if (api.paused || flow.busy) return;
    const r = euclidCut(rect.w, rect.h, k);
    if (!r) {
      setBad(k);
      window.setTimeout(() => setBad(null), 450);
      api.miss("ב־" + long + " נכנסים רק " + Math.floor(long / short) + " ריבועים של " + short);
      return;
    }
    api.sfx("pop");
    const horizontal = rect.w >= rect.h;
    const add: Sq[] = Array.from({ length: k }, (_, j) => ({
      x: horizontal ? rect.x + j * short : rect.x,
      y: horizontal ? rect.y : rect.y + j * short,
      s: short,
      step: moves,
    }));
    const m = moves + 1;
    setMoves(m);
    if (r.done) {
      setSquares([...squares, ...add]);
      setRect({ x: 0, y: 0, w: 0, h: 0 });
      const g = gcd(pair.a, pair.b);
      api.announce("המלבן התחלק כולו לריבועים של " + g + ". המחלק המשותף הגדול של " + pair.a + " ו־" + pair.b + " הוא " + g);
      flow.solve(boardPoints(m, par, 60), "המחלק המשותף הגדול הוא " + g, { x: 50, y: 40 }, () => {
        const p = euclidRound(api.level, Math.random);
        setPair(p);
        setRect({ x: 0, y: 0, w: p.a, h: p.b });
        setSquares([]);
        setMoves(0);
      });
      return;
    }
    setSquares([...squares, ...add]);
    setRect(horizontal ? { x: rect.x + k * short, y: rect.y, w: r.w, h: r.h } : { x: rect.x, y: rect.y + k * short, w: r.w, h: r.h });
    api.announce("נשאר מלבן של " + r.w + " על " + r.h);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= 5) { e.preventDefault(); cut(k); }
  }, !api.paused);

  const scale = Math.min(300 / pair.a, 190 / pair.b);
  const W = pair.a * scale, H = pair.b * scale;
  const g = gcd(pair.a, pair.b);
  const lastStep = squares.length ? squares[squares.length - 1].step : -1;

  return (
    <div className="eu">
      <p className="ag-prompt pk-prompt">חתכו מהמלבן ריבועים גדולים ככל האפשר עד שלא נשאר כלום</p>
      <PuzzleBar moves={moves} par={par} parLabel="אפשר ב־">
        <span className="pk-moves">מלבן <b dir="ltr">{pair.a}×{pair.b}</b></span>
      </PuzzleBar>
      <div className="eu-field">
        <svg viewBox={`-8 -8 ${W + 16} ${H + 16}`} role="img" aria-label={done ? "המלבן חולק לריבועים" : "נשאר מלבן של " + rect.w + " על " + rect.h} direction="ltr">
          <rect x="0" y="0" width={W} height={H} fill="#f6f1ff" stroke="#3a157a" strokeWidth="2" />
          {squares.map((q, i) => {
            const finalSq = done && q.step === lastStep;
            return (
              <g key={i} className={"eu-sq" + (q.step === lastStep ? " is-new" : "")} style={{ animationDelay: (i % 6) * 0.05 + "s" }}>
                <rect x={q.x * scale} y={q.y * scale} width={q.s * scale} height={q.s * scale} fill={finalSq ? "#2fcf6f" : HUES[q.step % HUES.length]} fillOpacity={finalSq ? 0.9 : 0.55} stroke="#fff" strokeWidth="2" />
                {q.s * scale > 26 && <text x={(q.x + q.s / 2) * scale} y={(q.y + q.s / 2) * scale + 5} textAnchor="middle" fontSize={Math.min(18, q.s * scale * 0.4)} fontWeight="900" fill="#231942">{q.s}</text>}
              </g>
            );
          })}
          {!done && rect.w > 0 && (
            <g>
              <rect x={rect.x * scale} y={rect.y * scale} width={rect.w * scale} height={rect.h * scale} fill="#fff" stroke="#7c3aed" strokeWidth="3" strokeDasharray="6 4" className="eu-rest" />
              <text x={(rect.x + rect.w / 2) * scale} y={rect.y * scale + 16} textAnchor="middle" fontSize="13" fontWeight="800" fill="#4f1ba8">{rect.w}</text>
              <text x={rect.x * scale + 6} y={(rect.y + rect.h / 2) * scale + 4} fontSize="13" fontWeight="800" fill="#4f1ba8">{rect.h}</text>
            </g>
          )}
        </svg>
      </div>
      {done ? (
        <p className="eu-answer">המחלק המשותף הגדול של {pair.a} ו־{pair.b} הוא <b>{g}</b></p>
      ) : (
        <>
          <p className="eu-ask">כמה ריבועים של <b>{short}</b> לחתוך מהצלע של <b>{long}</b>?</p>
          <div className="eu-cuts" role="group" aria-label="מספר ריבועים לחיתוך">
            {[1, 2, 3, 4, 5].map((k) => (
              <button key={k} type="button" className={"ag-choice" + (bad === k ? " is-wrong" : "")} onClick={() => cut(k)} aria-label={"לחתוך " + k + " ריבועים"}>
                {k}
              </button>
            ))}
          </div>
        </>
      )}
      <WinBurst show={flow.busy} text={"מחלק משותף: " + g} />
    </div>
  );
}

export default defineGame({
  slug: "euclid",
  title: "מרוץ המחלק המשותף",
  howTo: "בכל תור חותכים מהמלבן ריבועים שהצלע שלהם היא הצלע הקצרה. כשהמלבן מתחלק כולו לריבועים שווים, הצלע שלהם היא המחלק המשותף הגדול של שני המספרים. כמה שיותר ריבועים בחיתוך אחד, פחות תורות.",
  controls: "הקישו על מספר הריבועים לחיתוך, או לחצו על המקשים 1–5.",
  levels: [
    { name: "קל", hint: "צלעות עד 24" },
    { name: "בינוני", hint: "צלעות עד 60" },
    { name: "מאתגר", hint: "צלעות עד 120 ועד חמישה חיתוכים" },
  ],
  lives: 3,
  rounds: () => 4,
  roundLabel: "מלבן",
  theme: ["#7c3aed", "#35b8ff"],
  Play,
});

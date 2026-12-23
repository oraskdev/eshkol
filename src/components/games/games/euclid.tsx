"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { euclidCut, euclidFit, euclidRound, gcd, gcdChoices } from "@/lib/games/number-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-euclid.css";

type Rect = { x: number; y: number; w: number; h: number };
type Sq = { x: number; y: number; s: number; step: number };
const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [pair, setPair] = useState(() => euclidRound(api.level, Math.random, used.current));
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, w: pair.a, h: pair.b });
  const [squares, setSquares] = useState<Sq[]>([]);
  const [moves, setMoves] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  // Set once the whole rectangle is cut: the answers for "what is the greatest common divisor".
  const [choices, setChoices] = useState<number[] | null>(null);
  const [status, setStatus] = useState("");
  const flow = useBoards(api);
  const badTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  const done = choices !== null;
  const long = Math.max(rect.w, rect.h), short = Math.min(rect.w, rect.h);
  const g = gcd(pair.a, pair.b);

  function wrong(k: number, text: string) {
    setBad(k);
    window.clearTimeout(badTimer.current);
    badTimer.current = window.setTimeout(() => setBad(null), 450);
    api.miss(text + ".");
  }

  function cut(k: number) {
    if (api.paused || flow.busy || done) return;
    const fit = euclidFit(rect.w, rect.h);
    // Only the cut that removes every whole square is right: one square at a time is not a way through.
    if (k > fit) return wrong(k, fit === 1 ? "ב־" + long + " נכנס רק ריבוע אחד של " + short + ", לא " + k : "ב־" + long + " נכנסים רק " + fit + " ריבועים של " + short + ", לא " + k);
    if (k < fit) return wrong(k, "ב־" + long + " נכנסים " + fit + " ריבועים של " + short + ", לא " + k);
    const r = euclidCut(rect.w, rect.h, k)!;
    const horizontal = rect.w >= rect.h;
    const add: Sq[] = Array.from({ length: k }, (_, j) => ({
      x: horizontal ? rect.x + j * short : rect.x,
      y: horizontal ? rect.y : rect.y + j * short,
      s: short,
      step: moves,
    }));
    setMoves(moves + 1);
    setSquares([...squares, ...add]);
    api.hit(10, { x: 50, y: 20 });
    if (r.done) {
      setRect({ x: 0, y: 0, w: 0, h: 0 });
      setChoices(gcdChoices(pair.a, pair.b, Math.random));
      setStatus("המלבן התחלק כולו לריבועים שווים של " + short + ". מהו המחלק המשותף הגדול של " + pair.a + " ו־" + pair.b + "?");
      return;
    }
    setRect(horizontal ? { x: rect.x + k * short, y: rect.y, w: r.w, h: r.h } : { x: rect.x, y: rect.y + k * short, w: r.w, h: r.h });
    setStatus("נשאר מלבן של " + r.w + " על " + r.h);
  }

  function answer(v: number) {
    if (api.paused || flow.busy || !choices) return;
    if (v !== g) {
      const off = pair.a % v ? pair.a : pair.b % v ? pair.b : 0;
      return wrong(v, off ? off + " לא מתחלק ב־" + v + ". המחלק המשותף הוא צלע הריבוע הירוק" : v + " מחלק את שניהם, אבל יש גדול ממנו: צלע הריבוע הירוק");
    }
    flow.solve(40, "המחלק המשותף הגדול של " + pair.a + " ו־" + pair.b + " הוא " + g + ", צלע הריבוע האחרון", { x: 50, y: 40 }, () => {
      const p = euclidRound(api.level, Math.random, used.current);
      setPair(p);
      setRect({ x: 0, y: 0, w: p.a, h: p.b });
      setSquares([]);
      setMoves(0);
      setChoices(null);
      setStatus("");
    });
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (choices) { if (k >= 1 && k <= choices.length) { e.preventDefault(); answer(choices[k - 1]); } }
    else if (k >= 1 && k <= 5) { e.preventDefault(); cut(k); }
  }, !api.paused);

  const scale = Math.min(284 / pair.a, 190 / pair.b);
  const W = pair.a * scale, H = pair.b * scale;
  const lastStep = squares.length ? squares[squares.length - 1].step : -1;
  // The sides are written outside the picture, under it and to its right. What is left always touches
  // the right and the bottom edge, so the two numbers can never land on each other or on a square.
  const dim = done ? { x: pair.a - g, y: pair.b - g, w: g, h: g } : rect;
  const ink = done ? "#1d7a4f" : "#4f1ba8";
  const bx0 = dim.x * scale, bx1 = (dim.x + dim.w) * scale, by0 = dim.y * scale, by1 = (dim.y + dim.h) * scale;

  return (
    <div className="eu">
      <p className="ag-prompt pk-prompt">חתכו את המלבן לריבועים עד שלא נשאר כלום</p>
      <div className="pk-bar">
        <span className="pk-moves">מלבן <b dir="ltr">{pair.a}×{pair.b}</b></span>
        <span className="pk-moves">חיתוכים <b>{moves}</b></span>
      </div>
      <div className="eu-field">
        <svg viewBox={`-8 -8 ${W + 54} ${H + 36}`} role="img" aria-label={done ? "המלבן חולק כולו לריבועים. הריבועים האחרונים בגודל " + g + " על " + g : "נשאר מלבן של " + rect.w + " על " + rect.h} direction="ltr">
          <rect x="0" y="0" width={W} height={H} fill="#f6f1ff" stroke="#3a157a" strokeWidth="2" />
          {squares.map((q, i) => {
            const finalSq = done && q.step === lastStep;
            return (
              <g key={i} className={"eu-sq" + (q.step === lastStep ? " is-new" : "")} style={{ animationDelay: (i % 6) * 0.05 + "s" }}>
                <rect x={q.x * scale} y={q.y * scale} width={q.s * scale} height={q.s * scale} fill={finalSq ? "#2fcf6f" : HUES[q.step % HUES.length]} fillOpacity={finalSq ? 0.9 : 0.55} stroke="#fff" strokeWidth="2" />
                {q.s * scale > 26 && <text x={(q.x + q.s / 2) * scale} y={(q.y + q.s / 2) * scale + 6} textAnchor="middle" fontSize={Math.min(20, q.s * scale * 0.45)} fontWeight="900" fill="#231942">{q.s}</text>}
              </g>
            );
          })}
          {!done && rect.w > 0 && <rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} fill="#fff" stroke="#7c3aed" strokeWidth="3" strokeDasharray="6 4" className="eu-rest" />}
          {dim.w > 0 && (
            <g className="eu-dim" stroke={ink} strokeWidth="2" fill={ink}>
              <path d={`M${bx0} ${H + 8}H${bx1}M${bx0} ${H + 4}v8M${bx1} ${H + 4}v8M${W + 8} ${by0}V${by1}M${W + 4} ${by0}h8M${W + 4} ${by1}h8`} fill="none" />
              <text x={Math.min((bx0 + bx1) / 2, W - 4)} y={H + 26} textAnchor="middle" fontSize="16" fontWeight="900" stroke="none">{dim.w}</text>
              <text x={W + 15} y={Math.max(8, (by0 + by1) / 2 + 6)} fontSize="16" fontWeight="900" stroke="none">{dim.h}</text>
            </g>
          )}
        </svg>
      </div>
      {choices ? (
        <>
          <p className="eu-ask">כל המלבן התחלק לריבועים ירוקים שווים. מהו המחלק המשותף הגדול של <b>{pair.a}</b> ו־<b>{pair.b}</b>?</p>
          <div className="eu-cuts is-pick" role="group" aria-label="המחלק המשותף הגדול">
            {choices.map((v, i) => (
              <button key={v} type="button" className={"ag-choice" + (bad === v ? " is-wrong" : "") + (flow.busy && v === g ? " is-right" : "")} onClick={() => answer(v)} aria-label={v + " (מקש " + (i + 1) + ")"}>
                {v}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="eu-ask">כמה ריבועים של <b>{short}</b> נכנסים בצלע של <b>{long}</b>?</p>
          <div className="eu-cuts" role="group" aria-label="מספר ריבועים לחיתוך">
            {[1, 2, 3, 4, 5].map((k) => (
              <button key={k} type="button" className={"ag-choice" + (bad === k ? " is-wrong" : "")} onClick={() => cut(k)} aria-label={"לחתוך " + k + " ריבועים"}>
                {k}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="arcade-sr" role="status" aria-live="polite">{status}</p>
      <WinBurst show={flow.busy} text={"מחלק משותף: " + g} />
    </div>
  );
}

export default defineGame({
  slug: "euclid",
  title: "מרוץ המחלק המשותף",
  howTo: "בכל תור חותכים מהמלבן את כל הריבועים השלמים שנכנסים בו: הצלע שלהם היא הצלע הקצרה. עונים כמה ריבועים נכנסים. כשהמלבן מתחלק כולו לריבועים שווים, הצלע שלהם היא המחלק המשותף הגדול של שני המספרים, ובוחרים אותו.",
  controls: "הקישו על מספר הריבועים שנכנסים, ובסוף על המחלק המשותף. במקלדת: המקשים 1–5.",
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

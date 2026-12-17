"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { balanceDiff, balanceRound, type Pan } from "@/lib/games/number-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";

const SECONDS = [100, 130, 160];
const PAN_NAME: Record<Pan, string> = { [-1]: "בכף השמאלית, ליד החבילה", 0: "מחוץ למאזניים", 1: "בכף הימנית" };

function Weight({ w, x, y }: { w: number; x: number; y: number }) {
  const s = 14 + Math.log(w + 1) * 6;
  return (
    <g transform={`translate(${x} ${y})`} className="bs-w">
      <path d={`M${-s / 2} 0h${s}l-3 ${-s}h${-s + 6}Z`} fill="#5b5275" stroke="#231942" strokeWidth="1.5" />
      <rect x={-4} y={-s - 5} width="8" height="6" rx="2" fill="#231942" />
      <text x="0" y={-s / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{w}</text>
    </g>
  );
}

function Play({ api }: PlayProps) {
  const [round, setRound] = useState(() => balanceRound(api.level, Math.random));
  const [pans, setPans] = useState<Pan[]>(() => round.weights.map(() => 0 as Pan));
  const [moves, setMoves] = useState(0);
  const flow = useBoards(api);
  const diff = balanceDiff(round.parcel, round.weights, pans);
  const target = Math.max(-1, Math.min(1, diff / 6)) * 16;
  const angle = useRef(0);
  const [shown, setShown] = useState(0);
  const balancedAt = useRef(0);

  useLoop((dt) => {
    const a = angle.current + (target - angle.current) * Math.min(1, dt * (api.reducedMotion ? 60 : 6));
    angle.current = Math.abs(a - target) < 0.05 ? target : a;
    setShown(angle.current);
  }, !api.paused && Math.abs(angle.current - target) > 0.01);

  useEffect(() => {
    if (diff !== 0 || flow.busy) return;
    balancedAt.current = window.setTimeout(() => {
      const used = pans.filter((p) => p !== 0).length;
      flow.solve(40 + used * 10 + Math.max(0, 30 - moves * 3), "המאזניים מאוזנים!", { x: 50, y: 30 }, () => {
        const r = balanceRound(api.level, Math.random);
        setRound(r);
        setPans(r.weights.map(() => 0 as Pan));
        setMoves(0);
      });
    }, api.reducedMotion ? 150 : 650);
    return () => window.clearTimeout(balancedAt.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diff, flow.busy]);

  function cycle(i: number, to?: Pan) {
    if (api.paused || flow.busy) return;
    const order: Pan[] = [0, 1, -1];
    const next = to ?? order[(order.indexOf(pans[i]) + 1) % 3];
    const p = pans.slice();
    p[i] = next;
    setPans(p);
    setMoves((m) => m + 1);
    api.sfx(next === 0 ? "tap" : "pop");
    const d = balanceDiff(round.parcel, round.weights, p);
    api.announce("משקולת " + round.weights[i] + " " + PAN_NAME[next] + ". " + (d === 0 ? "מאוזן!" : d > 0 ? "הכף הימנית כבדה יותר ב־" + d : "הכף השמאלית כבדה יותר ב־" + -d));
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= round.weights.length) { e.preventDefault(); cycle(k - 1); }
  }, !api.paused);

  const rad = (shown * Math.PI) / 180;
  const cx = 160, cy = 70, L = 110;
  const lx = cx - L * Math.cos(rad), ly = cy - L * Math.sin(rad);
  const rx = cx + L * Math.cos(rad), ry = cy + L * Math.sin(rad);
  const panY = 70;
  const leftW = round.weights.flatMap((w, i) => (pans[i] === -1 ? [w] : []));
  const rightW = round.weights.flatMap((w, i) => (pans[i] === 1 ? [w] : []));
  const lay = (list: number[], x0: number, y0: number, skip = 0) => list.map((w, j) => <Weight key={w} w={w} x={x0 + (j + skip - (list.length + skip - 1) / 2) * 26} y={y0} />);

  return (
    <div className="bs">
      <p className="ag-prompt pk-prompt">אזנו חבילה של <b className="bs-target">{round.parcel} ק״ג</b></p>
      <div className={"bs-stage" + (diff === 0 ? " is-level" : "")}>
        <svg viewBox="0 0 320 200" role="img" aria-label={diff === 0 ? "המאזניים מאוזנים" : diff > 0 ? "הכף הימנית כבדה יותר" : "הכף השמאלית כבדה יותר"} direction="ltr">
          <path d="M140 190h40l-10-120h-20Z" fill="#8b5a2b" />
          <rect x="110" y="186" width="100" height="10" rx="5" fill="#5b3a1e" />
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#5b3a1e" strokeWidth="8" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="8" fill="#ffc531" stroke="#5b3a1e" strokeWidth="3" />
          <path d={`M${cx - 6} ${cy - 12}l6 -14 6 14Z`} fill="#ff5fa2" transform={`rotate(${shown} ${cx} ${cy})`} />
          {[[lx, ly], [rx, ry]].map(([x, y], s) => (
            <g key={s}>
              <path d={`M${x} ${y}L${x - 34} ${y + panY}M${x} ${y}L${x + 34} ${y + panY}`} stroke="#9a95b5" strokeWidth="2" />
              <path d={`M${x - 42} ${y + panY}h84a42 14 0 0 1-84 0Z`} fill="#c9a227" stroke="#8a6d00" strokeWidth="2" />
            </g>
          ))}
          <g transform={`translate(${lx - (leftW.length ? 14 * leftW.length : 0)} ${ly + panY})`}>
            <rect x="-17" y="-30" width="34" height="30" rx="3" fill="#d9a066" stroke="#8b5a2b" strokeWidth="2" />
            <path d="M-17 -18h34M0 -30v30" stroke="#8b5a2b" strokeWidth="1.5" />
            <text x="0" y="-8" textAnchor="middle" fontSize="13" fontWeight="900" fill="#3b2410">{round.parcel}</text>
          </g>
          {lay(leftW, lx + 14, ly + panY, 1)}
          {lay(rightW, rx, ry + panY)}
        </svg>
        <p className="bs-read" aria-hidden="true">{diff === 0 ? "מאוזן!" : diff > 0 ? "ימין כבד ב־" + diff : "שמאל כבד ב־" + -diff}</p>
      </div>
      <div className="bs-tray" role="group" aria-label="משקולות">
        {round.weights.map((w, i) => (
          <div key={w} className={"bs-slot is-" + (pans[i] === 1 ? "right" : pans[i] === -1 ? "left" : "off")}>
            <b>{w} ק״ג</b>
            <span className="bs-seg" dir="ltr">
              {([-1, 0, 1] as Pan[]).map((p) => (
                <button key={p} type="button" aria-pressed={pans[i] === p} onClick={() => cycle(i, p)} aria-label={"משקולת " + w + " " + PAN_NAME[p]}>
                  {p === -1 ? "שמאל" : p === 0 ? "בחוץ" : "ימין"}
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="pk-hint">אפשר לשים משקולת גם ליד החבילה! מקשים {round.weights.map((_, i) => i + 1).join(", ")} מעבירים משקולת בין המקומות.</p>
      <WinBurst show={flow.busy} text="מאוזן!" />
    </div>
  );
}

export default defineGame({
  slug: "balance-scale",
  title: "מאזני המשקל",
  howTo: "החבילה בכף השמאלית. הניחו משקולות בכף הימנית, ליד החבילה או מחוץ למאזניים, עד שהמאזניים מתאזנים. משקולת ליד החבילה מוסיפה לצד שלה.",
  controls: "בחרו לכל משקולת שמאל, בחוץ או ימין. במקלדת: מקשי המספרים מעבירים משקולת למקום הבא.",
  levels: [
    { name: "קל", hint: "משקולות 1, 2 ו־4" },
    { name: "בינוני", hint: "משקולות 1, 3 ו־9, גם ליד החבילה" },
    { name: "מאתגר", hint: "משקולות 1, 3, 9 ו־27, חבילות עד 40" },
  ],
  lives: 0,
  rounds: () => 5,
  seconds: (l) => SECONDS[l],
  stars: ({ won, level, secondsLeft }) => (!won ? 0 : (secondsLeft ?? 0) / SECONDS[level] >= 0.4 ? 3 : (secondsLeft ?? 0) / SECONDS[level] >= 0.15 ? 2 : 1),
  roundLabel: "חבילה",
  theme: ["#8b5a2b", "#ff8a3d"],
  Play,
});

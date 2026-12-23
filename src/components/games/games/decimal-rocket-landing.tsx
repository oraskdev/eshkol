"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { decimalKey, decimalLine, decimalSeconds, decimalText, tickValue, type DecimalLine } from "@/lib/games/algebra";
import "./new-games.css";
import "./fix-decimal-rocket-landing.css";

/** The drawing is 200 units wide and 230 tall: a tall sky to touch, and a line with large labels near the bottom. */
const W = 200, H = 230, X0 = 14, X1 = 186, LINE_Y = 182, HOVER_Y = 44, SHIP = 1.7;

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [l, setL] = useState<DecimalLine>(() => decimalLine(api.level, Math.random));
  const [cur, setCur] = useState(() => Math.floor(l.ticks / 2));
  const [landed, setLanded] = useState<{ ok: boolean } | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const secs = decimalSeconds(api.level);
  const tx = (i: number) => X0 + (i * (X1 - X0)) / (l.ticks - 1);
  const text = (i: number) => decimalText(tickValue(l, i), l.scale);

  function next() {
    used.current.add(decimalKey(l));
    const n = decimalLine(api.level, Math.random, tickValue(l, l.target), used.current);
    setL(n);
    setCur(Math.floor(n.ticks / 2));
    setLanded(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setLanded({ ok: false });
    const why = "נגמר הדלק. " + where();
    api.miss(why);
    // The next landing waits until the explanation has left the screen: it covers the question.
    later(next, toastMs(why) + 300);
  }, key);

  /** Where the target is, counted from the labelled number before it: "0.7 הוא 7 שנתות אחרי 0". */
  function where() {
    const base = Math.floor(l.target / l.labelEvery) * l.labelEvery, n = l.target - base;
    return text(l.target) + " הוא " + (n === 1 ? "שנתה אחת" : n + " שנתות") + " אחרי " + text(base);
  }
  function land() {
    if (api.paused || lock.current) return;
    lock.current = true;
    const ok = cur === l.target;
    setLanded({ ok });
    if (ok) {
      api.hit(10 + Math.round(left), { x: (tx(cur) / W) * 100, y: 38 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1200);
    } else {
      const why = "נחתתם על " + text(cur) + ". " + where();
      api.miss(why);
      later(next, toastMs(why) + 300);
    }
  }
  function aim(e: React.PointerEvent) {
    const r = svg.current?.getBoundingClientRect();
    if (!r || lock.current) return;
    const x = ((e.clientX - r.left) / r.width) * W;
    setCur(Math.max(0, Math.min(l.ticks - 1, Math.round(((x - X0) / (X1 - X0)) * (l.ticks - 1)))));
  }
  useKeys((e) => {
    const d = keyDir(e);
    if (d === "left" || d === "right") {
      e.preventDefault();
      if (!lock.current) setCur((c) => Math.max(0, Math.min(l.ticks - 1, c + (d === "right" ? 1 : -1))));
    }
    if (e.key === "Enter" || e.key === " " || d === "down") { e.preventDefault(); land(); }
  }, !api.paused);

  const rocketY = landed ? LINE_Y - 22 * SHIP : HOVER_Y;
  return (
    <div className="dr">
      <p className="ag-prompt">הנחיתו את החללית על <b dir="ltr" className="dr-target">{text(l.target)}</b></p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="dr-space" key={key}>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={"ישר מספרים מ־" + text(0) + " עד " + text(l.ticks - 1) + ". החללית מעל השנתה " + (cur + 1) + " מתוך " + l.ticks}
          onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); aim(e); }}
          onPointerMove={(e) => { if (drag.current) aim(e); }}
          onPointerUp={() => { drag.current = false; }}
          onPointerCancel={() => { drag.current = false; }}
        >
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 71 + 13) % W} cy={(i * 47 + 9) % (LINE_Y - 16)} r={i % 3 ? 0.8 : 1.2} fill="#fff" opacity=".8" />)}
          <rect x="0" y={LINE_Y} width={W} height={H - LINE_Y} fill="#6b5143" />
          <line x1={X0 - 8} y1={LINE_Y} x2={X1 + 8} y2={LINE_Y} stroke="#fff" strokeWidth="2.4" />
          {Array.from({ length: l.ticks }, (_, i) => {
            const major = i % l.labelEvery === 0, mid = i % (l.labelEvery / 2) === 0;
            return (
              <g key={i}>
                <line x1={tx(i)} y1={LINE_Y} x2={tx(i)} y2={LINE_Y + (major ? 16 : mid ? 12 : 8)} stroke="#fff" strokeWidth={major ? 2.4 : mid ? 1.6 : 1.1} />
                {major && <text x={tx(i)} y={LINE_Y + 33} fontSize="14" fill="#fff" textAnchor="middle" fontWeight="800">{text(i)}</text>}
              </g>
            );
          })}
          {landed && <rect x={tx(l.target) - 9} y={LINE_Y - 4} width="18" height="6" rx="3" fill={landed.ok ? "#2fcf6f" : "#ffc531"} className="dr-pad" />}
          {landed && !landed.ok && <text x={Math.max(16, Math.min(W - 16, tx(l.target)))} y={LINE_Y - 9} fontSize="13" fill="#ffc531" textAnchor="middle" fontWeight="900">{text(l.target)}</text>}
          <g className={"dr-rocket" + (landed ? (landed.ok ? " is-landed" : " is-crash") : "")} style={{ transform: `translate(${tx(cur)}px, ${rocketY}px) scale(${SHIP})` }}>
            {!landed && <path d="M-4 26 0 40 4 26Z" fill="#ff8a3d" className="dr-flame" />}
            <path d="M0 -4C6 2 7 12 6 22H-6C-7 12-6 2 0-4Z" fill="#f1f1f7" stroke="#231942" strokeWidth="1.3" />
            <circle cx="0" cy="8" r="2.6" fill="#35b8ff" stroke="#231942" strokeWidth="1" />
            <path d="M-6 16-10 24h4ZM6 16l4 8H6Z" fill="#ff5fa2" />
            <line x1="0" y1="22" x2="0" y2={(LINE_Y - rocketY) / SHIP} stroke="#fff" strokeWidth=".8" strokeDasharray="2 3" opacity={landed ? 0 : 0.7} />
          </g>
        </svg>
      </div>
      <div className="dr-controls" dir="ltr">
        <button type="button" className="ag-choice" onClick={() => !lock.current && setCur((c) => Math.max(0, c - 1))} aria-label="שנתה אחת שמאלה">◀</button>
        <button type="button" className="arcade-start" onClick={land} data-testid="dr-land">נחיתה!</button>
        <button type="button" className="ag-choice" onClick={() => !lock.current && setCur((c) => Math.min(l.ticks - 1, c + 1))} aria-label="שנתה אחת ימינה">▶</button>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "decimal-rocket-landing",
  title: "נחיתה על ישר המספרים",
  howTo: "החללית צריכה לנחות בדיוק על מספר עשרוני. הזיזו אותה מעל השנתות של ישר המספרים ונחתו לפני שנגמר הדלק.",
  controls: "גררו את החללית או הקישו על הישר, ואז לחצו נחיתה. במקלדת: חץ ימינה ושמאלה לשנתה אחת, ו־Enter לנחיתה.",
  levels: [
    { name: "קל", hint: "עשיריות על ישר של יחידה אחת, כמו 0.7 או 3.4" },
    { name: "בינוני", hint: "ישר של שתי יחידות: קודם בוחרים את היחידה הנכונה" },
    { name: "מאתגר", hint: "זום למאיות, כמו 1.27" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "נחיתה",
  theme: ["#231942", "#4f1ba8"],
  Play,
});

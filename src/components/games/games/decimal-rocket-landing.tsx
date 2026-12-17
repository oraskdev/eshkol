"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { decimalLine, decimalSeconds, decimalText, tickValue, type DecimalLine } from "@/lib/games/algebra";
import "./new-games.css";

const X0 = 18, X1 = 282, LINE_Y = 96;

function Play({ api }: PlayProps) {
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
    const n = decimalLine(api.level, Math.random, tickValue(l, l.target));
    setL(n);
    setCur(Math.floor(n.ticks / 2));
    setLanded(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setLanded({ ok: false });
    api.miss("נגמר הדלק. " + text(l.target) + " נמצא כאן");
    window.setTimeout(next, 1300);
  }, key);

  function land() {
    if (api.paused || lock.current) return;
    lock.current = true;
    const ok = cur === l.target;
    setLanded({ ok });
    if (ok) {
      api.hit(10 + Math.round(left), { x: (tx(cur) / 300) * 100, y: 60 });
      window.setTimeout(() => { api.roundDone("נחיתה מושלמת על " + text(l.target)); next(); }, api.reducedMotion ? 400 : 1200);
    } else {
      api.miss("נחתתם על " + text(cur) + ". " + text(l.target) + " נמצא " + (cur < l.target ? "מימין" : "משמאל"));
      window.setTimeout(next, 1500);
    }
  }
  function aim(e: React.PointerEvent) {
    const r = svg.current?.getBoundingClientRect();
    if (!r || lock.current) return;
    const x = ((e.clientX - r.left) / r.width) * 300;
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

  const rocketY = landed ? LINE_Y - 22 : 14;
  return (
    <div className="dr">
      <p className="ag-prompt">הנחיתו את החללית על <b dir="ltr" className="dr-target">{text(l.target)}</b></p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="dr-space" key={key}>
        <svg
          ref={svg}
          viewBox="0 0 300 122"
          role="img"
          aria-label={"ישר מספרים מ־" + text(0) + " עד " + text(l.ticks - 1) + ". החללית מעל השנתה " + (cur + 1) + " מתוך " + l.ticks}
          onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); aim(e); }}
          onPointerMove={(e) => { if (drag.current) aim(e); }}
          onPointerUp={() => { drag.current = false; }}
        >
          {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={(i * 53) % 300} cy={(i * 29) % 70} r=".9" fill="#fff" opacity=".8" />)}
          <rect x="0" y={LINE_Y} width="300" height="26" fill="#6b5143" />
          <line x1={X0 - 8} y1={LINE_Y} x2={X1 + 8} y2={LINE_Y} stroke="#fff" strokeWidth="2" />
          {Array.from({ length: l.ticks }, (_, i) => {
            const major = i % l.labelEvery === 0, mid = i % (l.labelEvery / 2) === 0;
            return (
              <g key={i}>
                <line x1={tx(i)} y1={LINE_Y} x2={tx(i)} y2={LINE_Y + (major ? 10 : mid ? 7 : 4)} stroke="#fff" strokeWidth={major ? 1.6 : 0.8} />
                {major && <text x={tx(i)} y={LINE_Y + 20} fontSize="9" fill="#fff" textAnchor="middle" fontWeight="700">{text(i)}</text>}
              </g>
            );
          })}
          {landed && <rect x={tx(l.target) - 7} y={LINE_Y - 3} width="14" height="4" rx="2" fill={landed.ok ? "#2fcf6f" : "#ffc531"} className="dr-pad" />}
          {landed && !landed.ok && <text x={tx(l.target)} y={LINE_Y - 6} fontSize="8" fill="#ffc531" textAnchor="middle" fontWeight="800">{text(l.target)}</text>}
          <g className={"dr-rocket" + (landed ? (landed.ok ? " is-landed" : " is-crash") : "")} style={{ transform: `translate(${tx(cur)}px, ${rocketY}px)` }}>
            {!landed && <path d="M-4 26 0 40 4 26Z" fill="#ff8a3d" className="dr-flame" />}
            <path d="M0 -4C6 2 7 12 6 22H-6C-7 12-6 2 0-4Z" fill="#f1f1f7" stroke="#231942" strokeWidth="1.3" />
            <circle cx="0" cy="8" r="2.6" fill="#35b8ff" stroke="#231942" strokeWidth="1" />
            <path d="M-6 16-10 24h4ZM6 16l4 8H6Z" fill="#ff5fa2" />
            <line x1="0" y1="22" x2="0" y2={LINE_Y - rocketY} stroke="#fff" strokeDasharray="2 3" opacity={landed ? 0 : 0.6} />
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
    { name: "קל", hint: "עשיריות בין 0 ל־1" },
    { name: "בינוני", hint: "עשיריות בין 0 ל־3" },
    { name: "מאתגר", hint: "זום למאיות, כמו 1.27" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "נחיתה",
  theme: ["#231942", "#4f1ba8"],
  Play,
});

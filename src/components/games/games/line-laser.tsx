"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { GRID, lineHits, lineKey, lineSeconds, lineTask, lineText, lineY, ltr, pointText, signed, SLOPES, slopeText, type LineTask } from "@/lib/games/algebra";
import { barConfirm, confirmBarred, WRONG_HOLD_MS, type ConfirmBar } from "@/lib/games/measures";
import "./new-games.css";
import "./fix-line-laser.css";

const U = 100 / (GRID * 2 + 2);
const sx = (x: number) => (x + GRID + 1) * U;
const sy = (y: number) => (GRID + 1 - y) * U;

function Play({ api }: PlayProps) {
  const slopes = SLOPES[api.level];
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [task, setTask] = useState<LineTask>(() => lineTask(api.level, Math.random));
  const [si, setSi] = useState(() => slopes.findIndex((s) => s.n === 1 && s.d === 1));
  const [b, setB] = useState(0);
  const [shot, setShot] = useState<"ok" | "bad" | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const secs = lineSeconds(api.level);
  const slope = slopes[si];
  const answerKey = si + "," + b;
  // A wrong answer cannot be confirmed again: the button sleeps for a second and until the answer is changed.
  const [bar, setBar] = useState<ConfirmBar | null>(null);
  const [, wake] = useState(0);
  const barred = confirmBarred(bar, answerKey, Date.now());
  const sleep = () => { setBar(barConfirm(answerKey, Date.now())); later(() => wake((n) => n + 1), WRONG_HOLD_MS + 30); };

  function next() {
    used.current.add(lineKey(task));
    setTask(lineTask(api.level, Math.random, lineKey(task), used.current));
    setShot(null);
    setBar(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const answer = () => lineText(slopes[task.slope], task.b);
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    const why = "הזמן עבר. הישר המתאים: " + ltr(answer());
    api.miss(why);
    later(next, toastMs(why) + 300);
  }, key);

  function fire() {
    if (api.paused || lock.current || confirmBarred(bar, answerKey, Date.now())) return;
    if (lineHits(slope, b, task.points)) {
      lock.current = true;
      setShot("ok");
      api.hit(10 + Math.round(left), { x: sx(task.points[1].x), y: 10 + sy(task.points[1].y) * 0.8 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1000);
    } else {
      setShot("bad");
      sleep();
      // Say where the beam is at the gem it missed, so the child can see which way to turn it.
      const missed = task.points.find((p) => !lineHits(slope, b, [p]))!;
      const y = lineY(slope, b, missed.x);
      const near = Number.isInteger(y) ? ltr(signed(y)) : y > missed.y ? "גבוה מדי" : "נמוך מדי";
      const one = task.points.some((p) => lineHits(slope, b, [p]));
      api.miss((one ? "פגעתם רק באחד. " : "") + "הגביש ב־" + ltr(pointText(missed)) + ", אבל כש־" + ltr("x = " + signed(missed.x)) + " הקרן בגובה " + near);
      later(() => setShot(null), 700);
    }
  }
  const turn = (d: number) => { if (!lock.current) setSi((i) => Math.max(0, Math.min(slopes.length - 1, i + d))); };
  const lift = (d: number) => { if (!lock.current && api.level > 0) setB((v) => Math.max(-GRID + 1, Math.min(GRID - 1, v + d))); };
  useKeys((e) => {
    const d = keyDir(e);
    if (d === "right") { e.preventDefault(); turn(1); }
    if (d === "left") { e.preventDefault(); turn(-1); }
    if (d === "up") { e.preventDefault(); lift(1); }
    if (d === "down") { e.preventDefault(); lift(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(); }
  }, !api.paused);

  const ticks = Array.from({ length: GRID * 2 + 1 }, (_, i) => i - GRID);
  const ya = lineY(slope, b, -GRID - 1), yb = lineY(slope, b, GRID + 1);
  return (
    <div className="ll">
      <p className="ag-prompt">כוונו את הקרן דרך {api.level === 0 ? "הראשית והגביש" : "שני הגבישים"}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="ll-field" dir="ltr" key={key}>
        <svg viewBox="0 0 100 100" role="img" aria-label={"גבישים בנקודות " + task.points.map((p) => "(" + signed(p.x) + ", " + signed(p.y) + ")").join(" ו־") + ". הקרן עכשיו: " + lineText(slope, b)}>
          <defs><clipPath id="ll-clip"><rect x={U / 2} y={U / 2} width={100 - U} height={100 - U} /></clipPath></defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={sx(t)} y1={sy(GRID)} x2={sx(t)} y2={sy(-GRID)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.6 : 0.25} />
              <line x1={sx(-GRID)} y1={sy(t)} x2={sx(GRID)} y2={sy(t)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.6 : 0.25} />
              {t !== 0 && t % 2 === 0 && <text x={sx(t)} y={sy(0) + 4.6} fontSize="4" fontWeight="700" textAnchor="middle" fill="#3a157a">{t}</text>}
              {t !== 0 && t % 2 === 0 && <text x={sx(0) - 1.2} y={sy(t) + 1.4} fontSize="4" fontWeight="700" textAnchor="end" fill="#3a157a">{t}</text>}
            </g>
          ))}
          <text x={sx(GRID) + 1.6} y={sy(0) + 1.4} fontSize="4.4" fontWeight="700" fill="#3a157a">x</text>
          <text x={sx(0) + 1.4} y={sy(GRID) - 1.2} fontSize="4.4" fontWeight="700" fill="#3a157a">y</text>
          <line className={"ll-beam" + (shot === "ok" ? " is-hit" : shot === "bad" ? " is-miss" : "")} clipPath="url(#ll-clip)" x1={sx(-GRID - 1)} y1={sy(ya)} x2={sx(GRID + 1)} y2={sy(yb)} stroke="#ff2d7a" strokeWidth="1.1" strokeLinecap="round" />
          {task.points.map((p, i) => (
            <g key={i} className={"ll-gem" + (shot === "ok" ? " is-pop" : "")} transform={`translate(${sx(p.x)} ${sy(p.y)})`}>
              <path d="M0 -3.2 2.6 0 0 3.2-2.6 0Z" fill={api.level === 0 && i === 0 ? "#ffc531" : "#35b8ff"} stroke="#231942" strokeWidth=".5" />
            </g>
          ))}
        </svg>
      </div>
      <p className="ll-eq" dir="ltr" aria-live="polite">{lineText(slope, b)}</p>
      <div className="ll-controls">
        <span className="ll-knob" dir="ltr">
          <small dir="rtl">שיפוע m</small>
          <button type="button" className="ag-choice" onClick={() => turn(-1)} aria-label="שיפוע קטן יותר">−</button>
          <b dir="ltr">{slopeText(slope)}</b>
          <button type="button" className="ag-choice" onClick={() => turn(1)} aria-label="שיפוע גדול יותר">+</button>
        </span>
        {api.level > 0 && (
          <span className="ll-knob" dir="ltr">
            <small dir="rtl">חיתוך עם y</small>
            <button type="button" className="ag-choice" onClick={() => lift(-1)} aria-label="הורידו את הקרן">−</button>
            <b dir="ltr">{signed(b)}</b>
            <button type="button" className="ag-choice" onClick={() => lift(1)} aria-label="העלו את הקרן">+</button>
          </span>
        )}
        <button type="button" className="arcade-start" onClick={fire} disabled={barred} data-testid="ll-fire">ירו!</button>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "line-laser",
  title: "לייזר הישרים",
  howTo: "קרן הלייזר היא הישר y = mx + b. שנו את השיפוע m ואת נקודת החיתוך עם ציר y עד שהקרן עוברת דרך שני הגבישים, וירו.",
  controls: "כפתורי + ו־− משנים את השיפוע ואת החיתוך. במקלדת: חץ ימינה ושמאלה לשיפוע, למעלה ולמטה לחיתוך, Enter לירייה.",
  levels: [
    { name: "קל", hint: "ישר דרך ראשית הצירים: y = mx" },
    { name: "בינוני", hint: "שיפוע שלם וחיתוך: y = mx + b" },
    { name: "מאתגר", hint: "גם שיפועים בשברים כמו 1/2 ו־2/3" },
  ],
  lives: 3,
  rounds: () => 8,
  roundLabel: "מטרה",
  theme: ["#231942", "#ff2d7a"],
  Play,
});

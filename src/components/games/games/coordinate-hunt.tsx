"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { coordMaker, coordRange, ltr, pointLabel, samePoint, type Point } from "@/lib/games/numbers";
import "./games.css";
import "./fix-coordinate-hunt.css";

const SECONDS = [12, 10, 12];
/** A point inside a Hebrew sentence, kept left to right. */
const at = (p: Point) => ltr(pointLabel(p));

function Play({ api }: PlayProps) {
  const { min, max } = coordRange(api.level);
  const [nextTarget] = useState(() => coordMaker(api.level, Math.random));
  const [target, setTarget] = useState<Point>(() => nextTarget());
  const [drone, setDrone] = useState<Point>({ x: Math.max(0, min), y: Math.max(0, min) });
  const [cursor, setCursor] = useState<Point>({ x: Math.max(0, min), y: Math.max(0, min) });
  // "ok": delivered. "bad": a wrong tap. "was": time ran out and the target is shown.
  const [mark, setMark] = useState<{ p: Point; kind: "ok" | "bad" | "was" } | null>(null);
  const [key, setKey] = useState(0);
  // The keyboard cursor is drawn only for players who use the arrow keys.
  const [keys, setKeys] = useState(false);
  const busy = mark?.kind === "ok" || mark?.kind === "was";
  const field = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  // Half a cell of margin on every side makes each whole grid cell a tap target; the axis numbers sit inside it.
  const span = max - min;
  const unit = 100 / (span + 1.1);
  const sx = (x: number) => (x - min + 0.6) * unit;
  const sy = (y: number) => (max - y + 0.5) * unit;
  const zero = Math.max(min, 0);

  /** A grid point in the percentages of the stage that the score popup uses; kept below the question. */
  function spot(p: Point) {
    const f = field.current?.getBoundingClientRect(), s = field.current?.closest(".arcade-stage")?.getBoundingClientRect();
    if (!f || !s || !s.width || !s.height) return { x: 50, y: 50 };
    return { x: ((f.left - s.left + (sx(p.x) / 100) * f.width) / s.width) * 100, y: Math.max(26, ((f.top - s.top + (sy(p.y) / 100) * f.height) / s.height) * 100) };
  }
  function next() {
    setMark(null);
    setTarget(nextTarget());
    setKey((k) => k + 1);
  }
  const left = useCountdown(SECONDS[api.level], !api.paused && !busy, () => {
    setMark({ p: target, kind: "was" });
    api.miss("הזמן עבר. הנקודה " + at(target) + " מסומנת בצהוב.");
    later(next, api.reducedMotion ? 1200 : 1800);
  }, key);

  function drop(p: Point) {
    if (api.paused || busy) return;
    setDrone(p);
    if (samePoint(p, target)) {
      setMark({ p, kind: "ok" });
      api.hit(10 + Math.round(left), spot(p));
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 800);
    } else {
      setMark({ p, kind: "bad" });
      const swapped = p.x === target.y && p.y === target.x;
      api.miss((swapped ? "קודם x ואחר כך y. " : "") + "זו הנקודה " + at(p) + ". חפשו את " + at(target) + ".");
      later(() => setMark((m) => (m?.kind === "bad" ? null : m)), 700);
    }
  }
  useKeys((e) => {
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      setKeys(true);
      setCursor((c) => ({
        x: Math.min(max, Math.max(min, c.x + (d === "right" ? 1 : d === "left" ? -1 : 0))),
        y: Math.min(max, Math.max(min, c.y + (d === "up" ? 1 : d === "down" ? -1 : 0))),
      }));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      drop(cursor);
    }
  }, !api.paused);

  const ticks = Array.from({ length: span + 1 }, (_, i) => min + i);
  return (
    <div className="ch">
      <p className="ag-prompt">הטיסו את הרחפן לנקודה <b dir="ltr" className="ch-target">{pointLabel(target)}</b></p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / SECONDS[api.level]) * 100 + "%" }} /></div>
      <div ref={field} className="ch-field" dir="ltr">
        <svg viewBox="0 0 100 100" role="img" aria-label={"מערכת צירים מ־" + min + " עד " + max + ". הסמן בנקודה " + pointLabel(cursor)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={sx(t)} y1={sy(max)} x2={sx(t)} y2={sy(min)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.8 : 0.35} />
              <line x1={sx(min)} y1={sy(t)} x2={sx(max)} y2={sy(t)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.8 : 0.35} />
            </g>
          ))}
          {ticks.flatMap((x) => ticks.map((y) => <circle key={x + "," + y} cx={sx(x)} cy={sy(y)} r={unit * 0.09} className="ch-dot" />))}
          {ticks.map((t) => (
            <g key={t} className="ch-num" fontSize={unit * 0.36}>
              <text x={t === 0 ? sx(t) - unit * 0.14 : sx(t)} y={sy(zero) + unit * 0.46} textAnchor={t === 0 ? "end" : "middle"}>{t}</text>
              {t !== 0 && <text x={sx(zero) - unit * 0.14} y={sy(t) + unit * 0.13} textAnchor="end">{t}</text>}
            </g>
          ))}
          <text x={sx(max) + unit * 0.2} y={sy(zero) - unit * 0.14} fontSize={unit * 0.4} className="ch-axis">x</text>
          <text x={sx(zero) + unit * 0.14} y={sy(max) - unit * 0.14} fontSize={unit * 0.4} className="ch-axis">y</text>
          {mark && <circle cx={sx(mark.p.x)} cy={sy(mark.p.y)} r={unit * 0.42} className={"ch-" + mark.kind} />}
          {keys && <circle cx={sx(cursor.x)} cy={sy(cursor.y)} r={unit * 0.3} className="ch-cursor" />}
          <g className="ch-drone" style={{ transform: `translate(${sx(drone.x)}px, ${sy(drone.y)}px)` }}>
            <rect x={-unit * 0.4} y={-unit * 0.15} width={unit * 0.8} height={unit * 0.3} rx={unit * 0.15} fill="#ff8a3d" />
            <ellipse cx={-unit * 0.4} cy={-unit * 0.21} rx={unit * 0.25} ry={unit * 0.07} fill="#231942" className="ch-prop" />
            <ellipse cx={unit * 0.4} cy={-unit * 0.21} rx={unit * 0.25} ry={unit * 0.07} fill="#231942" className="ch-prop" />
          </g>
          {/* The whole grid cell around a point is its tap target. */}
          {ticks.flatMap((x) => ticks.map((y) => (
            <rect
              key={x + "," + y}
              x={sx(x) - unit / 2} y={sy(y) - unit / 2} width={unit} height={unit}
              className="ch-cell"
              onClick={() => { setCursor({ x, y }); drop({ x, y }); }}
            />
          )))}
        </svg>
      </div>
      <p className="ch-help">המספר הראשון הוא x, על הציר האופקי. השני הוא y, על הציר האנכי.</p>
    </div>
  );
}

export default defineGame({
  slug: "coordinate-hunt",
  title: "ניווט במערכת צירים",
  howTo: "רחפן משלוחים צריך להגיע לנקודה (x, y). הקישו על הנקודה הנכונה במערכת הצירים לפני שהזמן נגמר. המספר הראשון הוא x.",
  controls: "הקישו על נקודה. במקלדת: חצים להזזת הסמן ו־Enter לשליחת הרחפן.",
  levels: [
    { name: "קל", hint: "רביע ראשון, עד 5" },
    { name: "בינוני", hint: "רביע ראשון, עד 7, פחות זמן" },
    { name: "מאתגר", hint: "ארבעה רביעים ומספרים שליליים" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "משלוח",
  theme: ["#35b8ff", "#2fcf6f"],
  Play,
});

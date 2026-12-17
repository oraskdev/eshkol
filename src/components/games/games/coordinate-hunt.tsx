"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { coordRange, coordTarget, pointLabel, samePoint, type Point } from "@/lib/games/numbers";
import "./games.css";

const SECONDS = [12, 10, 12];

function Play({ api }: PlayProps) {
  const { min, max } = coordRange(api.level);
  const [target, setTarget] = useState<Point>(() => coordTarget(api.level, Math.random));
  const [drone, setDrone] = useState<Point>({ x: Math.max(0, min), y: Math.max(0, min) });
  const [cursor, setCursor] = useState<Point>({ x: Math.max(0, min), y: Math.max(0, min) });
  const [mark, setMark] = useState<{ p: Point; ok: boolean } | null>(null);
  const [key, setKey] = useState(0);
  const span = max - min;
  const unit = 100 / (span + 2);
  const sx = (x: number) => (x - min + 1) * unit;
  const sy = (y: number) => (max - y + 1) * unit;

  const left = useCountdown(SECONDS[api.level], !api.paused && !mark?.ok, () => {
    api.miss("הזמן עבר. הנקודה הייתה " + pointLabel(target));
    setTarget((t) => coordTarget(api.level, Math.random, t));
    setKey((k) => k + 1);
  }, key);

  function drop(p: Point) {
    if (api.paused || mark?.ok) return;
    setDrone(p);
    if (samePoint(p, target)) {
      setMark({ p, ok: true });
      api.hit(10 + Math.round(left), { x: sx(p.x), y: 18 + sy(p.y) * 0.8 });
      window.setTimeout(() => {
        api.roundDone("החבילה נמסרה ל־" + pointLabel(p));
        setMark(null);
        setTarget((t) => coordTarget(api.level, Math.random, t));
        setKey((k) => k + 1);
      }, api.reducedMotion ? 300 : 800);
    } else {
      setMark({ p, ok: false });
      api.miss("זו הנקודה " + pointLabel(p) + ". חפשו את " + pointLabel(target));
      window.setTimeout(() => setMark(null), 700);
    }
  }
  useKeys((e) => {
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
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
      <div className="ch-field" dir="ltr">
        <svg viewBox="0 0 100 100" role="img" aria-label={"מערכת צירים מ־" + min + " עד " + max + ". הסמן בנקודה " + pointLabel(cursor)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={sx(t)} y1={sy(max)} x2={sx(t)} y2={sy(min)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.7 : 0.3} />
              <line x1={sx(min)} y1={sy(t)} x2={sx(max)} y2={sy(t)} stroke={t === 0 ? "#3a157a" : "#d6c2ff"} strokeWidth={t === 0 ? 0.7 : 0.3} />
              <text x={sx(t)} y={sy(Math.max(min, 0)) + unit * 0.62} fontSize={unit * 0.42} textAnchor="middle" fill="#5b5275">{t}</text>
              {t !== 0 && <text x={sx(Math.max(min, 0)) - unit * 0.3} y={sy(t) + unit * 0.15} fontSize={unit * 0.42} textAnchor="end" fill="#5b5275">{t}</text>}
            </g>
          ))}
          <text x={sx(max) + unit * 0.4} y={sy(Math.max(min, 0)) + unit * 0.2} fontSize={unit * 0.5} fill="#3a157a">x</text>
          <text x={sx(Math.max(min, 0)) + unit * 0.2} y={sy(max) - unit * 0.4} fontSize={unit * 0.5} fill="#3a157a">y</text>
          {ticks.flatMap((x) => ticks.map((y) => (
            <circle
              key={x + "," + y}
              cx={sx(x)} cy={sy(y)} r={unit * 0.32}
              className={"ch-dot" + (cursor.x === x && cursor.y === y ? " is-cursor" : "")}
              onClick={() => { setCursor({ x, y }); drop({ x, y }); }}
            />
          )))}
          {mark && <circle cx={sx(mark.p.x)} cy={sy(mark.p.y)} r={unit * 0.45} className={mark.ok ? "ch-ok" : "ch-bad"} />}
          <g className="ch-drone" style={{ transform: `translate(${sx(drone.x)}px, ${sy(drone.y)}px)` }}>
            <rect x={-unit * 0.5} y={-unit * 0.18} width={unit} height={unit * 0.36} rx={unit * 0.18} fill="#ff8a3d" />
            <ellipse cx={-unit * 0.5} cy={-unit * 0.25} rx={unit * 0.3} ry={unit * 0.08} fill="#231942" className="ch-prop" />
            <ellipse cx={unit * 0.5} cy={-unit * 0.25} rx={unit * 0.3} ry={unit * 0.08} fill="#231942" className="ch-prop" />
          </g>
        </svg>
      </div>
      <p className="ch-help">x הוא המספר על הציר האופקי, y על הציר האנכי</p>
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
    { name: "בינוני", hint: "רביע ראשון, עד 8" },
    { name: "מאתגר", hint: "ארבעה רביעים ומספרים שליליים" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "משלוח",
  theme: ["#35b8ff", "#2fcf6f"],
  Play,
});

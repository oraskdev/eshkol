"use client";
import { useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown } from "../engine/hooks";
import { DEAD_SEA, KINNERET, LAND, MAP_H, MAP_W, mapQuestion, mapSeconds, placesFor, project, type Place } from "@/lib/games/places";
import "./games.css";

const pts = (list: [number, number][]) => list.map(([lat, lon]) => { const p = project(lat, lon); return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");

function Play({ api }: PlayProps) {
  const [q, setQ] = useState<Place>(() => mapQuestion(api.level, Math.random));
  const [plane, setPlane] = useState(() => project(31.0, 34.6));
  const [shown, setShown] = useState<{ name: string; ok: boolean } | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const places = placesFor(api.level);

  function next() {
    setQ((p) => mapQuestion(api.level, Math.random, p.name));
    setShown(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(mapSeconds(api.level), !api.paused && !lock.current, () => {
    lock.current = true;
    setShown({ name: q.name, ok: false });
    api.miss("הזמן עבר. " + q.name + ": " + q.note);
    window.setTimeout(next, 1200);
  }, key);

  function choose(p: Place) {
    if (api.paused || lock.current) return;
    setPlane(project(p.lat, p.lon));
    if (p.name === q.name) {
      lock.current = true;
      setShown({ name: p.name, ok: true });
      const at = project(p.lat, p.lon);
      api.hit(10 + Math.round(left), { x: (at.x / MAP_W) * 100, y: 15 + (at.y / MAP_H) * 80 });
      api.announce("נכון! " + p.name + ": " + p.note);
      window.setTimeout(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1100);
    } else {
      setShown({ name: p.name, ok: false });
      api.miss("זו " + p.name + ". חפשו את " + q.name);
      window.setTimeout(() => setShown((s) => (s && !s.ok ? null : s)), 900);
    }
  }

  const land = useMemo(() => pts(LAND), []);
  const sea = useMemo(() => pts(DEAD_SEA), []);
  const k = project(KINNERET.lat, KINNERET.lon);
  const kr = { x: (KINNERET.rLon / 1.75) * MAP_W, y: (KINNERET.rLat / 3.95) * MAP_H };
  return (
    <div className="im">
      <p className="ag-prompt">איפה במפה: <b className="im-target">{q.name}</b>?</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / mapSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="im-map">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="group" aria-label="מפה סכמטית: הים התיכון ממערב, הכנרת, נהר הירדן וים המלח במזרח, ומפרץ אילת בדרום">
          <rect width={MAP_W} height={MAP_H} fill="#9fd8ff" />
          <polygon points={land} fill="#f3e3b5" stroke="#c9a96a" strokeWidth="2" />
          <ellipse cx={k.x} cy={k.y} rx={kr.x} ry={kr.y} fill="#5bb8f0" />
          <polygon points={sea} fill="#5bb8f0" />
          <polyline points={pts([[32.73, 35.57], [32.4, 35.55], [32.0, 35.53], [31.76, 35.53]])} fill="none" stroke="#5bb8f0" strokeWidth="3" />
          <text x="40" y="250" fontSize="16" fill="#1d6fa5" transform="rotate(-70 40 250)">הים התיכון</text>
          {places.map((p, i) => {
            const at = project(p.lat, p.lon);
            const isShown = shown?.name === p.name;
            return (
              <g key={p.name} className={"im-place" + (isShown ? (shown!.ok ? " is-right" : " is-wrong") : "")}>
                <circle
                  cx={at.x} cy={at.y} r="18"
                  className="im-hit"
                  role="button"
                  tabIndex={0}
                  aria-label={"נקודה " + (i + 1)}
                  onClick={() => choose(p)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(p); } }}
                />
                <circle cx={at.x} cy={at.y} r={p.name === "הר חרמון" ? 7 : 8} className="im-dot" />
                {isShown && (
                  <text x={at.x > MAP_W * 0.6 ? at.x - 12 : at.x + 12} y={at.y + 5} textAnchor={at.x > MAP_W * 0.6 ? "end" : "start"} className="im-label">{p.name}</text>
                )}
              </g>
            );
          })}
          <g className="im-plane" style={{ transform: `translate(${plane.x}px, ${plane.y}px)` }} aria-hidden="true">
            <path d="M0 -14 4 -4 14 2v4L4 3 3 11l4 3v3l-7-2-7 2v-3l4-3-1-8-10 3V2L-4-4Z" fill="#7c3aed" stroke="#fff" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
      <p className="im-help">מפה סכמטית לפי מיקום משוער. הקישו על הנקודה המתאימה.</p>
    </div>
  );
}

export default defineGame({
  slug: "israel-map-quest",
  title: "מסע במפת ישראל",
  howTo: "מטוס קטן טס בין ערים ומקומות בארץ. קראו את השם והקישו על הנקודה הנכונה במפה לפני שנגמר הזמן. אחרי תשובה נכונה תופיע עובדה קצרה.",
  controls: "הקישו על נקודה. עם מקלדת: Tab עובר בין הנקודות ו־Enter בוחר.",
  levels: [
    { name: "קל", hint: "5 ערים גדולות" },
    { name: "בינוני", hint: "11 ערים מהצפון ועד אילת" },
    { name: "מאתגר", hint: "17 מקומות, כולל החרמון ומצפה רמון" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "יעד",
  theme: ["#35b8ff", "#2fcf6f"],
  Play,
});

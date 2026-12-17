"use client";
import { useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown } from "../engine/hooks";
import { LANDS, lonlat, OCEAN_SPOTS, regionName, regionsFor, WORLD_H, WORLD_W, worldQuestion, worldSeconds, type WorldQuestion } from "@/lib/games/world";
import "./new-games.css";

const LAND_COLORS: Record<string, string> = {
  asia: "#ffc531", africa: "#ff8a3d", europe: "#a78bfa", namerica: "#2fbf5f", samerica: "#9fdc5a", australia: "#ff5fa2", antarctica: "#f1f1f7",
};
/** Where the label and the ship go for each region, in [longitude, latitude]. */
const CENTERS: Record<string, [number, number]> = {
  asia: [95, 48], africa: [20, 5], europe: [20, 52], namerica: [-100, 45], samerica: [-60, -15], australia: [134, -25], antarctica: [40, -72],
  pacific: [-140, 5], atlantic: [-35, 25], indian: [78, -20], arctic: [0, 78],
};
const pts = (ring: [number, number][]) => ring.map(([lo, la]) => { const p = lonlat(lo, la); return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");

function Play({ api }: PlayProps) {
  const [q, setQ] = useState<WorldQuestion>(() => worldQuestion(api.level, Math.random));
  const [shown, setShown] = useState<{ id: string; ok: boolean } | null>(null);
  const [ship, setShip] = useState(() => lonlat(-30, 0));
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const regions = regionsFor(api.level);
  const secs = worldSeconds(api.level);
  const shapes = useMemo(() => Object.fromEntries(Object.entries(LANDS).map(([id, rings]) => [id, rings.map(pts)])), []);

  function next() {
    setQ((p) => worldQuestion(api.level, Math.random, p.prompt));
    setShown(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setShown({ id: q.target, ok: false });
    api.miss("הזמן עבר. זו " + regionName(q.target));
    window.setTimeout(next, 1300);
  }, key);

  function choose(id: string) {
    if (api.paused || lock.current) return;
    const [lo, la] = CENTERS[id];
    setShip(lonlat(lo, la));
    if (id === q.target) {
      lock.current = true;
      setShown({ id, ok: true });
      const p = lonlat(lo, la);
      api.hit(10 + Math.round(left), { x: (p.x / WORLD_W) * 100, y: 18 + (p.y / WORLD_H) * 60 });
      api.announce("נכון! " + regionName(id));
      window.setTimeout(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1000);
    } else {
      setShown({ id, ok: false });
      api.miss("זו " + regionName(id) + ". חפשו " + (api.level >= 2 ? "שוב" : "את " + regionName(q.target)));
      window.setTimeout(() => setShown((s) => (s && !s.ok ? null : s)), 900);
    }
  }
  const keyed = (id: string) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": "אזור " + (regions.findIndex((r) => r.id === id) + 1),
    onClick: () => choose(id),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(id); } },
  });

  return (
    <div className="wc">
      <p className="ag-prompt">{api.level >= 2 ? q.prompt : <>איפה <b className="wc-target">{q.prompt}</b>?</>}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="wc-map" dir="ltr">
        <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} role="group" aria-label="מפת עולם סכמטית: היבשות והאוקיינוסים">
          <rect width={WORLD_W} height={WORLD_H} fill="#7cc8f5" />
          {[0, 30, 60, 90, 120].map((y) => <line key={y} x1="0" x2={WORLD_W} y1={y + 24} y2={y + 24} stroke="#fff" strokeOpacity=".18" strokeWidth=".4" />)}
          {regions.filter((r) => !r.ocean).map((r) => (
            <g key={r.id} className={"wc-land" + (shown?.id === r.id ? (shown.ok ? " is-right" : " is-wrong") : "")} {...keyed(r.id)}>
              {shapes[r.id].map((p, i) => <polygon key={i} points={p} fill={LAND_COLORS[r.id]} stroke="#5b5275" strokeWidth=".6" strokeLinejoin="round" />)}
            </g>
          ))}
          <ellipse cx={lonlat(34, 43.5).x} cy={lonlat(34, 43.5).y} rx="6.5" ry="2.3" fill="#7cc8f5" pointerEvents="none" />
          <ellipse cx={lonlat(50.5, 41.5).x} cy={lonlat(50.5, 41.5).y} rx="2.2" ry="4.6" fill="#7cc8f5" pointerEvents="none" />
          {regions.filter((r) => r.ocean).flatMap((r) => OCEAN_SPOTS[r.id].map(([lo, la], i) => {
            const p = lonlat(lo, la);
            return (
              <g key={r.id + i} className={"wc-ocean" + (shown?.id === r.id ? (shown.ok ? " is-right" : " is-wrong") : "")} {...keyed(r.id)}>
                <circle cx={p.x} cy={p.y} r="9" />
                <path d={`M${p.x - 5} ${p.y}q2.5-3 5 0t5 0`} fill="none" stroke="#fff" strokeWidth="1.2" />
              </g>
            );
          }))}
          {shown && (() => { const [lo, la] = CENTERS[shown.id]; const p = lonlat(lo, la); return <text className="wc-label" x={p.x} y={p.y - 6} textAnchor="middle">{regionName(shown.id)}</text>; })()}
          <g className="wc-ship" style={{ transform: `translate(${ship.x}px, ${ship.y}px)` }} aria-hidden="true">
            <path d="M-7 0h14l-3 4h-8Z" fill="#e53935" /><path d="M0 0v-9l6 6H0" fill="#fff" stroke="#231942" strokeWidth=".5" />
          </g>
        </svg>
      </div>
      <p className="wc-help">מפה סכמטית: הצורות והמיקומים משוערים בלבד.{api.level >= 1 ? " העיגולים הכחולים הם האוקיינוסים." : ""}</p>
    </div>
  );
}

export default defineGame({
  slug: "world-continents-quest",
  title: "מסע בין היבשות",
  howTo: "ספינה קטנה מפליגה סביב העולם. קראו את השם או את הרמז והקישו על היבשת או על האוקיינוס הנכון במפה לפני שהזמן נגמר.",
  controls: "הקישו על יבשת או על עיגול של אוקיינוס. במקלדת: Tab עובר בין האזורים ו־Enter בוחר.",
  levels: [
    { name: "קל", hint: "שבע היבשות" },
    { name: "בינוני", hint: "יבשות וארבעה אוקיינוסים" },
    { name: "מאתגר", hint: "רמזים: הנילוס, האוורסט, הקנגורו" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "יעד",
  theme: ["#35b8ff", "#2fbf5f"],
  Play,
});

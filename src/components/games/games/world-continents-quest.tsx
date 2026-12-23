"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown } from "../engine/hooks";
import {
  isOcean, LANDS, lonlat, OCEAN_SPOTS, regionFact, regionName, regionsFor, WORLD_H, WORLD_K, WORLD_W, worldRounds, worldRun, worldSeconds, worldTap,
  type WorldQuestion,
} from "@/lib/games/world";
import "./new-games.css";
import "./fix-world-continents-quest.css";

const LAND_COLORS: Record<string, string> = {
  asia: "#ffc531", africa: "#ff8a3d", europe: "#a78bfa", namerica: "#2fbf5f", samerica: "#9fdc5a", australia: "#ff9ec4", antarctica: "#f1f1f7",
};
/** Where the label and the ship go for each region, in [longitude, latitude]. */
const CENTERS: Record<string, [number, number]> = {
  asia: [95, 48], africa: [20, 5], europe: [20, 52], namerica: [-100, 45], samerica: [-60, -15], australia: [134, -25], antarctica: [40, -76],
  pacific: [-140, 5], atlantic: [-40, 28], indian: [78, -20], arctic: [0, 80],
};
const LABEL_FONT = 15;
const pts = (ring: [number, number][]) => ring.map(([lo, la]) => { const p = lonlat(lo, la); return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
/** Time to read the fact or the correction before the next question. */
const readMs = (text: string) => Math.min(4200, 1900 + text.length * 45);
type Mark = { id: string; state: "right" | "wrong" | "answer" };

function Play({ api }: PlayProps) {
  const level = api.level;
  const [queue, setQueue] = useState<WorldQuestion[]>(() => worldRun(level, Math.random));
  const q = queue[0];
  const [marks, setMarks] = useState<Mark[]>([]);
  const [ship, setShip] = useState(() => lonlat(-30, 0));
  const [key, setKey] = useState(0);
  const [busy, setBusy] = useState(false);
  // The highlight for keyboard focus is shown only while the keyboard is in use, never after a tap.
  const [keys, setKeys] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const regions = regionsFor(level);
  const secs = worldSeconds(level);
  const shapes = useMemo(() => Object.fromEntries(Object.entries(LANDS).map(([id, rings]) => [id, rings.map(pts)])), []);
  const stateOf = (id: string) => marks.find((m) => m.id === id)?.state ?? "";

  function next(done: boolean) {
    // A question that was not answered comes back at the end of the run; nothing repeats before that.
    setQueue((list) => (list.length < 2 ? list : done ? list.slice(1) : [...list.slice(1), list[0]]));
    setMarks([]);
    setBusy(false);
    setKey((k) => k + 1);
  }
  const sailTo = (id: string) => { const [lo, la] = CENTERS[id]; setShip(lonlat(lo, la)); };
  const left = useCountdown(secs, !api.paused && !busy, () => {
    setBusy(true);
    setMarks([{ id: q.target, state: "answer" }]);
    sailTo(q.target);
    const text = "הזמן עבר. התשובה: " + regionName(q.target) + ".";
    api.miss(text);
    later(() => next(false), readMs(text));
  }, key);

  /** A point of the map as a percentage of the stage, for the score popup. */
  function stageAt(id: string) {
    const [lo, la] = CENTERS[id];
    const p = lonlat(lo, la), m = svg.current?.getScreenCTM(), box = svg.current?.closest(".arcade-stage")?.getBoundingClientRect();
    if (!m || !box || !box.width || !box.height) return undefined;
    const pc = (v: number) => Math.max(10, Math.min(90, v));
    // Below the place, so the popup does not cover its name.
    return { x: pc(((m.a * p.x + m.e - box.left) / box.width) * 100), y: pc(((m.d * (p.y + 34) + m.f - box.top) / box.height) * 100) };
  }

  function choose(id: string) {
    if (api.paused || busy) return;
    sailTo(id);
    if (id === q.target) {
      setBusy(true);
      setMarks([{ id, state: "right" }]);
      api.hit(10 + Math.round(left), stageAt(id));
      const text = level >= 2 ? "נכון! " + regionName(id) + "." : regionFact(id);
      api.announce(text);
      later(() => { api.roundDone(); next(true); }, readMs(text));
    } else if (level >= 2) {
      // A clue cannot be retried once the answer is told: the right place is shown and the clue returns later.
      setBusy(true);
      setMarks([{ id, state: "wrong" }, { id: q.target, state: "answer" }]);
      const text = "כאן " + regionName(id) + ". הרמז מתאים ל" + regionName(q.target).replace(/^ה/, "") + ".";
      api.miss(text);
      later(() => next(false), readMs(text));
    } else {
      setMarks([{ id, state: "wrong" }]);
      api.miss("כאן " + regionName(id) + ". חפשו את " + regionName(q.target) + ".");
      later(() => setMarks((m) => (m.length === 1 && m[0].state === "wrong" && m[0].id === id ? [] : m)), 1700);
    }
  }
  /**
   * Every tap on the map is read from its place on the map: land is its continent, open water is its ocean.
   * When an ocean is asked, water never counts as a continent, however close to a coast it is.
   */
  function tapMap(e: React.MouseEvent) {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const id = worldTap(at.x, at.y, level, isOcean(q.target));
    if (id) choose(id);
  }
  const keyed = (id: string, ocean: boolean) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": "אזור " + (regions.findIndex((r) => r.id === id) + 1),
    // A wave button is its ocean; a tap on land is read by `tapMap` on the map itself.
    onClick: (e: React.MouseEvent<SVGGElement>) => { e.currentTarget.blur(); if (ocean) { e.stopPropagation(); choose(id); } },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(id); } },
  });
  const label = (m: Mark) => {
    const [lo, la] = CENTERS[m.id];
    const p = lonlat(lo, la), name = regionName(m.id), half = ([...name].length * LABEL_FONT * 0.56) / 2 + 3;
    return (
      <text key={m.id} className={"wc-label is-" + m.state} direction="ltr" fontSize={LABEL_FONT} x={Math.max(half, Math.min(WORLD_W - half, p.x))} y={Math.max(LABEL_FONT, p.y - 16)} textAnchor="middle">{name}</text>
    );
  };

  return (
    <div className={"wc wq" + (keys ? " is-keys" : "")} onPointerDown={() => setKeys(false)} onKeyDown={(e) => { if (e.key === "Tab") setKeys(true); }}>
      <p className="ag-prompt">{level >= 2 ? q.prompt : <>איפה <b className="wc-target">{q.prompt}</b>?</>}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="wc-map" dir="ltr">
        <svg ref={svg} viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} role="group" aria-label="מפת עולם סכמטית: היבשות והאוקיינוסים" onClick={tapMap}>
          <defs>
            <pattern id="wq-no" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="#c2185b" /><rect width="3" height="7" fill="#fff" />
            </pattern>
          </defs>
          <rect className="wc-sea" width={WORLD_W} height={WORLD_H} fill="#7cc8f5" />
          {[60, 30, 0, -30, -60].map((la) => <line key={la} x1="0" x2={WORLD_W} y1={lonlat(0, la).y} y2={lonlat(0, la).y} stroke="#fff" strokeOpacity=".18" strokeWidth=".5" pointerEvents="none" />)}
          {regions.filter((r) => !r.ocean).map((r) => (
            <g key={r.id} className={"wc-land" + (stateOf(r.id) ? " is-" + stateOf(r.id) : "")} {...keyed(r.id, false)}>
              {shapes[r.id].map((p, i) => <polygon key={i} points={p} fill={LAND_COLORS[r.id]} stroke="#5b5275" strokeWidth=".7" strokeLinejoin="round" />)}
            </g>
          ))}
          <ellipse cx={lonlat(34, 43.5).x} cy={lonlat(34, 43.5).y} rx="6.5" ry={2.3 * WORLD_K} fill="#7cc8f5" pointerEvents="none" />
          <ellipse cx={lonlat(50.5, 41.5).x} cy={lonlat(50.5, 41.5).y} rx="2.2" ry={4.6 * WORLD_K} fill="#7cc8f5" pointerEvents="none" />
          {regions.filter((r) => r.ocean).flatMap((r) => OCEAN_SPOTS[r.id].map(([lo, la], i) => {
            const p = lonlat(lo, la);
            return (
              <g key={r.id + i} className={"wc-ocean" + (stateOf(r.id) ? " is-" + stateOf(r.id) : "")} {...keyed(r.id, true)}>
                {/* The whole sea is the tap target; this ring only gives the button a finger-sized box. */}
                <circle className="wc-reach" cx={p.x} cy={p.y} r="27" fill="none" pointerEvents="none" />
                <circle className="wc-wave" cx={p.x} cy={p.y} r="13" />
                <path d={`M${p.x - 8} ${p.y}q4-4.6 8 0t8 0`} fill="none" stroke="#fff" strokeWidth="2" pointerEvents="none" />
              </g>
            );
          }))}
          <g className="wc-ship" style={{ transform: `translate(${ship.x}px, ${ship.y}px)` }} aria-hidden="true">
            <path d="M-9 0h18l-4 5h-10Z" fill="#e53935" /><path d="M0 0v-11l7 7H0" fill="#fff" stroke="#231942" strokeWidth=".6" />
          </g>
          {marks.map(label)}
        </svg>
      </div>
      {/* A key to the map: what can be tapped and what the marks mean. It never names a place. */}
      <ul className="wq-legend" aria-label="מקרא">
        <li><i className="wq-key is-land" />יבשת</li>
        {level >= 1 && <li><i className="wq-key is-sea" />אוקיינוס: כל המים שלו</li>}
        <li><i className="wq-key is-right" />נכון</li>
        <li><i className="wq-key is-wrong" />לא כאן</li>
      </ul>
      <p className="wc-help">מפה סכמטית: הצורות והמיקומים משוערים בלבד.</p>
    </div>
  );
}

export default defineGame({
  slug: "world-continents-quest",
  title: "מסע בין היבשות",
  howTo: "ספינה קטנה מפליגה סביב העולם. קראו את השם או את הרמז והקישו על היבשת או על האוקיינוס הנכון במפה לפני שהזמן נגמר.",
  controls: "הקישו על יבשת, או על המים של האוקיינוס. במקלדת: Tab עובר בין האזורים ו־Enter בוחר.",
  levels: [
    { name: "קל", hint: "שבע היבשות" },
    { name: "בינוני", hint: "יבשות וארבעה אוקיינוסים" },
    { name: "מאתגר", hint: "רמזים: הנילוס, האוורסט, הקנגורו" },
  ],
  lives: 3,
  rounds: worldRounds,
  roundLabel: "יעד",
  theme: ["#35b8ff", "#2fbf5f"],
  Play,
});

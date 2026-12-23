"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown } from "../engine/hooks";
import {
  DEAD_SEA, KINNERET, LABEL_FONT, labelBox, LAND, LENS_FONT, LENS_SPAN, lensCentre, lensLabel, MAP_H, MAP_VIEW, MAP_W, mapRounds, mapRun, mapSeconds,
  mapStudySeconds, placesFor, project, resolveTap, SEA, type Place,
} from "@/lib/games/places";
import "./games.css";
import "./fix-israel-map-quest.css";

const pts = (list: [number, number][]) => list.map(([lat, lon]) => { const p = project(lat, lon); return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
const LAND_PTS = pts(LAND), SEA_PTS = pts(SEA), DEAD_PTS = pts(DEAD_SEA);
const JORDAN_PTS = pts([[32.73, 35.57], [32.4, 35.55], [32.0, 35.53], [31.76, 35.53]]);
/** Where the coast leaves the top of the frame. */
const SEA_NORTH_X = project(SEA[1][0], SEA[1][1]).x, SEA_WEST_X = project(SEA[0][0], SEA[0][1]).x;
const K = project(KINNERET.lat, KINNERET.lon);
const KR = { x: (KINNERET.rLon / 1.75) * MAP_W, y: (KINNERET.rLat / 3.95) * MAP_H };
/** Finger tolerance in screen pixels: a tap within 24px of a dot counts (a 48px target). */
const TAP_PX = 24, UNCLEAR_PX = 8;
/** Time to read a fact before the next question; the shell keeps its message up about this long. */
const readMs = (text: string) => Math.min(4200, 1900 + text.length * 45);

function MapArt() {
  return (
    <>
      <rect x={MAP_VIEW.x} y={MAP_VIEW.y} width={MAP_VIEW.w} height={MAP_VIEW.h} fill="#ece6d6" />
      {/* The strip above the frame: the sea goes on north along the coast. */}
      <polygon points={`${SEA_WEST_X},${MAP_VIEW.y} ${SEA_NORTH_X + 14},${MAP_VIEW.y} ${SEA_NORTH_X},0.5 ${SEA_WEST_X},0.5`} fill="#9fd8ff" />
      <polygon points={SEA_PTS} fill="#9fd8ff" />
      <polygon points="120,633.5 132,623.8 130,640 112,640" fill="#9fd8ff" />
      <polygon points={LAND_PTS} fill="#f6e2a4" stroke="#c9a96a" strokeWidth="2" />
      <ellipse cx={K.x} cy={K.y} rx={KR.x} ry={KR.y} fill="#5bb8f0" />
      <polygon points={DEAD_PTS} fill="#5bb8f0" />
      <polyline points={JORDAN_PTS} fill="none" stroke="#5bb8f0" strokeWidth="3" />
      <text x="-50" y="290" fontSize="17" fill="#1d6fa5" direction="ltr" textAnchor="middle" transform="rotate(-78 -50 290)">הים התיכון</text>
    </>
  );
}

function Label({ p, lens }: { p: Place; lens?: { x: number; y: number } | null }) {
  if (lens) {
    // In the magnifier the name is drawn smaller (the picture is enlarged) and is placed so that it is never cut by the edge.
    const l = lensLabel(p, lens);
    // Size and outline are set as styles: the shared sheet gives every map name one size, which is far too big here.
    return l && <text x={l.x} y={l.y + LENS_FONT * 0.34} style={{ fontSize: LENS_FONT, strokeWidth: 2.5 }} direction="ltr" textAnchor={l.anchor} className="im-label">{p.name}</text>;
  }
  const b = labelBox(p);
  const at = project(p.lat, p.lon);
  const x = p.side === "s" ? at.x : p.side === "w" ? at.x - 14 : at.x + 14;
  const y = p.side === "s" ? at.y + 26 : b.y;
  return (
    <text x={x} y={y + LABEL_FONT * 0.34} fontSize={LABEL_FONT} strokeWidth={5} direction="ltr" textAnchor={p.side === "s" ? "middle" : p.side === "w" ? "end" : "start"} className="im-label">{p.name}</text>
  );
}

function Play({ api }: PlayProps) {
  const level = api.level;
  const places = placesFor(level);
  const [queue, setQueue] = useState<Place[]>(() => mapRun(level, Math.random));
  const q = queue[0];
  const [plane, setPlane] = useState(() => project(31.0, 34.6));
  // The plane parks beside the dot it flew to, on the side away from the name, so it never hides the name.
  const flyTo = (p: Place) => { const at = project(p.lat, p.lon); setPlane(p.side === "s" ? { x: at.x, y: at.y - 32 } : { x: at.x + (p.side === "w" ? 30 : -30), y: at.y }); };
  const [shown, setShown] = useState<{ name: string; state: "right" | "wrong" | "answer" } | null>(null);
  const [key, setKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [study, setStudy] = useState(mapStudySeconds(level) > 0);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const lensSvg = useRef<SVGSVGElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  // Easy is a learning map with every name written on it; medium shows the names only before the questions.
  const names = level === 0 || study;

  function next(done: boolean) {
    // A place that timed out comes back at the end of the run, so no place repeats before the others were asked.
    setQueue((list) => (list.length < 2 ? list : done ? list.slice(1) : [...list.slice(1), list[0]]));
    setShown(null);
    setBusy(false);
    setKey((k) => k + 1);
  }
  const studyLeft = useCountdown(mapStudySeconds(level) || 1, study && !api.paused, () => setStudy(false), 0);
  const left = useCountdown(mapSeconds(level), !api.paused && !busy && !lens && !study, () => {
    setBusy(true);
    setLens(null);
    setShown({ name: q.name, state: "answer" });
    flyTo(q);
    const text = "הזמן עבר. " + q.name + ": " + q.note;
    api.miss(text);
    later(() => next(false), readMs(text));
  }, key);

  /** A point of the map as a percentage of the stage, for the score popup. */
  function stageAt(x: number, y: number) {
    const el = svg.current, m = el?.getScreenCTM(), box = el?.closest(".arcade-stage")?.getBoundingClientRect();
    if (!m || !box || !box.width || !box.height) return undefined;
    const pc = (v: number) => Math.max(10, Math.min(90, v));
    return { x: pc(((m.a * x + m.e - box.left) / box.width) * 100), y: pc(((m.d * y + m.f - box.top) / box.height) * 100) };
  }

  function choose(p: Place) {
    if (api.paused || busy || study) return;
    setLens(null);
    const at = project(p.lat, p.lon);
    flyTo(p);
    if (p.name === q.name) {
      setBusy(true);
      setShown({ name: p.name, state: "right" });
      // The popup opens above the dot (below it at the top of the map), clear of the name beside the dot.
      api.hit(10 + Math.round(left), stageAt(at.x, at.y < 110 ? at.y + 80 : at.y - 70));
      const text = p.name + ": " + p.note;
      api.announce(text);
      later(() => { api.roundDone(); next(true); }, readMs(text));
    } else {
      setShown({ name: p.name, state: "wrong" });
      api.miss("כאן " + p.name + ". חפשו את " + q.name + ".");
      later(() => setShown((s) => (s && s.state === "wrong" && s.name === p.name ? null : s)), 1700);
    }
  }

  /** Finds what a tap means: one clear dot, or two close dots (then the magnifier opens and nothing is lost). */
  function tap(e: React.MouseEvent<SVGSVGElement>, el: SVGSVGElement | null, inLens: boolean) {
    // A tapped dot keeps no focus mark: the mark is for the keyboard only.
    if (document.activeElement instanceof SVGElement) document.activeElement.blur();
    if (api.paused || busy || study) return;
    const m = el?.getScreenCTM();
    if (!m || !m.a) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const t = resolveTap(places, at.x, at.y, TAP_PX / m.a, inLens ? 0 : UNCLEAR_PX / m.a, names && !inLens);
    if (t.kind === "place") choose(t.place);
    else if (t.kind === "unclear") { setLens(lensCentre(t.places)); api.sfx("tap"); }
  }

  const dots = (inLens: boolean) => places.map((p, i) => {
    const at = project(p.lat, p.lon);
    const state = shown?.name === p.name ? shown.state : "";
    return (
      <g key={p.name} className={"im-place" + (state ? " is-" + state : "")}>
        {!inLens && (
          <circle
            cx={at.x} cy={at.y} r="36"
            className="im-hit"
            role="button"
            tabIndex={0}
            aria-label={names ? p.name : "נקודה " + (i + 1)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(p); } }}
          />
        )}
        {state === "answer" && <circle cx={at.x} cy={at.y} r="20" className="im-ring" />}
        <circle cx={at.x} cy={at.y} r={inLens ? 6 : 10} strokeWidth={inLens ? 2 : 3} className="im-dot" />
        {(names || state) && <Label p={p} lens={inLens ? lens : null} />}
      </g>
    );
  });
  return (
    <div className={"im" + (names ? " is-named" : "")}>
      {study
        ? <p className="ag-prompt">זכרו איפה כל עיר. מתחילים בעוד <b className="im-target" dir="ltr">{Math.ceil(studyLeft)}</b></p>
        : <p className="ag-prompt">איפה במפה: <b className="im-target">{q.name}</b>?</p>}
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (study ? studyLeft / mapStudySeconds(level) : left / mapSeconds(level)) * 100 + "%" }} /></div>
      <div className="im-map">
        <svg ref={svg} viewBox={`${MAP_VIEW.x} ${MAP_VIEW.y} ${MAP_VIEW.w} ${MAP_VIEW.h}`} role="group" onClick={(e) => tap(e, svg.current, false)} aria-label="מפה סכמטית: הים התיכון ממערב, הכנרת, נהר הירדן וים המלח במזרח, ומפרץ אילת בדרום">
          <MapArt />
          {dots(false)}
          <g className="im-plane" style={{ transform: `translate(${plane.x}px, ${plane.y}px)` }} aria-hidden="true">
            <path d="M0 -14 4 -4 14 2v4L4 3 3 11l4 3v3l-7-2-7 2v-3l4-3-1-8-10 3V2L-4-4Z" fill="#7c3aed" stroke="#fff" strokeWidth="1.5" />
          </g>
        </svg>
        {lens && (
          <div className="im-lens-wrap" onClick={() => setLens(null)}>
            <div className="im-lens" onClick={(e) => e.stopPropagation()}>
              <p>נקודות צמודות. הקישו על הנכונה:</p>
              <svg ref={lensSvg} viewBox={`${lens.x - LENS_SPAN / 2} ${lens.y - LENS_SPAN / 2} ${LENS_SPAN} ${LENS_SPAN}`} onClick={(e) => tap(e, lensSvg.current, true)} aria-hidden="true">
                <MapArt />
                {dots(true)}
              </svg>
            </div>
          </div>
        )}
      </div>
      {study
        ? <button type="button" className="im-go" onClick={() => setStudy(false)}>מוכנים, התחילו!</button>
        : <p className="im-help">מפה סכמטית. הקישו על הנקודה{level === 0 ? " או על השם" : ""}.</p>}
    </div>
  );
}

export default defineGame({
  slug: "israel-map-quest",
  title: "מסע במפת ישראל",
  howTo: "מטוס קטן טס בין ערים ומקומות בארץ. קראו את השם והקישו על הנקודה הנכונה במפה לפני שנגמר הזמן. אחרי תשובה נכונה תופיע עובדה קצרה. כששתי נקודות צמודות נפתחת זכוכית מגדלת.",
  controls: "הקישו על נקודה. עם מקלדת: Tab עובר בין הנקודות ו־Enter בוחר.",
  levels: [
    { name: "קל", hint: "8 ערים, השמות כתובים על המפה" },
    { name: "בינוני", hint: "13 ערים, השמות מוצגים רק בהתחלה" },
    { name: "מאתגר", hint: "19 מקומות בלי שמות, כולל החרמון ומצפה רמון" },
  ],
  lives: 3,
  rounds: mapRounds,
  roundLabel: "יעד",
  theme: ["#35b8ff", "#2fcf6f"],
  Play,
});

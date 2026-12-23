"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { ANGLE_NAMES, ANGLE_RULES, angleDeck, angleDecoys, angleHit, angleKind, angleTolerance, armAngle, type AngleKind, type AngleShot } from "@/lib/games/algebra";
import "./new-games.css";
import "./fix-angle-arm.css";

const CX = 100, CY = 100, R = 84;
/** Balloons float just outside the protractor. */
const RB = R + 13;
/** The cannon view leaves room around the half circle for the balloons. */
const VIEW = { x: -12, y: -10, w: 224, h: 126 };
const SECONDS = [12, 18, 18];
const KINDS: AngleKind[] = ["acute", "right", "obtuse", "straight"];
const COLORS = ["#ff5fa2", "#35b8ff", "#2fbf5f", "#ff8a3d"];
const at = (deg: number, r = R) => ({ x: CX + r * Math.cos((deg * Math.PI) / 180), y: CY - r * Math.sin((deg * Math.PI) / 180) });

/** One round: the angle, and in the cannon levels every balloon on the arc (the target is one of them). */
type Task = AngleShot & { balloons: number[] };

function Play({ api }: PlayProps) {
  const classify = api.level === 0;
  // The angles of the run come from one shuffled deck, so none repeats.
  const deck = useRef<AngleShot[]>([]);
  function draw(): Task {
    if (!deck.current.length) deck.current = angleDeck(api.level, Math.random);
    const shot = deck.current.pop()!;
    return { ...shot, balloons: classify ? [] : [shot.deg, ...angleDecoys(api.level, shot.deg, Math.random)].sort((a, b) => a - b) };
  }
  const first = useRef<Task | null>(null);
  if (!first.current) first.current = draw();
  const [task, setTask] = useState<Task>(first.current);
  const [arm, setArm] = useState(45);
  const [shot, setShot] = useState<{ ok: boolean } | null>(null);
  const [picked, setPicked] = useState<AngleKind | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const taught = useRef(new Set<AngleKind>());
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const secs = SECONDS[api.level];
  const target = task.deg;
  const kind = angleKind(target);
  const shown = classify ? target : arm;
  /** The answer is on screen: the angle gets its size, and a right angle its little square. */
  const told = picked !== null || shot !== null;

  function next() {
    setTask(draw());
    setShot(null);
    setPicked(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    const why = classify ? "הזמן עבר. זו זווית " + ANGLE_NAMES[kind] + ": " + target + "°" : "הזמן עבר. הבלון של " + target + "° מסומן";
    api.miss(why);
    if (classify) setPicked(kind);
    else setShot({ ok: false });
    // The next angle waits until the explanation has left the screen: it covers the question.
    later(next, toastMs(why) + 300);
  }, key);

  function name(k: AngleKind) {
    if (api.paused || lock.current) return;
    lock.current = true;
    setPicked(k);
    if (kind === k) {
      api.hit(10 + Math.round(left), { x: 50, y: 22 });
      // The rule of each kind is shown once in a run, the first time that kind is named correctly.
      const rule = taught.current.has(k) ? undefined : ANGLE_RULES[k] + ", וכאן " + target + "°";
      taught.current.add(k);
      later(() => { api.roundDone(rule); next(); }, api.reducedMotion ? 350 : 800);
    } else {
      // The right name lights up and a new angle comes: a second guess is never rewarded.
      const why = "לא " + ANGLE_NAMES[k] + ". " + ANGLE_RULES[kind] + ", וכאן " + target + "°";
      api.miss(why);
      later(next, toastMs(why) + 300);
    }
  }
  function fire() {
    if (api.paused || lock.current || classify) return;
    lock.current = true;
    const ok = angleHit(api.level, target, arm);
    setShot({ ok });
    if (ok) {
      const off = Math.abs(arm - target), p = at(target, RB);
      api.hit(10 + (angleTolerance(api.level) - off) * 2 + Math.round(left / 2), { x: ((p.x - VIEW.x) / VIEW.w) * 100, y: 22 + ((p.y - VIEW.y) / VIEW.h) * 40 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1100);
    } else {
      const other = task.balloons.find((b) => b !== target && angleHit(api.level, b, arm));
      const why = (other !== undefined ? "פגעתם בבלון של " + other + "°" : "כיוונתם ל־" + arm + "°") + ". הבלון הנכון ב־" + target + "°";
      api.miss(why);
      later(next, toastMs(why) + 300);
    }
  }
  function aim(e: React.PointerEvent) {
    const r = svg.current?.getBoundingClientRect();
    if (!r || lock.current || classify) return;
    const x = VIEW.x + ((e.clientX - r.left) / r.width) * VIEW.w, y = VIEW.y + ((e.clientY - r.top) / r.height) * VIEW.h;
    setArm(armAngle(x - CX, y - CY));
  }
  useKeys((e) => {
    if (classify) {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < 4) { e.preventDefault(); name(KINDS[i]); }
      return;
    }
    const d = keyDir(e);
    if (d === "left" || d === "up") { e.preventDefault(); if (!lock.current) setArm((a) => Math.min(180, a + 5)); }
    if (d === "right" || d === "down") { e.preventDefault(); if (!lock.current) setArm((a) => Math.max(0, a - 5)); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(); }
  }, !api.paused);

  const arcEnd = at(shown, 26);
  const wedge = <path d={`M${CX} ${CY}L${CX + 26} ${CY}A26 26 0 0 0 ${arcEnd.x} ${arcEnd.y}Z`} fill="#ff8fc0" opacity=".55" />;
  const labels = api.level === 1 ? Array.from({ length: 10 }, (_, i) => i * 20) : [0, 90, 180];
  const mid = at(task.rot + target / 2, target >= 150 ? 44 : 50);
  return (
    <div className="aa">
      <p className="ag-prompt">{classify ? "איזו זווית זו?" : <>פוצצו את הבלון שב־<b dir="ltr">{target}°</b></>}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      {classify ? (
        <div className="aa-field is-name" key={key}>
          <svg viewBox="0 0 200 200" role="img" aria-label={told ? "זווית של " + target + " מעלות" : "זווית בין שתי קרניים. איזו זווית זו?"}>
            <circle cx={CX} cy={CY} r="96" fill="#fff" stroke="#d6c2ff" strokeWidth="1.5" />
            {/* The whole drawing is turned, so a right angle is not always an upright L. No square marker before the answer. */}
            <g transform={`rotate(${-task.rot} ${CX} ${CY})`}>
              {wedge}
              {told && target === 90 && <path d={`M${CX + 12} ${CY}v-12h-12`} fill="none" stroke="#231942" strokeWidth="1.6" />}
              <line x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="#231942" strokeWidth="5" strokeLinecap="round" />
              <line className="aa-arm is-swing" x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${-target}deg)` }} />
            </g>
            <circle cx={CX} cy={CY} r="6" fill="#ffc531" stroke="#231942" strokeWidth="2" />
            {told && <text className="aa-size" x={mid.x} y={mid.y + 5} fontSize="15" textAnchor="middle" fontWeight="900" fill="#231942">{target}°</text>}
          </svg>
        </div>
      ) : (
        <div className="aa-field is-aim" key={key}>
          <svg
            ref={svg}
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            role="img"
            aria-label={"תותח עם מד זווית ו־" + task.balloons.length + " בלונים. הזרוע עכשיו ב־" + arm + " מעלות"}
            onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); aim(e); }}
            onPointerMove={(e) => { if (drag.current) aim(e); }}
            onPointerUp={() => { drag.current = false; }}
            onPointerCancel={() => { drag.current = false; }}
          >
            <path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}Z`} fill="#fff" stroke="#d6c2ff" strokeWidth="1.5" />
            {Array.from({ length: 37 }, (_, i) => {
              const a = i * 5, p1 = at(a, R), p2 = at(a, i % 2 ? R - 4 : i % 4 ? R - 7 : R - 10);
              return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#5b5275" strokeWidth={i % 2 ? 0.7 : 1.3} />;
            })}
            {/* 0 and 180 sit above the base line, so the line does not strike them through. */}
            {labels.map((a) => { const p = at(a, R - 20); return <text key={a} x={p.x} y={a % 180 === 0 ? CY - 5.5 : p.y + 3.5} fontSize="10" textAnchor="middle" fontWeight="700" fill="#3a157a">{a}</text>; })}
            {wedge}
            <line x1={CX} y1={CY} x2={CX + R + 6} y2={CY} stroke="#231942" strokeWidth="4" strokeLinecap="round" />
            {/* All balloons look alike before the shot; only the number in the question says which one to pop. */}
            {task.balloons.map((b, i) => {
              const p = at(b, RB), isTarget = b === target, popped = shot?.ok && isTarget;
              return (
                <g key={b} className={"aa-target" + (popped ? " is-pop" : "")}>
                  <circle cx={p.x} cy={p.y} r="9" fill={shot && isTarget ? (shot.ok ? "#2fcf6f" : "#ffc531") : COLORS[i % COLORS.length]} stroke={shot && isTarget ? "#231942" : "#fff"} strokeWidth={shot && isTarget ? 2.2 : 1.5} />
                  {shot && isTarget && !popped && <text x={p.x} y={p.y + 3} fontSize="7.5" textAnchor="middle" fontWeight="900" fill="#231942">{target}°</text>}
                </g>
              );
            })}
            {/* The arm is drawn along 0° and turned with CSS, so it swings smoothly. */}
            <line className="aa-arm" x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${-arm}deg)` }} />
            {shot && <line className="aa-jet" x1={CX} y1={CY} x2={at(arm, RB).x} y2={at(arm, RB).y} stroke="#35b8ff" strokeWidth="3" strokeDasharray="4 3" />}
            <circle cx={CX} cy={CY} r="7" fill="#ffc531" stroke="#231942" strokeWidth="2" />
          </svg>
        </div>
      )}
      {classify ? (
        <div className="ag-choices aa-kinds">
          {KINDS.map((k, i) => (
            <button key={k} type="button" className={"ag-choice" + (picked !== null && kind === k ? " is-right" : picked === k ? " is-wrong" : "")} onClick={() => name(k)} aria-label={"זווית " + ANGLE_NAMES[k] + " (מקש " + (i + 1) + ")"}>
              {ANGLE_NAMES[k]}
            </button>
          ))}
        </div>
      ) : (
        <div className="aa-controls" dir="ltr">
          <button type="button" className="ag-choice" onClick={() => !lock.current && setArm((a) => Math.min(180, a + 5))} aria-label="הגדילו ב־5 מעלות">+5°</button>
          <span className="aa-read" dir="ltr" aria-live="polite">{api.level === 2 && !shot ? "?°" : arm + "°"}</span>
          <button type="button" className="ag-choice" onClick={() => !lock.current && setArm((a) => Math.max(0, a - 5))} aria-label="הקטינו ב־5 מעלות">−5°</button>
          <button type="button" className="arcade-start aa-fire" onClick={fire} data-testid="aa-fire">ירו!</button>
        </div>
      )}
    </div>
  );
}

export default defineGame({
  slug: "angle-arm",
  title: "תותח הזוויות",
  howTo: "כמה בלונים מרחפים מעל מד הזווית. סובבו את זרוע התותח אל הבלון שנמצא בדיוק בזווית המבוקשת, וירו. ברמה הראשונה מזהים אם הזווית חדה, ישרה, קהה או שטוחה.",
  controls: "גררו את הזרוע באצבע או בעכבר, או השתמשו בכפתורי ±5°. במקלדת: חצים לסיבוב ו־Enter לירייה. ברמה הראשונה: מקשים 1–4.",
  levels: [
    { name: "קל", hint: "חדה, ישרה, קהה או שטוחה" },
    { name: "בינוני", hint: "כיוון עם מד זווית, דיוק של 5°" },
    { name: "מאתגר", hint: "אומדן בלי מספרים, דיוק של 10°" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "בלון",
  theme: ["#7c3aed", "#ff8a3d"],
  Play,
});

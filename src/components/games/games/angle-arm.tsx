"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import { ANGLE_NAMES, ANGLE_RULES, angleHit, angleKind, angleTarget, angleTolerance, armAngle, type AngleKind } from "@/lib/games/algebra";
import "./new-games.css";

const CX = 100, CY = 100, R = 84;
const SECONDS = [10, 16, 14];
const KINDS: AngleKind[] = ["acute", "right", "obtuse", "straight"];
const at = (deg: number, r = R) => ({ x: CX + r * Math.cos((deg * Math.PI) / 180), y: CY - r * Math.sin((deg * Math.PI) / 180) });

function Play({ api }: PlayProps) {
  const classify = api.level === 0;
  const [target, setTarget] = useState(() => angleTarget(api.level, Math.random));
  const [arm, setArm] = useState(45);
  const [shot, setShot] = useState<{ ok: boolean } | null>(null);
  const [picked, setPicked] = useState<AngleKind | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const secs = SECONDS[api.level];
  const shown = classify ? target : arm;

  function next() {
    setTarget((t) => angleTarget(api.level, Math.random, t));
    setShot(null);
    setPicked(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    api.miss(classify ? "הזמן עבר. זו זווית " + ANGLE_NAMES[angleKind(target)] : "הזמן עבר. היעד היה " + target + "°");
    if (!classify) setShot({ ok: false });
    window.setTimeout(next, 1100);
  }, key);

  function name(k: AngleKind) {
    if (api.paused || lock.current) return;
    setPicked(k);
    if (angleKind(target) === k) {
      lock.current = true;
      api.hit(10 + Math.round(left), { x: 50, y: 35 });
      window.setTimeout(() => { api.roundDone(ANGLE_RULES[k]); next(); }, api.reducedMotion ? 350 : 800);
    } else {
      api.miss(target + "°: " + ANGLE_RULES[angleKind(target)]);
      window.setTimeout(() => setPicked((p) => (p === k ? null : p)), 700);
    }
  }
  function fire() {
    if (api.paused || lock.current || classify) return;
    lock.current = true;
    const ok = angleHit(api.level, target, arm);
    setShot({ ok });
    if (ok) {
      const off = Math.abs(arm - target);
      api.hit(10 + (angleTolerance(api.level) - off) * 2 + Math.round(left / 2), { x: (at(target).x / 200) * 100, y: 15 + (at(target).y / 110) * 70 });
      api.announce(off === 0 ? "בול! " + target + "°" : "פגיעה! כיוונתם " + arm + "° והיעד " + target + "°");
      window.setTimeout(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1100);
    } else {
      api.miss("כיוונתם " + arm + "°, והיעד היה " + target + "°");
      window.setTimeout(next, 1300);
    }
  }
  function aim(e: React.PointerEvent) {
    const r = svg.current?.getBoundingClientRect();
    if (!r || lock.current || classify) return;
    const x = ((e.clientX - r.left) / r.width) * 200, y = ((e.clientY - r.top) / r.height) * 112;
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
  const labels = api.level === 1 ? Array.from({ length: 19 }, (_, i) => i * 10) : api.level === 2 ? [0, 90, 180] : [];
  return (
    <div className="aa">
      <p className="ag-prompt">{classify ? "איזו זווית זו?" : <>כוונו את התותח ל־<b dir="ltr">{target}°</b></>}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="aa-field" key={key}>
        <svg
          ref={svg}
          viewBox="0 0 200 112"
          role="img"
          aria-label={"זווית של " + shown + " מעלות"}
          onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); aim(e); }}
          onPointerMove={(e) => { if (drag.current) aim(e); }}
          onPointerUp={() => { drag.current = false; }}
        >
          <path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}Z`} fill="#fff" stroke="#d6c2ff" strokeWidth="1.5" />
          {Array.from({ length: 37 }, (_, i) => {
            const a = i * 5, p1 = at(a, R), p2 = at(a, i % 2 ? R - 4 : R - 8);
            return classify ? null : <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#9a95b5" strokeWidth={i % 2 ? 0.6 : 1} />;
          })}
          {labels.map((a) => { const p = at(a, R - 15); return <text key={a} x={p.x} y={p.y + 2} fontSize="6.5" textAnchor="middle" fill="#5b5275">{a}</text>; })}
          <path d={`M${CX} ${CY}L${CX + 26} ${CY}A26 26 0 ${shown > 180 ? 1 : 0} 0 ${arcEnd.x} ${arcEnd.y}Z`} fill={shown === 90 ? "#ffc531" : "#ff8fc0"} opacity=".55" />
          {shown === 90 && <path d={`M${CX + 10} ${CY}v-10h-10`} fill="none" stroke="#231942" strokeWidth="1.2" />}
          <line x1={CX} y1={CY} x2={CX + R + 6} y2={CY} stroke="#231942" strokeWidth="4" strokeLinecap="round" />
          {/* The arm is drawn along 0° and turned with CSS, so it swings smoothly; in the naming level it swings in from 0°. */}
          <line className={"aa-arm" + (classify ? " is-swing" : "")} x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${-shown}deg)` }} />
          {shot && (() => { const t = at(target, R - 4); return (
            <g className={"aa-target" + (shot.ok ? " is-pop" : "")}>
              <circle cx={t.x} cy={t.y} r="8" fill={shot.ok ? "#2fcf6f" : "#ff5fa2"} stroke="#fff" strokeWidth="2" />
              <text x={t.x} y={t.y - 11} fontSize="7" textAnchor="middle" fontWeight="800" fill="#231942">{target}°</text>
            </g>); })()}
          {shot && <line className="aa-jet" x1={CX} y1={CY} x2={at(arm, R + 10).x} y2={at(arm, R + 10).y} stroke="#35b8ff" strokeWidth="3" strokeDasharray="4 3" />}
          <circle cx={CX} cy={CY} r="7" fill="#ffc531" stroke="#231942" strokeWidth="2" />
        </svg>
      </div>
      {classify ? (
        <div className="ag-choices aa-kinds">
          {KINDS.map((k, i) => (
            <button key={k} type="button" className={"ag-choice" + (picked === k ? (angleKind(target) === k ? " is-right" : " is-wrong") : "")} onClick={() => name(k)} aria-label={"זווית " + ANGLE_NAMES[k] + " (מקש " + (i + 1) + ")"}>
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
  howTo: "סובבו את זרוע התותח כך שהזווית בינה לבין הקרקע תהיה בגודל המבוקש, וירו בבלון. ברמה הראשונה מזהים אם הזווית חדה, ישרה, קהה או שטוחה.",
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

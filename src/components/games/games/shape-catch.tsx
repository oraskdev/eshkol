"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useFallers } from "../engine/fallers";
import {
  FALL_START, fallingPiece, freeLanes, laneSpeed, laneX, matchesShape, pieceName, RHOMBUS_POINTS, shapeRounds, shapeRun, shapeTilt, type Piece, type ShapeTarget,
} from "@/lib/games/places";
import { ShapeIcon } from "./art";
import "./games.css";
import "./fix-shape-catch.css";

const PER_ROUND = 5;
/** Every third wanted shape that falls to the ground costs a heart. */
const SLIP_LIMIT = 3;

const FILLS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];
/** The rhombus is drawn here, long and narrow, so it never looks like a tilted square. */
function Shape({ piece }: { piece: Piece }) {
  if (piece.kind !== "rhombus") return <ShapeIcon kind={piece.kind} color={piece.color} />;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <polygon points={RHOMBUS_POINTS.map((p) => p.join(",")).join(" ")} fill={FILLS[piece.color % FILLS.length]} stroke="#231942" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Centre of an element as a percentage of the stage, for the score popup. */
function stagePoint(el: Element) {
  const box = el.closest(".arcade-stage")?.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (!box || !box.width || !box.height) return undefined;
  return { x: ((r.left + r.width / 2 - box.left) / box.width) * 100, y: Math.max(8, ((r.top - box.top) / box.height) * 100) };
}

function Play({ api }: PlayProps) {
  const [run] = useState<ShapeTarget[]>(() => shapeRun(api.level, Math.random));
  const [step, setStep] = useState(0);
  const [caught, setCaught] = useState(0);
  const [slips, setSlips] = useState(0);
  const target = run[step % run.length];
  const t = useRef(target);
  t.current = target;
  const slipRef = useRef(0);
  const speed = [11, 13, 14][api.level] + api.round * 1.2;

  const f = useFallers<Piece & { spin: number }>({
    running: !api.paused,
    spawnEvery: Math.max(0.55, 1 - api.round * 0.08),
    max: 6,
    // Shapes fall in four lanes, each lane at its own steady speed, so two shapes never cover each other.
    spawn: (items) => {
      const free = freeLanes(items);
      if (!free.length) return null;
      const lane = free[Math.floor(Math.random() * free.length)];
      return { x: laneX(lane), y: FALL_START, vx: 0, vy: laneSpeed(lane, speed), data: { ...fallingPiece(api.level, t.current, Math.random), spin: Math.random() < 0.5 ? -1 : 1 } };
    },
    // A wanted shape that reaches the ground was missed.
    onExit: (s) => {
      if (!matchesShape(t.current, s.data.kind, s.data.color)) return;
      const n = slipRef.current + 1;
      if (n >= SLIP_LIMIT) {
        slipRef.current = 0;
        setSlips(0);
        api.miss("נפלו " + SLIP_LIMIT + " צורות שהיה צריך לתפוס. מחפשים: " + t.current.label);
      } else {
        slipRef.current = n;
        setSlips(n);
        api.sfx("bad");
        api.announce("פספסתם " + pieceName(s.data, t.current) + "! " + (SLIP_LIMIT - n === 1 ? "עוד פספוס אחד ויורד לב." : "תפסו לפני שנופל לרצפה."));
      }
    },
  });

  function tap(id: number, piece: Piece, el: Element) {
    if (api.paused) return;
    f.pop(id);
    if (matchesShape(t.current, piece.kind, piece.color)) {
      api.hit(10, stagePoint(el));
      const n = caught + 1;
      if (n >= PER_ROUND) {
        const next = run[(step + 1) % run.length];
        setCaught(0);
        setStep(step + 1);
        t.current = next;
        f.clear();
        api.roundDone("מעולה! עכשיו מחפשים: " + next.label);
      } else setCaught(n);
    } else {
      api.miss("זה " + pieceName(piece, t.current) + ". מחפשים: " + t.current.label);
    }
  }

  return (
    <div className="sc">
      {/* Two fixed lines: the counter has its own line, so the card and the sky never change size. */}
      <p className="ag-prompt">
        <span className="sc-meta">
          <span>תפסו רק:</span>
          <span className="sc-count" dir="ltr">{caught}/{PER_ROUND}</span>
          <span role="img" className="sc-slips" aria-label={"צורות שנפלו: " + slips + " מתוך " + SLIP_LIMIT}>
            <small aria-hidden="true">נפלו</small>
            {Array.from({ length: SLIP_LIMIT }, (_, i) => <i key={i} className={i < slips ? "is-on" : ""} />)}
          </span>
        </span>
        <b className="sc-target">{target.label}</b>
      </p>
      <div className="ag-field sc-sky">
        {f.items.map((s) => (
          <button
            key={s.id}
            type="button"
            className={"ag-faller sc-shape" + (s.gone ? " is-gone" : "")}
            style={{ left: s.x + "%", top: s.y + "%" }}
            onClick={(e) => tap(s.id, s.data, e.currentTarget)}
            aria-label={pieceName(s.data, target)}
          >
            <span style={{ rotate: api.reducedMotion ? undefined : shapeTilt(s.data.kind, s.age, s.data.spin) + "deg" }}><Shape piece={s.data} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "shape-catch",
  title: "גשם של צורות",
  howTo: "צורות נופלות מהשמיים. הקישו רק על הצורה שמבקשים, ולא על צורות אחרות. אל תתנו לצורה מתאימה ליפול לרצפה: כל שלוש שנופלות מורידות לב. כל חמש צורות נכונות, מבקשים צורה חדשה.",
  controls: "הקישו או לחצו על הצורה. עם מקלדת: Tab עובר בין הצורות ו־Enter תופס.",
  levels: [
    { name: "קל", hint: "עיגול, ריבוע ומשולש" },
    { name: "בינוני", hint: "גם מלבן, מעוין ואליפסה" },
    { name: "מאתגר", hint: "לפי מספר הצלעות וגם לפי צבע" },
  ],
  lives: 3,
  rounds: shapeRounds,
  theme: ["#ff5fa2", "#ffc531"],
  Play,
});

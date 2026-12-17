"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useFallers } from "../engine/fallers";
import { fallingShape, matchesShape, shapeTarget, SHAPES, type ShapeKind, type ShapeTarget } from "@/lib/games/places";
import { ShapeIcon } from "./art";
import "./games.css";

const PER_ROUND = 5;

function Play({ api }: PlayProps) {
  const [target, setTarget] = useState<ShapeTarget>(() => shapeTarget(api.level, Math.random));
  const [caught, setCaught] = useState(0);
  const t = useRef(target);
  t.current = target;
  const speed = [11, 13, 14][api.level] + api.round * 1.2;

  const f = useFallers<{ kind: ShapeKind; c: number; spin: number }>({
    running: !api.paused,
    spawnEvery: Math.max(0.55, 1 - api.round * 0.08),
    max: 6,
    spawn: () => ({
      x: 10 + Math.random() * 80,
      y: -8,
      vx: 0,
      vy: speed + Math.random() * 4,
      data: { kind: fallingShape(api.level, t.current, Math.random), c: Math.floor(Math.random() * 6), spin: Math.random() < 0.5 ? -1 : 1 },
    }),
  });

  function tap(id: number, kind: ShapeKind, x: number, y: number) {
    if (api.paused) return;
    if (matchesShape(t.current, kind)) {
      f.pop(id);
      api.hit(10, { x, y });
      const n = caught + 1;
      if (n >= PER_ROUND) {
        setCaught(0);
        const next = shapeTarget(api.level, Math.random, t.current.label);
        setTarget(next);
        t.current = next;
        f.clear();
        api.roundDone("מעולה! עכשיו מחפשים: " + next.label);
      } else setCaught(n);
    } else {
      f.pop(id);
      api.miss("זה " + SHAPES[kind].name + ". מחפשים: " + t.current.label);
    }
  }

  return (
    <div className="sc">
      <p className="ag-prompt">תפסו רק: <b className="sc-target">{target.label}</b> <span className="sc-count">{caught}/{PER_ROUND}</span></p>
      <div className="ag-field sc-sky">
        {f.items.map((s) => (
          <button
            key={s.id}
            type="button"
            className={"ag-faller sc-shape" + (s.gone ? " is-gone" : "")}
            style={{ left: s.x + "%", top: s.y + "%", rotate: api.reducedMotion ? undefined : s.age * 40 * s.data.spin + "deg" }}
            onClick={() => tap(s.id, s.data.kind, s.x, s.y)}
            aria-label={SHAPES[s.data.kind].name}
          >
            <ShapeIcon kind={s.data.kind} color={s.data.c} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "shape-catch",
  title: "גשם של צורות",
  howTo: "צורות נופלות מהשמיים. הקישו רק על הצורה שמבקשים, ולא על צורות אחרות. כל חמש צורות נכונות, מבקשים צורה חדשה.",
  controls: "הקישו או לחצו על הצורה. עם מקלדת: Tab עובר בין הצורות ו־Enter תופס.",
  levels: [
    { name: "קל", hint: "עיגול, ריבוע ומשולש" },
    { name: "בינוני", hint: "גם מלבן, מעוין ואליפסה" },
    { name: "מאתגר", hint: "לפי מספר הצלעות" },
  ],
  lives: 3,
  rounds: () => 4,
  theme: ["#ff5fa2", "#ffc531"],
  Play,
});

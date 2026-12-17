"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { bondDecoy, bondQuestion, type Bond } from "@/lib/games/numbers";
import "./games.css";

const BASKET_Y = 86;
const BASKET_HALF = 11;

function Play({ api }: PlayProps) {
  const [q, setQ] = useState<Bond>(() => bondQuestion(api.level, Math.random));
  const qRef = useRef(q);
  qRef.current = q;
  const [basket, setBasket] = useState(50);
  const basketRef = useRef(50);
  const held = useRef<0 | -1 | 1>(0);
  const field = useRef<HTMLDivElement>(null);
  const sinceAnswer = useRef(0);
  const speed = [12, 14, 15][api.level] + api.round * 0.8;

  const f = useFallers<{ n: number }>({
    running: !api.paused,
    spawnEvery: 1.05,
    max: 5,
    spawn: (list) => {
      const answerOut = list.some((x) => !x.gone && x.data.n === qRef.current.missing);
      sinceAnswer.current += 1;
      const answer = !answerOut && (sinceAnswer.current >= 3 || Math.random() < 0.35);
      if (answer) sinceAnswer.current = 0;
      return { x: 8 + Math.random() * 84, y: -6, vx: 0, vy: speed, data: { n: answer ? qRef.current.missing : bondDecoy(qRef.current, Math.random) } };
    },
  });

  function moveTo(x: number) {
    const v = Math.min(92, Math.max(8, x));
    basketRef.current = v;
    setBasket(v);
  }

  // Each frame: move with held keys, then catch numbers that reach the basket.
  useLoop((dt) => {
    if (held.current) moveTo(basketRef.current + held.current * 70 * dt);
    for (const it of f.current.current) {
      if (it.gone || it.y < BASKET_Y - 3 || it.y > BASKET_Y + 4) continue;
      if (Math.abs(it.x - basketRef.current) > BASKET_HALF) continue;
      f.pop(it.id);
      if (it.data.n === qRef.current.missing) {
        api.hit(10, { x: it.x, y: 70 });
        const next = bondQuestion(api.level, Math.random, qRef.current.part);
        qRef.current = next;
        setQ(next);
        f.update((list) => list.map((x) => (x.gone ? x : { ...x, data: { n: bondDecoy(next, Math.random) } })));
        api.roundDone(next.part + " ועוד כמה הם " + next.whole + "?");
      } else {
        api.miss(it.data.n + " לא משלים. " + qRef.current.part + " ועוד " + it.data.n + " הם " + (qRef.current.part + it.data.n));
      }
    }
  }, !api.paused);

  useKeys((e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      held.current = e.key === "ArrowLeft" ? -1 : 1;
      const up = (u: KeyboardEvent) => { if (u.key === e.key) { held.current = 0; window.removeEventListener("keyup", up); } };
      window.addEventListener("keyup", up);
    }
  }, !api.paused);

  function point(e: React.PointerEvent) {
    const r = field.current?.getBoundingClientRect();
    if (!r || api.paused) return;
    moveTo(((e.clientX - r.left) / r.width) * 100);
  }

  return (
    <div className="nb">
      <p className="ag-prompt nb-eq" dir="ltr">
        <span>{q.part}</span> + <span className="nb-gap">?</span> = <span>{q.whole}</span>
      </p>
      <div ref={field} className="ag-field nb-sky" dir="ltr" onPointerDown={point} onPointerMove={(e) => (e.buttons || e.pointerType !== "mouse") && point(e)}>
        {f.items.map((it) => (
          <span key={it.id} className={"ag-faller nb-drop" + (it.gone ? " is-gone" : "")} style={{ left: it.x + "%", top: it.y + "%" }} aria-hidden="true">
            {it.data.n}
          </span>
        ))}
        <div className="nb-basket" style={{ left: basket + "%", top: BASKET_Y + "%" }} aria-hidden="true">
          <svg viewBox="0 0 100 50"><path d="M4 8h92l-12 38H16Z" fill="#ff8a3d" stroke="#8b5a2b" strokeWidth="4" /><path d="M14 20h72M18 32h64" stroke="#8b5a2b" strokeWidth="3" /></svg>
        </div>
      </div>
      <div className="nb-pad" role="group" aria-label="הזזת הסל">
        <button type="button" onPointerDown={() => (held.current = 1)} onPointerUp={() => (held.current = 0)} onPointerLeave={() => (held.current = 0)} onClick={() => moveTo(basketRef.current + 8)} aria-label="סל ימינה">▶</button>
        <button type="button" onPointerDown={() => (held.current = -1)} onPointerUp={() => (held.current = 0)} onPointerLeave={() => (held.current = 0)} onClick={() => moveTo(basketRef.current - 8)} aria-label="סל שמאלה">◀</button>
      </div>
    </div>
  );
}

export default defineGame({
  slug: "number-bond-catch",
  title: "הסל המשלים",
  howTo: "מספרים נופלים מלמעלה. הזיזו את הסל ותפסו רק את המספר שמשלים את התרגיל. מספר אחר בסל מוריד לב.",
  controls: "גררו את האצבע או העכבר על המגרש, החזיקו חצים ימינה ושמאלה, או הכפתורים.",
  levels: [
    { name: "קל", hint: "השלמה ל־5" },
    { name: "בינוני", hint: "השלמה ל־10" },
    { name: "מאתגר", hint: "השלמה ל־20" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "תרגיל",
  theme: ["#2fcf6f", "#ffc531"],
  Play,
});

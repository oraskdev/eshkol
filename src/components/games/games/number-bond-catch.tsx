"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { bondMaker, bondSpawn, LANES, type Bond } from "@/lib/games/numbers";
import "./games.css";
import "./fix-number-bond-catch.css";

const BASKET_Y = 86;
const BASKET_HALF = 11;
/** The right number comes with the first or the second drop after a new question: within about two seconds. */
const wait = () => (Math.random() < 0.5 ? 0 : 1);

function Play({ api }: PlayProps) {
  const [nextBond] = useState(() => bondMaker(api.level, Math.random));
  const [q, setQ] = useState<Bond>(() => nextBond());
  const qRef = useRef(q);
  const qid = useRef(0);
  const due = useRef(wait());
  // A right number that falls past the basket costs a heart once per question.
  const missed = useRef(false);
  const [basket, setBasket] = useState(50);
  const basketRef = useRef(50);
  const held = useRef<0 | -1 | 1>(0);
  const field = useRef<HTMLDivElement>(null);
  const speed = [13, 15, 17][api.level] + api.round * 0.8;

  // A falling number keeps its value until it lands. `q` is the question it was dropped for.
  const f = useFallers<{ n: number; lane: number; q: number }>({
    running: !api.paused,
    spawnEvery: 1.05,
    max: 12,
    spawn: (list) => {
      const b = qRef.current;
      const live = list.filter((x) => !x.gone);
      // Is the right number on its way? One left over from an earlier question counts only while it is still high up.
      const coming = live.some((x) => x.data.n === b.missing && x.y < (x.data.q === qid.current ? BASKET_Y : 30));
      const answer = !coming && due.current <= 0;
      const s = bondSpawn(b, live.map((x) => ({ lane: x.data.lane, y: x.y, n: x.data.n })), answer, Math.random);
      if (!s) return null;
      if (!coming && !answer) due.current -= 1;
      return { x: LANES[s.lane], y: -6, vx: 0, vy: speed, data: { ...s, q: qid.current } };
    },
    onExit: (it) => {
      const b = qRef.current;
      if (it.data.q !== qid.current || it.data.n !== b.missing) return;
      due.current = 0;
      if (missed.current) return;
      missed.current = true;
      api.miss("פספסתם את " + b.missing + ". " + b.part + " ועוד " + b.missing + " הם " + b.whole + ".");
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
      const b = qRef.current;
      if (it.data.n === b.missing) {
        api.hit(10, { x: it.x, y: 68 });
        const next = nextBond();
        qRef.current = next;
        qid.current += 1;
        due.current = wait();
        missed.current = false;
        setQ(next);
        api.roundDone();
      } else {
        api.miss(b.part + " ועוד " + it.data.n + " הם " + (b.part + it.data.n) + ", לא " + b.whole + ".");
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
  howTo: "מספרים נופלים מלמעלה. הזיזו את הסל ותפסו רק את המספר שמשלים את התרגיל. מספר אחר בסל, או מספר נכון שנפל לידו, מורידים לב.",
  controls: "גררו את האצבע או העכבר על המגרש, החזיקו חצים ימינה ושמאלה, או הכפתורים.",
  levels: [
    { name: "קל", hint: "השלמה ל־4, ל־5 ול־6" },
    { name: "בינוני", hint: "השלמה ל־10" },
    { name: "מאתגר", hint: "השלמה ל־20" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "תרגיל",
  theme: ["#2fcf6f", "#ffc531"],
  Play,
});

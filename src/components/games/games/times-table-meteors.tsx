"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { METEOR_LAND, METEOR_SLOTS, METEOR_START, meteorSpeed, tableMaker, type Product } from "@/lib/games/numbers";
import "./games.css";
import "./fix-times-table-meteors.css";

/** "5 כפול 7 הם 35": safe inside right-to-left text, unlike "5 × 7 = 35". */
const inWords = (q: Product) => q.a + " כפול " + q.b + " הם " + q.answer;

function Play({ api }: PlayProps) {
  const [nextQ] = useState(() => tableMaker(api.level, Math.random));
  const [q, setQ] = useState<Product>(() => nextQ());
  const qRef = useRef(q);
  const qid = useRef(0);
  // Between a shot or a landing and the next question nothing can be shot.
  const locked = useRef(false);
  const sent = useRef(0);
  const [laser, setLaser] = useState<{ x: number; y: number; k: number } | null>(null);
  const speed = meteorSpeed(api.level, api.round);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  // A wave of four meteors per question, one per column: the product and three near misses.
  const f = useFallers<{ n: number; q: number; slot: number }>({
    running: !api.paused,
    spawnEvery: 0.4,
    max: 4,
    spawn: () => {
      // Each column is filled once per question: a meteor that was shot or fell away does not come back.
      const slot = sent.current;
      if (locked.current || slot >= qRef.current.wave.length) return null;
      sent.current += 1;
      // Meteors appear inside the field, under the question card, never behind it.
      return { x: METEOR_SLOTS[slot] + (Math.random() - 0.5) * 3, y: METEOR_START, vx: 0, vy: speed, data: { n: qRef.current.wave[slot], q: qid.current, slot } };
    },
  });

  function nextQuestion() {
    const n = nextQ();
    qRef.current = n;
    qid.current += 1;
    sent.current = 0;
    locked.current = false;
    setQ(n);
    f.clear();
  }
  /** A mistake ends the question: the answer was just shown, so shooting it now would be a gift. */
  function fail(text: string) {
    locked.current = true;
    api.miss(text);
    later(nextQuestion, 900);
  }

  // The right meteor reaching the city is a miss.
  useLoop(() => {
    if (locked.current) return;
    const cur = qRef.current;
    if (f.current.current.some((m) => !m.gone && m.data.q === qid.current && m.data.n === cur.answer && m.y >= METEOR_LAND))
      fail("המטאור " + cur.answer + " נחת על העיר. " + inWords(cur) + ".");
  }, !api.paused);

  function shoot(id: number, n: number, x: number, y: number) {
    if (api.paused || locked.current) return;
    const cur = qRef.current;
    setLaser({ x, y, k: id });
    f.pop(id);
    if (n === cur.answer) {
      locked.current = true;
      api.sfx("pop");
      // The field starts under the question card: keep the popup off the card.
      api.hit(10, { x, y: Math.max(26, 13 + y * 0.87) });
      later(() => { api.roundDone(); nextQuestion(); }, 250);
    } else {
      fail(inWords(cur) + ", לא " + n + ".");
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    const live = f.current.current.filter((m) => !m.gone).sort((a, b) => a.x - b.x);
    if (i >= 0 && i < live.length) { e.preventDefault(); shoot(live[i].id, live[i].data.n, live[i].x, live[i].y); }
  }, !api.paused);

  return (
    <div className="tm">
      <p className="ag-prompt tm-q" dir="ltr">{q.a} × {q.b} = ?</p>
      <div className="ag-field tm-space">
        <svg className="tm-stars" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 41) % 100} cy={(i * 67) % 100} r={0.5} fill="#fff" />)}
        </svg>
        {f.items.map((m) => (
          <button
            key={m.id}
            type="button"
            className={"ag-faller tm-rock" + (m.gone ? " is-gone" : "")}
            style={{ left: m.x + "%", top: m.y + "%" }}
            onClick={() => shoot(m.id, m.data.n, m.x, m.y)}
            aria-label={"מטאור " + m.data.n}
          >
            <svg viewBox="0 0 60 60" aria-hidden="true">
              <path d="M30 -10 26 12M38 -8l-4 16" stroke="#ff8a3d" strokeWidth="5" strokeLinecap="round" opacity=".7" />
              <circle cx="30" cy="32" r="22" fill="#8a6d5b" stroke="#4a3528" strokeWidth="3" />
              <circle cx="21" cy="24" r="4" fill="#6b5143" /><circle cx="40" cy="41" r="3" fill="#6b5143" />
              <text x="30" y="39" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">{m.data.n}</text>
            </svg>
          </button>
        ))}
        {laser && <span key={laser.k} className="tm-laser" style={{ left: laser.x + "%", height: 100 - laser.y + "%" }} aria-hidden="true" />}
        <div className="tm-city" aria-hidden="true" />
      </div>
    </div>
  );
}

export default defineGame({
  slug: "times-table-meteors",
  title: "מטאורי לוח הכפל",
  howTo: "מטאורים עם מספרים נופלים על העיר. ירו רק במטאור שעליו התשובה לתרגיל הכפל, לפני שהוא נוחת. ירי במטאור אחר מוריד לב.",
  controls: "הקישו על המטאור. במקלדת: 1–4 לפי הסדר משמאל לימין.",
  levels: [
    { name: "קל", hint: "לוחות 2, 5 ו־10" },
    { name: "בינוני", hint: "לוחות 2 עד 6, מטאורים מהירים יותר" },
    { name: "מאתגר", hint: "כל לוח הכפל עד 10×10, מהר" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "תרגיל",
  theme: ["#261052", "#7c3aed"],
  Play,
});

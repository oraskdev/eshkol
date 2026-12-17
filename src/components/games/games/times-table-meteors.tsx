"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { tableQuestion, type Product } from "@/lib/games/numbers";
import "./games.css";

function Play({ api }: PlayProps) {
  const [q, setQ] = useState<Product>(() => tableQuestion(api.level, Math.random));
  const qRef = useRef(q);
  const qid = useRef(0);
  const [laser, setLaser] = useState<{ x: number; y: number; k: number } | null>(null);
  const speed = [6, 7, 8][api.level] + api.round * 0.35;

  // A wave of four meteors per question: the product and three near misses.
  const f = useFallers<{ n: number; q: number }>({
    running: !api.paused,
    spawnEvery: 0.45,
    max: 4,
    spawn: (list) => {
      const cur = qRef.current;
      const mine = list.filter((m) => !m.gone && m.data.q === qid.current);
      const values = [cur.answer, ...cur.decoys].filter((v) => !mine.some((m) => m.data.n === v));
      if (!values.length) return null;
      const slot = 4 - values.length;
      return { x: 14 + slot * 24 + (Math.random() - 0.5) * 8, y: -8 - Math.random() * 4, vx: 0, vy: speed, data: { n: values[Math.floor(Math.random() * values.length)], q: qid.current } };
    },
    onExit: (m) => {
      if (m.data.n === qRef.current.answer && m.data.q === qid.current) {
        api.miss("המטאור " + m.data.n + " נחת. " + qRef.current.a + " × " + qRef.current.b + " = " + qRef.current.answer);
        nextQuestion();
      }
    },
  });

  function nextQuestion() {
    const n = tableQuestion(api.level, Math.random);
    qRef.current = n;
    qid.current += 1;
    setQ(n);
    f.clear();
  }

  function shoot(id: number, n: number, x: number, y: number) {
    if (api.paused) return;
    setLaser({ x, y, k: id });
    if (n === qRef.current.answer) {
      f.pop(id);
      api.sfx("pop");
      api.hit(10, { x, y });
      window.setTimeout(() => { api.roundDone(); nextQuestion(); }, 200);
    } else {
      f.pop(id);
      api.miss(qRef.current.a + " × " + qRef.current.b + " אינו " + n);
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
  howTo: "מטאורים עם מספרים נופלים על העיר. ירו רק במטאור שעליו התשובה לתרגיל הכפל, לפני שהוא נוחת.",
  controls: "הקישו על המטאור. במקלדת: 1–4 לפי הסדר משמאל לימין.",
  levels: [
    { name: "קל", hint: "לוחות 2, 5 ו־10" },
    { name: "בינוני", hint: "לוחות 2 עד 6" },
    { name: "מאתגר", hint: "כל לוח הכפל עד 10×10" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "תרגיל",
  theme: ["#261052", "#7c3aed"],
  Play,
});

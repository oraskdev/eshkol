"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { balloonOrder } from "@/lib/games/numbers";
import "./games.css";

const COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

function Play({ api }: PlayProps) {
  const order = balloonOrder(api.level);
  const [popped, setPopped] = useState(0);
  const poppedRef = useRef(0);
  const speed = [7, 9, 11][api.level];
  const want = order[poppedRef.current];

  const f = useFallers<{ n: number; c: number }>({
    running: !api.paused,
    spawnEvery: api.level === 0 ? 0.9 : 0.75,
    max: api.level === 0 ? 5 : 7,
    spawn: (list) => {
      const live = list.filter((b) => !b.gone).map((b) => b.data.n);
      const remaining = order.slice(poppedRef.current);
      // The balloon that is needed next is always on its way up.
      const n = !live.includes(remaining[0]) ? remaining[0] : remaining[Math.floor(Math.random() * Math.min(remaining.length, 4))];
      if (n === undefined) return null;
      const x = 12 + Math.random() * 76;
      return { x, y: 104, vx: (Math.random() - 0.5) * 3, vy: -(speed + Math.random() * 3), data: { n, c: Math.floor(Math.random() * COLORS.length) } };
    },
  });

  function pop(id: number, n: number, x: number, y: number) {
    if (api.paused) return;
    if (n === order[poppedRef.current]) {
      f.pop(id);
      api.sfx("pop");
      poppedRef.current += 1;
      setPopped(poppedRef.current);
      api.hit(10, { x, y });
      if (poppedRef.current >= order.length) {
        poppedRef.current = 0;
        setPopped(0);
        f.clear();
        api.roundDone("ספרתם את כל הבלונים!");
      }
    } else {
      api.miss("עכשיו מחפשים את " + order[poppedRef.current]);
    }
  }
  useKeys((e) => {
    const k = e.key === "0" ? 10 : Number(e.key);
    if (!k) return;
    const b = f.current.current.find((x) => !x.gone && x.data.n === k && x.y < 100);
    if (b) { e.preventDefault(); pop(b.id, b.data.n, b.x, b.y); }
  }, !api.paused);

  return (
    <div className="bp">
      <p className="ag-prompt">
        {api.level === 2 ? "ספירה לאחור! " : ""}פוצצו את הבלון <b className="bp-want">{want}</b>
      </p>
      <ol className="bp-track" aria-label="התקדמות הספירה">
        {order.map((n, i) => <li key={n} className={i < popped ? "is-done" : i === popped ? "is-now" : ""}>{n}</li>)}
      </ol>
      <div className="ag-field bp-sky">
        {f.items.map((b) => (
          <button
            key={b.id}
            type="button"
            className={"ag-faller bp-balloon" + (b.gone ? " is-gone" : "")}
            style={{ left: b.x + "%", top: b.y + "%" }}
            onClick={() => pop(b.id, b.data.n, b.x, b.y)}
            aria-label={"בלון " + b.data.n}
            tabIndex={-1}
          >
            <svg viewBox="0 0 50 70" aria-hidden="true">
              <path d="M25 52c-12 0-21-11-21-24S13 4 25 4s21 11 21 24-9 24-21 24Z" fill={COLORS[b.data.c]} />
              <path d="M22 52h6l-3 5Z" fill={COLORS[b.data.c]} />
              <path d="M25 57c-3 5 3 8 0 13" stroke="#5b5275" fill="none" />
              <ellipse cx="17" cy="18" rx="4" ry="7" fill="#fff" opacity=".45" />
              <text x="25" y="35" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" stroke="#231942" strokeWidth=".8">{b.data.n}</text>
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "balloon-count-pop",
  title: "בלוני הספירה",
  howTo: "בלונים עם מספרים עפים למעלה. פוצצו אותם לפי סדר הספירה: קודם 1, אחר כך 2 וכך הלאה. בלון לא נכון מוריד לב.",
  controls: "הקישו על הבלון. במקלדת: הקלידו את המספר (0 הוא 10).",
  levels: [
    { name: "קל", hint: "סופרים מ־1 עד 5" },
    { name: "בינוני", hint: "סופרים מ־1 עד 10, בלונים מהירים" },
    { name: "מאתגר", hint: "ספירה לאחור מ־10 עד 1" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "ספירה",
  theme: ["#35b8ff", "#cfe9ff"],
  Play,
});

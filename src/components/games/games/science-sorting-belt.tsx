"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop, useSwipe } from "../engine/hooks";
import { beltItems, beltSeconds, sortRounds, sortSet } from "@/lib/games/science";
import "./games.css";

function Play({ api }: PlayProps) {
  const set = sortSet(api.level);
  const [items] = useState(() => beltItems(api.level, Math.random));
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const [fly, setFly] = useState<{ bin: 0 | 1; ok: boolean } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const item = items[Math.min(idx, items.length - 1)];

  // Every item is one round, sorted right or wrong; mistakes cost lives instead.
  function advance() {
    api.roundDone();
    busy.current = false;
    posRef.current = 0;
    setPos(0);
    setFly(null);
    setIdx((i) => i + 1);
  }

  // The item rides the belt from the top; reaching the end without a choice counts as a mistake.
  useLoop((dt) => {
    if (busy.current) return;
    posRef.current += (dt / beltSeconds(api.level, idx)) * 100;
    setPos(posRef.current);
    if (posRef.current >= 100) {
      busy.current = true;
      setFly({ bin: item[1], ok: false });
      api.miss(item[0] + " שייך ל" + set.bins[item[1]]);
      window.setTimeout(advance, 700);
    }
  }, !api.paused && idx < items.length);

  function sort(bin: 0 | 1) {
    if (api.paused || busy.current || idx >= items.length) return;
    busy.current = true;
    const ok = item[1] === bin;
    setFly({ bin, ok });
    if (ok) {
      api.hit(10 + Math.round((100 - posRef.current) / 10), { x: bin === 0 ? 78 : 22, y: 70 });
    } else api.miss(item[0] + " שייך ל" + set.bins[item[1]]);
    window.setTimeout(advance, api.reducedMotion ? 250 : 550);
  }
  // The first bin is on the right (where Hebrew reading starts), the second on the left.
  useKeys((e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); sort(0); }
    if (e.key === "ArrowLeft") { e.preventDefault(); sort(1); }
  }, !api.paused);
  useSwipe(field, (d) => { if (d === "right") sort(0); if (d === "left") sort(1); }, !api.paused);

  return (
    <div className="sb">
      <p className="ag-prompt">למיין: <b>{set.bins[0]}</b> או <b>{set.bins[1]}</b>?</p>
      <div ref={field} className="ag-field sb-belt">
        <div className="sb-rail" aria-hidden="true" />
        {idx < items.length && (
          <div
            key={idx}
            className={"sb-item" + (fly ? (fly.ok ? " is-ok" : " is-bad") + " to-" + fly.bin : "")}
            style={{ top: 6 + pos * 0.5 + "%" }}
            aria-live="polite"
          >
            {item[0]}
          </div>
        )}
        <p className="sb-fact">{set.fact}</p>
      </div>
      <div className="sb-bins" role="group" aria-label="סלים">
        {set.bins.map((b, i) => (
          <button key={b} type="button" className={"sb-bin sb-bin-" + i} onClick={() => sort(i as 0 | 1)} aria-label={"לסל " + b + (i === 0 ? " (חץ ימינה)" : " (חץ שמאלה)")}>
            <svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 6h48l-6 32H12Z" /></svg>
            <span>{b}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "science-sorting-belt",
  title: "פס המיון המדעי",
  howTo: "פריטים יורדים על פס נע. שלחו כל פריט לסל הנכון לפני שהוא מגיע לסוף הפס. הפס מאיץ עם הזמן.",
  controls: "הקישו על סל, החליקו ימינה או שמאלה, או השתמשו בחצים.",
  levels: [
    { name: "קל", hint: "חי או דומם" },
    { name: "בינוני", hint: "צמח או בעל חיים" },
    { name: "מאתגר", hint: "יונק או לא יונק" },
  ],
  lives: 3,
  rounds: () => sortRounds,
  roundLabel: "פריט",
  theme: ["#2fcf6f", "#35b8ff"],
  Play,
});

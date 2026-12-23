"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop, useSwipe } from "../engine/hooks";
import { afterSort, beltItems, beltSeconds, sortRounds, sortSet, sortWhy, type SortItem } from "@/lib/games/science";
import "./games.css";
import "./fix-science-sorting-belt.css";

/** Bins stand right to left (Hebrew reading order): where bin `i` of `n` is, in percent from the left. */
const binX = (i: number, n: number) => 100 - ((i + 0.5) / n) * 100;
const KEYS = ["ימינה", "למטה", "שמאלה"];

function Play({ api }: PlayProps) {
  const set = sortSet(api.level);
  const n = set.bins.length;
  const [queue, setQueue] = useState<SortItem[]>(() => beltItems(api.level, Math.random));
  const [turn, setTurn] = useState(0);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const [fly, setFly] = useState<{ bin: number; ok: boolean } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  // A timer of a game that has ended must never move the next game forward.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const item = queue[0];

  /** Ends the turn. Only a correctly sorted item is a finished round; a missed item returns to the belt later. */
  function settle(ok: boolean) {
    setFly({ bin: item[1], ok });
    timer.current = window.setTimeout(() => {
      if (ok) api.roundDone();
      busy.current = false;
      posRef.current = 0;
      setPos(0);
      setFly(null);
      setQueue((list) => afterSort(list, ok));
      setTurn((t) => t + 1);
    }, ok ? (api.reducedMotion ? 250 : 550) : 2300);
  }

  // The item rides the belt from the top; reaching the end without a choice counts as a mistake.
  useLoop((dt) => {
    if (busy.current) return;
    posRef.current += (dt / beltSeconds(api.level, api.round)) * 100;
    setPos(posRef.current);
    if (posRef.current >= 100) {
      busy.current = true;
      api.miss("הפס נגמר. " + sortWhy(set, item));
      settle(false);
    }
  }, !api.paused && !!item);

  function sort(bin: number) {
    if (api.paused || busy.current || !item || bin >= n) return;
    busy.current = true;
    const ok = item[1] === bin;
    if (ok) {
      api.hit(10 + Math.round((100 - posRef.current) / 10), { x: binX(bin, n), y: 72 });
      // A surprising item gets its reason even when it was sorted right.
      if (item[2] && api.level >= 2) api.announce(item[2]);
    } else api.miss(sortWhy(set, item));
    settle(ok);
  }
  // The first bin is on the right (where Hebrew reading starts), the last on the left.
  useKeys((e) => {
    const bin = e.key === "ArrowRight" || e.key === "1" ? 0 : e.key === "ArrowDown" || e.key === "2" ? 1 : e.key === "ArrowLeft" || e.key === "3" ? 2 : -1;
    if (bin >= 0) { e.preventDefault(); sort(bin); }
  }, !api.paused);
  useSwipe(field, (d) => { if (d === "right") sort(0); if (d === "down") sort(1); if (d === "left") sort(2); }, !api.paused);

  return (
    <div className="sb">
      <p className="ag-prompt">לאיזה סל? <b>{set.bins.join(" · ")}</b></p>
      <div ref={field} className="ag-field sb-belt">
        <div className="sb-rail" aria-hidden="true" />
        {item && (
          <div
            key={turn}
            className={"sb-item" + (fly ? (fly.ok ? " is-ok" : " is-bad") + " is-fly" : "")}
            style={fly ? { left: binX(fly.bin, n) + "%", top: "90%" } : { top: 6 + pos * 0.5 + "%" }}
            aria-live="polite"
          >
            {item[0]}
          </div>
        )}
        <p className="sb-fact">{set.fact}</p>
      </div>
      <div className="sb-bins" role="group" aria-label="סלים" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {set.bins.map((b, i) => (
          <button
            key={b}
            type="button"
            className={"sb-bin sb-bin-" + i + (fly?.bin === i ? (fly.ok ? " is-right" : " is-answer") : "")}
            onClick={() => sort(i)}
            aria-label={"לסל " + b + " (חץ " + KEYS[i] + ")"}
          >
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
  howTo: "פריטים יורדים על פס נע. שלחו כל פריט לסל הנכון מתוך שלושה, לפני שהוא מגיע לסוף הפס. פריט שמוין לא נכון חוזר לפס אחר כך. הפס מאיץ עם הזמן.",
  controls: "הקישו על סל, או החליקו ימינה, למטה או שמאלה. במקלדת: חצים ימינה, למטה ושמאלה, או 1, 2, 3.",
  levels: [
    { name: "קל", hint: "בעל חיים, צמח או דומם" },
    { name: "בינוני", hint: "יונק, עוף או דג" },
    { name: "מאתגר", hint: "מבלבלים: עטלף, פינגווין, לווייתן, כריש" },
  ],
  lives: 3,
  rounds: () => sortRounds,
  roundLabel: "פריט",
  theme: ["#2fcf6f", "#35b8ff"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { isPair, memoryDeck, memoryLayout, wordFor, type MemoryCard } from "@/lib/games/memory";
import { GardenPicture } from "./art";
import "./games.css";

function Play({ api }: PlayProps) {
  const [deck] = useState<MemoryCard[]>(() => memoryDeck(api.level, Math.random));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [peek, setPeek] = useState(true);
  const busy = useRef(false);
  const { cols } = memoryLayout(api.level);

  // A short look at every card before they flip face down.
  useEffect(() => {
    const t = window.setTimeout(() => setPeek(false), api.level === 0 ? 1600 : 1200);
    return () => window.clearTimeout(t);
  }, [api.level]);

  function flip(card: MemoryCard) {
    if (peek || busy.current || api.paused || found.has(card.pair) || open.includes(card.id)) return;
    api.sfx("flip");
    const next = [...open, card.id];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next.map((id) => deck.find((c) => c.id === id)!);
    busy.current = true;
    if (isPair(a, b)) {
      window.setTimeout(() => {
        setFound((f) => new Set(f).add(a.pair));
        setOpen([]);
        busy.current = false;
        api.hit(20, { x: 50, y: 50 });
        api.roundDone("מצאתם זוג: " + wordFor(a.pair));
      }, 350);
    } else {
      window.setTimeout(() => {
        api.miss();
        setOpen([]);
        busy.current = false;
      }, 900);
    }
  }

  const label = (c: MemoryCard) => (c.face === "word" ? "המילה " : "ציור ") + wordFor(c.pair);
  return (
    <div className="mem">
      <p className="ag-prompt">{api.level >= 2 ? "התאימו כל ציור למילה שלו" : "מצאו את כל הזוגות"}</p>
      <div className="mem-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {deck.map((c, i) => {
          const shown = peek || open.includes(c.id) || found.has(c.pair);
          return (
            <button
              key={c.id}
              type="button"
              className={"mem-card" + (shown ? " is-open" : "") + (found.has(c.pair) ? " is-found" : "")}
              onClick={() => flip(c)}
              aria-label={shown ? label(c) : "קלף סגור " + (i + 1)}
              aria-disabled={found.has(c.pair) || undefined}
            >
              <span className="mem-inner">
                <span className="mem-back" aria-hidden="true">
                  <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9" fill="#ffc531" /><circle cx="20" cy="20" r="4" fill="#ff8a3d" /></svg>
                </span>
                <span className="mem-face" aria-hidden="true">
                  {c.face === "word" ? <b>{wordFor(c.pair)}</b> : <GardenPicture name={c.pair} />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "garden-memory-pairs",
  title: "זוגות בגן",
  howTo: "הציצו בקלפים, הם יתהפכו. פתחו שניים בכל פעם ומצאו את כל הזוגות לפני שייגמר הזמן. ברמה המאתגרת מתאימים ציור למילה הכתובה.",
  controls: "הקישו על קלף או עברו בין הקלפים במקש Tab ולחצו Enter.",
  levels: [
    { name: "קל", hint: "3 זוגות, דקה שלמה" },
    { name: "בינוני", hint: "6 זוגות" },
    { name: "מאתגר", hint: "8 זוגות: ציור ומילה" },
  ],
  lives: 0,
  rounds: (l) => memoryLayout(l).pairs,
  seconds: (l) => [60, 90, 120][l],
  stars: ({ won, mistakes, rounds }) => (!won ? 0 : mistakes <= Math.ceil(rounds / 2) ? 3 : mistakes <= rounds ? 2 : 1),
  roundLabel: "זוג",
  theme: ["#2fcf6f", "#35b8ff"],
  Play,
});

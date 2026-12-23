"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { isPair, memoryDeck, memoryLayout, memoryStars, PEEK_NOTE, peekMs, peekNoteMs, wordFor, type MemoryCard } from "@/lib/games/memory";
import { GardenPicture } from "./art";
import "./games.css";
import "./fix-garden-memory-pairs.css";

function Play({ api }: PlayProps) {
  const [deck] = useState<MemoryCard[]>(() => memoryDeck(api.level, Math.random));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [peek, setPeek] = useState(true);
  // The level clock runs from the first moment; the child is told so while the cards are shown.
  const [note, setNote] = useState(true);
  const busy = useRef(false);
  const { cols } = memoryLayout(api.level);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  // A short look at every card before they flip face down.
  useEffect(() => {
    const t = window.setTimeout(() => setPeek(false), peekMs(api.level));
    const n = window.setTimeout(() => setNote(false), peekNoteMs(api.level));
    return () => { window.clearTimeout(t); window.clearTimeout(n); };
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
      later(() => {
        setFound((f) => new Set(f).add(a.pair));
        setOpen([]);
        busy.current = false;
        api.hit(20, { x: 50, y: 50 });
        // Matching a picture to its written word is said out loud; two equal pictures need no words.
        api.roundDone(api.level >= 2 ? "המילה " + wordFor(a.pair) + " מתאימה לציור." : undefined);
      }, 350);
    } else {
      // The two cards are named, then they stay open a moment longer so their places can be remembered.
      api.miss("לא זוג: " + wordFor(a.pair) + " ו" + wordFor(b.pair) + ". זכרו איפה הם!");
      later(() => {
        setOpen([]);
        busy.current = false;
      }, 1100);
    }
  }

  const label = (c: MemoryCard) => (c.face === "word" ? "המילה " : "ציור ") + wordFor(c.pair);
  return (
    <div className="mem">
      <p className={"ag-prompt" + (note ? " mem-note" : "")} aria-live="polite">{note ? PEEK_NOTE : api.level >= 2 ? "התאימו כל ציור למילה שלו" : "מצאו את כל הזוגות"}</p>
      <div className={"mem-grid mem-cols-" + cols} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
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
    { name: "קל", hint: "4 זוגות, דקה שלמה" },
    { name: "בינוני", hint: "6 זוגות" },
    { name: "מאתגר", hint: "8 זוגות: ציור ומילה" },
  ],
  lives: 0,
  rounds: (l) => memoryLayout(l).pairs,
  seconds: (l) => [60, 90, 120][l],
  stars: ({ won, mistakes, rounds }) => (won ? memoryStars(mistakes, rounds) : 0),
  roundLabel: "זוג",
  theme: ["#2fcf6f", "#35b8ff"],
  Play,
});

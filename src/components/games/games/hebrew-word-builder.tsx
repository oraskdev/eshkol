"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { nextLetterOk, wordRound, type WordRound } from "@/lib/games/hebrew";
import "./games.css";
import "./fix-hebrew-word-builder.css";

const SECONDS = [25, 25, 30];

function Play({ api }: PlayProps) {
  const used = useRef<string[]>([]);
  const [w, setW] = useState<WordRound>(() => { const r = wordRound(api.level, Math.random); used.current.push(r.word); return r; });
  const [placed, setPlaced] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const [reveal, setReveal] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const letters = [...w.word];
  const done = placed.length === letters.length || reveal;

  function next() {
    const r = wordRound(api.level, Math.random, used.current);
    used.current.push(r.word);
    setW(r);
    setPlaced([]);
    setReveal(false);
    setKey((k) => k + 1);
  }
  const left = useCountdown(SECONDS[api.level], !api.paused && !done, () => {
    // The word is shown in the boxes for a moment, so it does not just vanish.
    setReveal(true);
    api.miss("הזמן עבר. המילה הייתה " + w.word + ".");
    later(next, 3000);
  }, key);

  function tap(i: number) {
    if (api.paused || done || placed.includes(i)) return;
    if (nextLetterOk(w.word, placed.length, w.tiles[i])) {
      api.sfx("tap");
      const p = [...placed, i];
      setPlaced(p);
      if (p.length === letters.length) {
        api.hit(10 + letters.length * 2 + Math.round(left / 2), { x: 50, y: 40 });
        later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 1000);
      }
    } else {
      setShake(i);
      api.miss("האות " + w.tiles[i] + " לא מתאימה כאן. עכשיו צריך את האות " + letters[placed.length] + ".");
      later(() => setShake(null), 400);
    }
  }
  useKeys((e) => {
    const i = w.tiles.findIndex((t, j) => t === e.key && !placed.includes(j));
    if (i >= 0) { e.preventDefault(); tap(i); }
  }, !api.paused);

  return (
    <div className="wb">
      <p className="ag-prompt wb-clue">{w.clue}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / SECONDS[api.level]) * 100 + "%" }} /></div>
      <div role="img" className={"wb-slots" + (letters.length >= 6 ? " is-long" : "") + (reveal ? " is-shown" : done ? " is-done" : "")} style={{ "--n": letters.length } as React.CSSProperties} aria-label={"המילה עד עכשיו: " + (reveal ? w.word : placed.map((i) => w.tiles[i]).join(""))}>
        {letters.map((l, i) => (
          <span key={key + "-" + i} className={"wb-slot" + (i < placed.length || reveal ? " is-full" : "")}>
            {reveal ? l : i < placed.length ? w.tiles[placed[i]] : ""}
          </span>
        ))}
      </div>
      <div className="wb-tiles" role="group" aria-label="אותיות לבחירה">
        {w.tiles.map((t, i) => (
          <button
            key={key + "-" + i}
            type="button"
            className={"wb-tile" + (placed.includes(i) ? " is-used" : "") + (shake === i ? " is-wrong" : "")}
            style={{ animationDelay: i * 0.05 + "s" }}
            onClick={() => tap(i)}
            disabled={placed.includes(i)}
            aria-label={"האות " + t}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="wb-help">בוחרים אותיות לפי הסדר, מימין לשמאל</p>
    </div>
  );
}

export default defineGame({
  slug: "hebrew-word-builder",
  title: "בונים מילים",
  howTo: "קראו את הרמז ובנו את המילה: הקישו על האותיות לפי הסדר, מהאות הראשונה (מימין) ועד האחרונה.",
  controls: "הקישו על אות, או הקלידו אותה במקלדת עברית.",
  levels: [
    { name: "קל", hint: "מילים של 2–3 אותיות ורמז קצר" },
    { name: "בינוני", hint: "4 אותיות ושתי אותיות מיותרות" },
    { name: "מאתגר", hint: "מילים ארוכות ואותיות מיותרות" },
  ],
  lives: 3,
  rounds: () => 6,
  roundLabel: "מילה",
  theme: ["#7c3aed", "#ffc531"],
  Play,
});

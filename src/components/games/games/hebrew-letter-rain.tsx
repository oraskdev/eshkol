"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useFallers } from "../engine/fallers";
import { letterRound, rainLetter, type LetterRound } from "@/lib/games/hebrew";
import { FALL_START, freeLanes, laneSpeed, laneX } from "@/lib/games/places";
import "./games.css";
import "./fix-hebrew-letter-rain.css";

const PER_ROUND = 4;
/** Every third wanted drop that reaches the ground costs a heart. */
const SLIP_LIMIT = 3;

/** Where a drop is, as a percentage of the stage: the score popup opens there, never over the instruction card. */
function stagePoint(el: Element) {
  const box = el.closest(".arcade-stage")?.getBoundingClientRect(), r = el.getBoundingClientRect();
  const sky = el.parentElement?.getBoundingClientRect();
  if (!box || !sky || !box.width || !box.height) return undefined;
  return { x: ((r.left + r.width / 2 - box.left) / box.width) * 100, y: ((Math.max(r.top, sky.top + 34) - box.top) / box.height) * 100 };
}

function Play({ api }: PlayProps) {
  const used = useRef<string[]>([]);
  const [r, setR] = useState<LetterRound>(() => { const first = letterRound(api.level, Math.random); used.current.push(first.target); return first; });
  const rRef = useRef(r);
  rRef.current = r;
  const [caught, setCaught] = useState(0);
  const [slips, setSlips] = useState(0);
  const slipRef = useRef(0);
  const speed = [9, 10, 11][api.level] + api.round;

  const f = useFallers<{ l: string }>({
    running: !api.paused,
    spawnEvery: 0.85,
    max: 6,
    // Drops fall in four lanes, each at its own steady speed, so they never cover each other.
    spawn: (items) => {
      const free = freeLanes(items);
      if (!free.length) return null;
      const lane = free[Math.floor(Math.random() * free.length)];
      return { x: laneX(lane), y: FALL_START, vx: 0, vy: laneSpeed(lane, speed), data: { l: rainLetter(rRef.current, Math.random) } };
    },
    // A drop with the wanted letter that reaches the ground was missed.
    onExit: (d) => {
      const target = rRef.current.target;
      if (d.data.l !== target) return;
      const n = slipRef.current + 1;
      if (n >= SLIP_LIMIT) {
        slipRef.current = 0;
        setSlips(0);
        api.miss("נפלו " + SLIP_LIMIT + " טיפות עם האות " + target + ". תפסו אותה בזמן!");
      } else {
        slipRef.current = n;
        setSlips(n);
        api.sfx("bad");
        api.announce("האות " + target + " נפלה לרצפה. " + (SLIP_LIMIT - n === 1 ? "עוד טיפה אחת ויורד לב." : "תפסו אותה לפני שהיא נופלת."));
      }
    },
  });

  function tap(id: number, l: string, el: Element) {
    if (api.paused) return;
    f.pop(id);
    if (l === rRef.current.target) {
      api.sfx("pop");
      api.hit(10, stagePoint(el));
      const n = caught + 1;
      if (n >= PER_ROUND) {
        const next = letterRound(api.level, Math.random, used.current);
        used.current.push(next.target);
        rRef.current = next;
        setR(next);
        setCaught(0);
        f.clear();
        api.roundDone("אות חדשה: " + next.target + " (" + next.name + ")");
      } else setCaught(n);
    } else {
      api.miss("זו האות " + l + ". מחפשים את האות " + rRef.current.target + ".");
    }
  }

  return (
    <div className="lr">
      <div className="ag-prompt lr-card">
        <span>תפסו את האות <b className="lr-target">{r.target}</b></span>
        <small>{r.name} · {r.hint}</small>
        <span className="lr-marks">
          <span role="img" className="lr-dots" aria-label={"טיפות שנתפסו: " + caught + " מתוך " + PER_ROUND}>
            <small aria-hidden="true">נתפסו</small>
            {Array.from({ length: PER_ROUND }, (_, i) => <i key={i} className={i < caught ? "is-on" : ""} />)}
          </span>
          <span role="img" className="lr-dots lr-slips" aria-label={"טיפות שנפלו: " + slips + " מתוך " + SLIP_LIMIT}>
            <small aria-hidden="true">נפלו</small>
            {Array.from({ length: SLIP_LIMIT }, (_, i) => <i key={i} className={i < slips ? "is-on" : ""} />)}
          </span>
        </span>
      </div>
      <div className="ag-field lr-sky">
        {f.items.map((d) => (
          <button
            key={d.id}
            type="button"
            className={"ag-faller lr-drop" + (d.gone ? " is-gone" : "")}
            style={{ left: d.x + "%", top: d.y + "%" }}
            onClick={(e) => tap(d.id, d.data.l, e.currentTarget)}
            aria-label={"האות " + d.data.l}
          >
            <svg viewBox="0 0 60 72" aria-hidden="true"><path d="M30 2C22 18 6 32 6 46a24 24 0 0 0 48 0C54 32 38 18 30 2Z" fill="#35b8ff" stroke="#1d6fa5" strokeWidth="2" /></svg>
            <b>{d.data.l}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "hebrew-letter-rain",
  title: "גשם של אותיות",
  howTo: "טיפות עם אותיות יורדות מהענן. תפסו רק את האות שמבקשים, ואל תתנו לה ליפול לרצפה: כל שלוש טיפות שנופלות מורידות לב. אחרי ארבע טיפות נכונות מגיעה אות חדשה.",
  controls: "הקישו על הטיפה. עם מקלדת: Tab עובר בין הטיפות ו־Enter תופס.",
  levels: [
    { name: "קל", hint: "אותיות שונות זו מזו" },
    { name: "בינוני", hint: "אותיות דומות: ב/כ, ד/ר, ה/ח" },
    { name: "מאתגר", hint: "אותיות סופיות: ם, ן, ץ, ף, ך" },
  ],
  lives: 3,
  rounds: () => 5,
  roundLabel: "אות",
  theme: ["#35b8ff", "#7c3aed"],
  Play,
});

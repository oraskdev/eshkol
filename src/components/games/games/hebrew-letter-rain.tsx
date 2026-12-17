"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useFallers } from "../engine/fallers";
import { letterRound, rainLetter, type LetterRound } from "@/lib/games/hebrew";
import "./games.css";

const PER_ROUND = 4;

function Play({ api }: PlayProps) {
  const [r, setR] = useState<LetterRound>(() => letterRound(api.level, Math.random));
  const rRef = useRef(r);
  rRef.current = r;
  const [caught, setCaught] = useState(0);
  const speed = [9, 10, 11][api.level] + api.round;

  const f = useFallers<{ l: string }>({
    running: !api.paused,
    spawnEvery: 0.85,
    max: 6,
    spawn: () => ({ x: 10 + Math.random() * 80, y: -8, vx: 0, vy: speed + Math.random() * 3, data: { l: rainLetter(rRef.current, Math.random) } }),
  });

  function tap(id: number, l: string, x: number, y: number) {
    if (api.paused) return;
    f.pop(id);
    if (l === rRef.current.target) {
      api.sfx("pop");
      api.hit(10, { x, y });
      const n = caught + 1;
      if (n >= PER_ROUND) {
        const next = letterRound(api.level, Math.random, rRef.current.target);
        rRef.current = next;
        setR(next);
        setCaught(0);
        f.clear();
        api.roundDone("אות חדשה: " + next.name);
      } else setCaught(n);
    } else {
      api.miss("זו האות " + l + ". מחפשים את " + rRef.current.target);
    }
  }

  return (
    <div className="lr">
      <div className="ag-prompt lr-card">
        תפסו את האות <b className="lr-target">{r.target}</b>
        <small>{r.name} · {r.hint}</small>
        <span role="img" className="lr-dots" aria-label={caught + " מתוך " + PER_ROUND}>
          {Array.from({ length: PER_ROUND }, (_, i) => <i key={i} className={i < caught ? "is-on" : ""} />)}
        </span>
      </div>
      <div className="ag-field lr-sky">
        {f.items.map((d) => (
          <button
            key={d.id}
            type="button"
            className={"ag-faller lr-drop" + (d.gone ? " is-gone" : "")}
            style={{ left: d.x + "%", top: d.y + "%" }}
            onClick={() => tap(d.id, d.data.l, d.x, d.y)}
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
  howTo: "טיפות עם אותיות יורדות מהענן. תפסו רק את האות שמבקשים. אחרי ארבע טיפות נכונות מגיעה אות חדשה.",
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

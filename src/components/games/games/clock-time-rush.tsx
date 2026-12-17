"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { clockDigital, clockQuestion, clockWords, handAngles, sameTime, type ClockTime } from "@/lib/games/measures";
import "./new-games.css";

const SECONDS = [12, 11, 12];

export function ClockFace({ time, spin }: { time: ClockTime; spin: number }) {
  const a = handAngles(time);
  // `spin` adds whole turns so the hands always sweep forward to the new time.
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="ct-face">
      <circle cx="60" cy="60" r="56" fill="#fff" stroke="#7c3aed" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="60" y1={i % 5 ? 9 : 8} x2="60" y2={i % 5 ? 12 : 16} stroke="#231942" strokeWidth={i % 5 ? 1 : 2.5} transform={`rotate(${i * 6} 60 60)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, ang = (n * 30 * Math.PI) / 180;
        return <text key={n} x={60 + 37 * Math.sin(ang)} y={60 - 37 * Math.cos(ang) + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#231942">{n}</text>;
      })}
      <line className="ct-hand" x1="60" y1="60" x2="60" y2="32" stroke="#231942" strokeWidth="6" strokeLinecap="round" style={{ transform: `rotate(${a.hour + spin * 360}deg)` }} />
      <line className="ct-hand" x1="60" y1="60" x2="60" y2="16" stroke="#ff5fa2" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${a.minute + spin * 720}deg)` }} />
      <circle cx="60" cy="60" r="4.5" fill="#ffc531" stroke="#231942" strokeWidth="1.5" />
    </svg>
  );
}

const after = (h: number) => (h % 12) + 1;
/** What a sighted player sees: where each hand points. */
const handsText = (t: ClockTime) =>
  "שעון מחוגים. המחוג הארוך מצביע על " + (t.m === 0 ? 12 : t.m / 5) + ". המחוג הקצר " +
  (t.m === 0 ? "מצביע על " + t.h : t.m === 15 ? "קצת אחרי " + t.h : t.m === 30 ? "באמצע בין " + t.h + " ל־" + after(t.h) : "קרוב ל־" + after(t.h)) + ".";

function Play({ api }: PlayProps) {
  const [q, setQ] = useState(() => clockQuestion(api.level, Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const secs = SECONDS[api.level];

  function next() {
    setQ((p) => clockQuestion(api.level, Math.random, p.time));
    setPicked(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setPicked(-1);
    api.miss("הרכבת יצאה. השעה הייתה " + clockWords(q.time) + " (" + clockDigital(q.time) + ")");
    window.setTimeout(next, 1100);
  }, key);

  function choose(i: number) {
    if (api.paused || lock.current || i >= q.choices.length) return;
    setPicked(i);
    if (sameTime(q.choices[i], q.time)) {
      lock.current = true;
      api.sfx("good");
      api.hit(10 + Math.round(left), { x: 50, y: 40 });
      window.setTimeout(() => { api.roundDone("עליתם לרכבת של " + clockDigital(q.time)); next(); }, api.reducedMotion ? 350 : 900);
    } else {
      api.miss("זו לא השעה. המחוג הקצר מראה את השעות, והארוך את הדקות");
      window.setTimeout(() => setPicked((p) => (p === i ? null : p)), 700);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < q.choices.length) { e.preventDefault(); choose(i); }
  }, !api.paused);

  const gone = picked !== null && (picked === -1 || sameTime(q.choices[picked], q.time));
  return (
    <div className="ct">
      <p className="ag-prompt">באיזו שעה יוצאת הרכבת?</p>
      <div className="ct-station">
        <div className="ct-clock" role="img" aria-label={handsText(q.time)}>
          <ClockFace time={q.time} spin={key} />
        </div>
        <div className="ct-rail" aria-hidden="true">
          <svg key={key} className={"ct-train" + (gone ? " is-gone" : "")} viewBox="0 0 120 50" style={{ insetInlineEnd: (1 - left / secs) * 70 + "%" }}>
            <rect x="4" y="8" width="70" height="30" rx="8" fill="#ff5fa2" />
            <rect x="78" y="14" width="38" height="24" rx="6" fill="#7c3aed" />
            <rect x="12" y="14" width="14" height="10" rx="2" fill="#cfe9ff" /><rect x="32" y="14" width="14" height="10" rx="2" fill="#cfe9ff" /><rect x="52" y="14" width="14" height="10" rx="2" fill="#cfe9ff" />
            <circle cx="20" cy="42" r="6" fill="#231942" /><circle cx="58" cy="42" r="6" fill="#231942" /><circle cx="96" cy="42" r="6" fill="#231942" />
          </svg>
        </div>
      </div>
      <div className="ag-choices ct-tickets">
        {q.choices.map((c, i) => (
          <button
            key={key + "-" + i}
            type="button"
            className={"ag-choice ct-ticket" + (picked === i ? (sameTime(c, q.time) ? " is-right" : " is-wrong") : "") + (picked === -1 && sameTime(c, q.time) ? " is-right" : "")}
            onClick={() => choose(i)}
            aria-label={"כרטיס " + (i + 1) + ": " + clockWords(c) + ", " + clockDigital(c)}
          >
            <b dir="ltr">{clockDigital(c)}</b>
            <small>{clockWords(c)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "clock-time-rush",
  title: "רכבת השעות",
  howTo: "השעון בתחנה מראה מתי יוצאת הרכבת. קראו את השעון ובחרו את הכרטיס עם השעה הנכונה לפני שהרכבת נוסעת.",
  controls: "הקישו על כרטיס. במקלדת: מקשי המספרים 1–4.",
  levels: [
    { name: "קל", hint: "שעות עגולות" },
    { name: "בינוני", hint: "שעות עגולות וחצאי שעות" },
    { name: "מאתגר", hint: "גם רבע ורבע ל־" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "רכבת",
  theme: ["#7c3aed", "#ff5fa2"],
  Play,
});

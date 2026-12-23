"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { keyDir, useCountdown, useKeys } from "../engine/hooks";
import {
  barConfirm, clockChoices, clockDeck, clockDigital, clockHands, clockSeconds, clockStart, clockWords, confirmBarred, handAngles, sameTime, WRONG_HOLD_MS,
  type ClockTime, type ConfirmBar,
} from "@/lib/games/measures";
import "./new-games.css";
import "./fix-clock-time-rush.css";

/** `dial` is the clock of the "set the hands" rounds: the numbers are buttons around it, so it has no printed numbers or ticks. */
export function ClockFace({ time, spin, dial = false }: { time: ClockTime; spin: number; dial?: boolean }) {
  const a = handAngles(time);
  // `spin` adds whole turns so the hands always sweep forward to the new time.
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="ct-face">
      <circle cx="60" cy="60" r="56" fill="#fff" stroke="#7c3aed" strokeWidth="6" />
      {!dial && Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="60" y1={i % 5 ? 9 : 8} x2="60" y2={i % 5 ? 12 : 15} stroke="#231942" strokeWidth={i % 5 ? 1 : 2.5} transform={`rotate(${i * 6} 60 60)`} />
      ))}
      {!dial && Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, ang = (n * 30 * Math.PI) / 180;
        return <text key={n} x={60 + 37 * Math.sin(ang)} y={60 - 37 * Math.cos(ang) + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#231942">{n}</text>;
      })}
      <line className="ct-hand" x1="60" y1="60" x2="60" y2={dial ? 38 : 35} stroke="#231942" strokeWidth="6" strokeLinecap="round" style={{ transform: `rotate(${a.hour + spin * 360}deg)` }} />
      <line className="ct-hand" x1="60" y1="60" x2="60" y2={dial ? 26 : 19} stroke="#ff5fa2" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${a.minute + spin * 720}deg)` }} />
      <circle cx="60" cy="60" r="4.5" fill="#ffc531" stroke="#231942" strokeWidth="1.5" />
    </svg>
  );
}

type Hand = "h" | "m";
/** One clock of the run: tickets to choose from, or hands to set. */
type Round = { time: ClockTime; set: boolean; choices: ClockTime[] };

function Play({ api }: PlayProps) {
  // All the times of the level in a random order: no time comes twice until every one was asked.
  const deck = useRef<ClockTime[]>([]);
  const asked = useRef(0);
  function draw(): Round {
    if (!deck.current.length) deck.current = clockDeck(api.level, Math.random);
    const time = deck.current.pop()!;
    // Reading and setting take turns: first read a clock, then set one.
    const set = asked.current++ % 2 === 1;
    return { time, set, choices: set ? [] : clockChoices(api.level, Math.random, time) };
  }
  // Drawn once even when React renders the first frame twice in development.
  const first = useRef<Round | null>(null);
  if (!first.current) first.current = draw();
  const [q, setQ] = useState<Round>(first.current);
  const [hands, setHands] = useState<ClockTime>(() => (q.set ? clockStart(q.time, Math.random) : q.time));
  const [active, setActive] = useState<Hand>("h");
  const [picked, setPicked] = useState<number | null>(null);
  const [state, setState] = useState<"wait" | "ok" | "bad">("wait");
  const [slips, setSlips] = useState(0);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const secs = clockSeconds(api.level, q.set);
  const said = (t: ClockTime) => clockWords(t) + " (" + clockDigital(t) + ")";
  const answerKey = hands.h + ":" + hands.m;
  // A wrong answer cannot be confirmed again: the button sleeps for a second and until the answer is changed.
  const [bar, setBar] = useState<ConfirmBar | null>(null);
  const [, wake] = useState(0);
  const barred = confirmBarred(bar, answerKey, Date.now());
  const sleep = () => { setBar(barConfirm(answerKey, Date.now())); later(() => wake((n) => n + 1), WRONG_HOLD_MS + 30); };

  function next() {
    const n = draw();
    setQ(n);
    setHands(n.set ? clockStart(n.time, Math.random) : n.time);
    setActive("h");
    setPicked(null);
    setState("wait");
    setSlips(0);
    setBar(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setPicked(-1);
    setState("bad");
    if (q.set) setHands(q.time);
    const why = "הרכבת יצאה. " + (q.set ? "בשעה " + clockDigital(q.time) + " " + clockHands(q.time) : "השעה הייתה " + said(q.time));
    api.miss(why);
    // The next clock waits until the explanation has left the screen: it covers the question.
    later(next, toastMs(why) + 300);
  }, key);

  function choose(i: number) {
    if (api.paused || lock.current || q.set || i >= q.choices.length) return;
    lock.current = true;
    setPicked(i);
    if (sameTime(q.choices[i], q.time)) {
      setState("ok");
      api.hit(10 + Math.round(left), { x: 50, y: 46 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 350 : 900);
    } else {
      // The right ticket lights up and the next clock comes: a second guess is never rewarded.
      setState("bad");
      const why = "זה לא " + clockDigital(q.choices[i]) + ". " + clockHands(q.time) + ": השעה " + clockWords(q.time);
      api.miss(why);
      later(next, toastMs(why) + 300);
    }
  }
  function point(n: number) {
    if (api.paused || lock.current || !q.set) return;
    api.sfx("tap");
    if (active === "h") {
      setHands((t) => ({ ...t, h: n }));
      // The first tap places the short hand; the long hand is next.
      if (!slips) setActive("m");
    } else setHands((t) => ({ ...t, m: (n % 12) * 5 }));
  }
  function confirm() {
    if (api.paused || lock.current || !q.set || confirmBarred(bar, answerKey, Date.now())) return;
    if (sameTime(hands, q.time)) {
      lock.current = true;
      setState("ok");
      api.hit(slips ? 5 : 10 + Math.round(left / 2), { x: 50, y: 46 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 350 : 900);
    } else {
      setSlips((s) => s + 1);
      sleep();
      setActive(hands.h !== q.time.h ? "h" : "m");
      api.miss("כיוונתם " + clockDigital(hands) + ". בשעה " + clockDigital(q.time) + " " + clockHands(q.time));
    }
  }
  useKeys((e) => {
    if (!q.set) {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < q.choices.length) { e.preventDefault(); choose(i); }
      return;
    }
    const d = keyDir(e);
    if (d === "left" || d === "right") { e.preventDefault(); setActive((a) => (a === "h" ? "m" : "h")); }
    if ((d === "up" || d === "down") && !lock.current) {
      e.preventDefault();
      const by = d === "up" ? 1 : -1;
      setHands((t) => (active === "h" ? { ...t, h: ((t.h - 1 + by + 12) % 12) + 1 } : { ...t, m: (t.m + by * 5 + 60) % 60 }));
    }
    if (e.key === "Enter") {
      if ((e.target as HTMLElement | null)?.closest?.("button")) return;
      e.preventDefault();
      confirm();
    }
  }, !api.paused);

  const gone = state !== "wait";
  const shown = q.set ? hands : q.time;
  return (
    <div className={"ct" + (q.set ? " is-set" : "")}>
      <p className="ag-prompt ct-ask">
        {q.set ? <>כוונו את השעון: הרכבת יוצאת ב־<b dir="ltr">{clockDigital(q.time)}</b> <span className="ct-words">({clockWords(q.time)})</span></> : "באיזו שעה יוצאת הרכבת?"}
      </p>
      <div className="ct-rail" aria-hidden="true">
        <svg key={key} className={"ct-train" + (gone ? " is-gone" : "")} viewBox="0 0 120 50" style={{ insetInlineEnd: (1 - left / secs) * 70 + "%" }}>
          <rect x="4" y="8" width="70" height="30" rx="8" fill="#ff5fa2" />
          <rect x="78" y="14" width="38" height="24" rx="6" fill="#7c3aed" />
          <rect x="12" y="14" width="14" height="10" rx="2" fill="#cfe9ff" /><rect x="32" y="14" width="14" height="10" rx="2" fill="#cfe9ff" /><rect x="52" y="14" width="14" height="10" rx="2" fill="#cfe9ff" />
          <circle cx="20" cy="42" r="6" fill="#231942" /><circle cx="58" cy="42" r="6" fill="#231942" /><circle cx="96" cy="42" r="6" fill="#231942" />
        </svg>
      </div>
      <div className="ct-station">
        <div className={"ct-clock is-" + state} role={q.set ? "group" : "img"} aria-label={q.set ? "שעון מחוגים לכיוון. עכשיו " + clockHands(shown) : "שעון מחוגים. " + clockHands(q.time)}>
          <ClockFace time={shown} spin={key} dial={q.set} />
          {q.set && Array.from({ length: 12 }, (_, i) => {
            const n = i + 1, ang = (n * 30 * Math.PI) / 180;
            const on = active === "h" ? hands.h === n : (hands.m / 5 || 12) === n;
            return (
              <button
                key={n}
                type="button"
                className={"ct-num" + (on ? " is-on is-" + active : "")}
                style={{ left: 50 + 38.5 * Math.sin(ang) + "%", top: 50 - 38.5 * Math.cos(ang) + "%" }}
                onClick={() => point(n)}
                aria-label={(active === "h" ? "המחוג הקצר על " : "המחוג הארוך על ") + n}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>
      {q.set ? (
        <div className="ct-set">
          <div className="ct-hands" role="group" aria-label="איזה מחוג מזיזים">
            <button type="button" className={"ct-pick is-h" + (active === "h" ? " is-on" : "")} aria-pressed={active === "h"} onClick={() => setActive("h")}>
              <i aria-hidden="true" />מחוג קצר<small>שעות</small>
            </button>
            <button type="button" className={"ct-pick is-m" + (active === "m" ? " is-on" : "")} aria-pressed={active === "m"} onClick={() => setActive("m")}>
              <i aria-hidden="true" />מחוג ארוך<small>דקות</small>
            </button>
          </div>
          <button type="button" className="arcade-start ct-go" onClick={confirm} disabled={barred} data-testid="ct-go">צאו לדרך!</button>
        </div>
      ) : (
        <div className={"ag-choices ct-tickets" + (q.choices.length > 3 ? " is-four" : "")}>
          {q.choices.map((c, i) => (
            <button
              key={key + "-" + i}
              type="button"
              className={"ag-choice ct-ticket" + (picked === i ? (sameTime(c, q.time) ? " is-right" : " is-wrong") : "") + (state === "bad" && sameTime(c, q.time) ? " is-right" : "")}
              onClick={() => choose(i)}
              aria-label={"כרטיס " + (i + 1) + ": " + clockWords(c) + ", " + clockDigital(c)}
            >
              <b dir="ltr">{clockDigital(c)}</b>
              <small>{clockWords(c)}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default defineGame({
  slug: "clock-time-rush",
  title: "רכבת השעות",
  howTo: "השעון בתחנה מראה מתי יוצאת הרכבת. פעם קוראים את השעון ובוחרים את הכרטיס הנכון, ופעם מכוונים את המחוגים בעצמכם לשעה שכתובה, לפני שהרכבת נוסעת.",
  controls: "הקישו על כרטיס. בכיוון השעון: בחרו מחוג, הקישו על מספר בשעון ולחצו צאו לדרך. במקלדת: מקשי המספרים 1–4 לכרטיסים; חצים ימינה ושמאלה מחליפים מחוג, למעלה ולמטה מזיזים אותו, ו־Enter מאשר.",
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

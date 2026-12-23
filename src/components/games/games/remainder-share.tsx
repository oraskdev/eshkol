"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { useCountdown, useKeys } from "../engine/hooks";
import { sameShare, shareFact, shareKey, shareQuestion, shareSeconds, shareWhy, type Share, type ShareQuestion } from "@/lib/games/measures";
import "./new-games.css";
import "./fix-remainder-share.css";

const HATS = ["#e53935", "#2e86de", "#2fbf5f", "#7c3aed", "#ff8a3d", "#ff5fa2", "#231942", "#d99a00", "#00a3a3"];
const shareText = (s: Share) => s.q + " לכל אחד, נשארו " + s.r;

function Pirate({ hat, coins, show }: { hat: string; coins: number; show: boolean }) {
  return (
    <span className="rs-pirate">
      <svg viewBox="0 0 40 52" aria-hidden="true">
        <circle cx="20" cy="22" r="11" fill="#ffd9b8" stroke="#8b5a2b" strokeWidth="1.5" />
        <path d="M6 16q14-14 28 0Z" fill={hat} /><circle cx="20" cy="11" r="2" fill="#fff" />
        <path d="M13 20h6" stroke="#231942" strokeWidth="3" /><circle cx="25" cy="21" r="1.8" fill="#231942" />
        <path d="M15 28q5 3 10 0" stroke="#231942" strokeWidth="1.5" fill="none" />
        <path d="M6 52q0-16 14-16t14 16Z" fill={hat} opacity=".85" />
      </svg>
      <span className="rs-coins" aria-hidden="true">
        {show && Array.from({ length: coins }, (_, i) => <i key={i} style={{ animationDelay: i * 0.06 + "s" }} />)}
      </span>
      {show && <b className="rs-count">{coins}</b>}
    </span>
  );
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [q, setQ] = useState<ShareQuestion>(() => shareQuestion(api.level, Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const [dealt, setDealt] = useState(false);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const secs = shareSeconds(api.level);

  function next() {
    used.current.add(shareKey(q));
    setQ(shareQuestion(api.level, Math.random, q.total, used.current));
    setPicked(null);
    setDealt(false);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const fact = () => shareFact(q);
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setDealt(true);
    api.miss("הזמן עבר. " + fact());
    // The next treasure waits until the explanation has left the screen: it covers the question.
    later(next, toastMs("הזמן עבר. " + fact()) + 300);
  }, key);

  function choose(i: number) {
    if (api.paused || lock.current || i >= q.choices.length) return;
    lock.current = true;
    setPicked(i);
    setDealt(true);
    const c = q.choices[i];
    if (sameShare(c, q.answer)) {
      api.hit(10 + Math.round(left), { x: 50, y: 24 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 500 : 1500);
    } else {
      // The coins are dealt out so the right answer can be seen, and a new treasure comes: a second guess is never rewarded.
      api.miss(shareWhy(q, c));
      later(next, toastMs(shareWhy(q, c)) + 300);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < 3) { e.preventDefault(); choose(i); }
  }, !api.paused);

  return (
    <div className="rs">
      <p className="ag-prompt rs-ask">מחלקים <b>{q.total}</b> מטבעות זהב שווה בשווה בין <b>{q.groups}</b> פיראטים</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="rs-ship" key={key}>
        <div className="rs-chest" aria-hidden="true">
          <svg viewBox="0 0 70 50">
            <rect x="5" y="18" width="60" height="30" rx="4" fill="#8b5a2b" stroke="#4a2f14" strokeWidth="2" />
            <path d={dealt ? "M5 18 12 2h46l7 16" : "M5 18q30-18 60 0Z"} fill="#a86b32" stroke="#4a2f14" strokeWidth="2" />
            <rect x="30" y="22" width="10" height="10" fill="#ffc531" />
            {!dealt && <g fill="#ffc531" stroke="#d99a00">{[14, 24, 34, 44, 54].map((x) => <circle key={x} cx={x} cy="16" r="4" />)}</g>}
          </svg>
          <b>{dealt ? 0 : q.total}</b>
        </div>
        <div className={"rs-crew" + (q.groups > 5 ? " is-many" : "")}>
          {Array.from({ length: q.groups }, (_, i) => <Pirate key={i} hat={HATS[i % HATS.length]} coins={q.answer.q} show={dealt} />)}
        </div>
        <div className="rs-parrot" aria-hidden="true">
          <svg viewBox="0 0 40 50">
            <ellipse cx="20" cy="28" rx="11" ry="15" fill="#2fbf5f" /><circle cx="20" cy="12" r="8" fill="#2fbf5f" />
            <path d="M26 12q8 2 4 8l-4-3Z" fill="#ffc531" /><circle cx="22" cy="10" r="2" fill="#231942" />
            <path d="M14 40l-4 10M20 42v8" stroke="#e53935" strokeWidth="3" />
          </svg>
          <span className="rs-coins">{dealt && Array.from({ length: q.answer.r }, (_, i) => <i key={i} />)}</span>
          <small>{dealt ? "שארית " + q.answer.r : "התוכי מקבל את השארית"}</small>
        </div>
      </div>
      <div className="ag-choices rs-choices">
        {q.choices.map((c, i) => (
          <button key={key + "-" + i} type="button" className={"ag-choice" + (picked !== null && sameShare(c, q.answer) ? " is-right" : picked === i ? " is-wrong" : "")} onClick={() => choose(i)} aria-label={"תשובה " + (i + 1) + ": " + shareText(c)}>
            <span><b>{c.q}</b> לכל אחד</span>
            <small>שארית <b>{c.r}</b></small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "remainder-share",
  title: "אוצר הפיראטים",
  howTo: "הפיראטים מחלקים אוצר שווה בשווה. כמה מטבעות מקבל כל פיראט, וכמה נשארים לתוכי? השארית תמיד קטנה ממספר הפיראטים.",
  controls: "הקישו על תשובה. במקלדת: 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "עד 30 מטבעות ו־5 פיראטים" },
    { name: "בינוני", hint: "עד 9 פיראטים" },
    { name: "מאתגר", hint: "מספרים גדולים, תמיד יש שארית" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "אוצר",
  theme: ["#00a3a3", "#35b8ff"],
  Play,
});

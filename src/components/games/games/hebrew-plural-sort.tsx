"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop, useSwipe } from "../engine/hooks";
import { grammarRounds, grammarSet, grammarWhy, grammarWords, slideSeconds } from "@/lib/games/language";
import { afterSort } from "@/lib/games/science";
import "./new-games.css";
import "./fix-hebrew-plural-sort.css";

function Play({ api }: PlayProps) {
  const set = grammarSet(api.level);
  const [queue, setQueue] = useState(() => grammarWords(api.level, Math.random));
  const [turn, setTurn] = useState(0);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const busy = useRef(false);
  const [route, setRoute] = useState<{ gate: 0 | 1; ok: boolean } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // A timer of a game that has ended must never move the next game forward.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const w = queue[0];

  /** Ends the turn: the cart always rolls into the tunnel it belongs to. Only a right choice is a finished round; a missed word comes back later. */
  function settle(ok: boolean) {
    setRoute({ gate: w.gate, ok });
    timer.current = window.setTimeout(() => {
      if (ok) api.roundDone();
      busy.current = false;
      posRef.current = 0;
      setPos(0);
      setRoute(null);
      setQueue((list) => afterSort(list, ok));
      setTurn((t) => t + 1);
    }, ok ? (api.reducedMotion ? 250 : 600) : 2400);
  }
  useLoop((dt) => {
    if (busy.current) return;
    posRef.current += (dt / slideSeconds(api.level, api.round)) * 100;
    setPos(posRef.current);
    if (posRef.current >= 100) {
      busy.current = true;
      api.miss("העגלה לא פנתה. " + grammarWhy(set, w));
      settle(false);
    }
  }, !api.paused && !!w);

  function send(gate: 0 | 1) {
    if (api.paused || busy.current || !w) return;
    busy.current = true;
    const ok = gate === w.gate;
    if (ok) {
      api.hit(10 + Math.round((100 - posRef.current) / 10), { x: gate === 0 ? 75 : 25, y: 72 });
      if (w.tip && api.level === 2) api.announce(grammarWhy(set, w));
    } else api.miss(grammarWhy(set, w));
    settle(ok);
  }
  // The first gate is on the right, where Hebrew reading starts.
  useKeys((e) => {
    if (e.key === "ArrowRight" || e.key === "1") { e.preventDefault(); send(0); }
    if (e.key === "ArrowLeft" || e.key === "2") { e.preventDefault(); send(1); }
  }, !api.paused);
  useSwipe(field, (d) => { if (d === "right") send(0); if (d === "left") send(1); }, !api.paused);

  return (
    <div className="hp">
      <p className="ag-prompt">{set.title}</p>
      <div ref={field} className="ag-field hp-hill">
        <svg className="hp-rails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0V62M50 62 82 100M50 62 18 100" stroke="#8b5a2b" strokeWidth="3" fill="none" strokeDasharray="1 2" />
          {/* The lit rail appears only after a choice, towards the tunnel the word belongs to. */}
          {route && <path d={route.gate === 1 ? "M50 62 18 100" : "M50 62 82 100"} stroke={route.ok ? "#2fcf6f" : "#ffc531"} strokeWidth="2" fill="none" />}
        </svg>
        {w && (
          <div
            key={turn}
            className={"hp-cart" + (route ? (route.ok ? " is-ok" : " is-bad") : "")}
            style={route ? { left: route.gate === 0 ? "80%" : "20%", top: "86%" } : { left: "50%", top: "max(2.8rem, " + (6 + pos * 0.54) + "%)" }}
            aria-live="polite"
          >
            <span className="hp-word">{w.word}</span>
            <svg viewBox="0 0 60 16" aria-hidden="true"><rect x="2" y="0" width="56" height="9" rx="2" fill="#7c3aed" /><circle cx="14" cy="12" r="4" fill="#231942" /><circle cx="46" cy="12" r="4" fill="#231942" /></svg>
          </div>
        )}
      </div>
      <div className="hp-gates" role="group" aria-label="מנהרות">
        {set.gates.map((g, i) => (
          <button key={g} type="button" className={"hp-gate hp-gate-" + i + (route?.gate === i ? (route.ok ? " is-right" : " is-answer") : "")} onClick={() => send(i as 0 | 1)} aria-label={"למנהרה " + g + (i === 0 ? " (חץ ימינה)" : " (חץ שמאלה)")}>
            <svg viewBox="0 0 60 34" aria-hidden="true"><path d="M4 34V18a26 18 0 0 1 52 0v16Z" /><path d="M14 34V22a16 12 0 0 1 32 0v12Z" fill="#231942" /></svg>
            <span>{g}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "hebrew-plural-sort",
  title: "מסילת הדקדוק",
  howTo: "עגלה עם מילה מחליקה במורד המסילה. כוונו אותה למנהרה הנכונה לפני הפיצול: יחיד או רבים, זכר או נקבה. מילה שנשלחה למנהרה הלא נכונה חוזרת אחר כך. ברמה המאתגרת מחכות מילים מבלבלות כמו לילה ועיר.",
  controls: "הקישו על מנהרה. במקלדת: חץ ימינה למנהרה הימנית וחץ שמאלה לשמאלית. אפשר גם להחליק באצבע.",
  levels: [
    { name: "קל", hint: "יחיד או רבים" },
    { name: "בינוני", hint: "זכר או נקבה" },
    { name: "מאתגר", hint: "מילים מבלבלות: לילה, שדה, עיר, אבן" },
  ],
  lives: 3,
  rounds: () => grammarRounds,
  roundLabel: "מילה",
  theme: ["#7c3aed", "#ff8a3d"],
  Play,
});

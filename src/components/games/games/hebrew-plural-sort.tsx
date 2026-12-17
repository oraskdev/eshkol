"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop, useSwipe } from "../engine/hooks";
import { grammarSet, grammarWords, slideSeconds } from "@/lib/games/language";
import "./new-games.css";

function Play({ api }: PlayProps) {
  const set = grammarSet(api.level);
  const [words] = useState(() => grammarWords(api.level, Math.random));
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const busy = useRef(false);
  const [route, setRoute] = useState<{ gate: 0 | 1; ok: boolean } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const w = words[Math.min(idx, words.length - 1)];
  const explain = () => w.word + " – " + set.gates[w.gate] + (w.tip ? ". " + w.tip : "");

  function advance() {
    busy.current = false;
    posRef.current = 0;
    setPos(0);
    setRoute(null);
    setIdx((i) => i + 1);
  }
  useLoop((dt) => {
    if (busy.current) return;
    posRef.current += (dt / slideSeconds(api.level, idx)) * 100;
    setPos(posRef.current);
    if (posRef.current >= 100) {
      busy.current = true;
      setRoute({ gate: w.gate, ok: false });
      api.miss("העגלה לא פנתה. " + explain());
      window.setTimeout(() => { api.roundDone(); advance(); }, 1000);
    }
  }, !api.paused && idx < words.length);

  function send(gate: 0 | 1) {
    if (api.paused || busy.current || idx >= words.length) return;
    busy.current = true;
    const ok = gate === w.gate;
    setRoute({ gate, ok });
    if (ok) {
      api.hit(10 + Math.round((100 - posRef.current) / 10), { x: gate === 0 ? 75 : 25, y: 75 });
      if (w.tip && api.level === 2) api.announce(w.tip);
    } else api.miss(explain());
    window.setTimeout(() => { api.roundDone(); advance(); }, ok ? (api.reducedMotion ? 250 : 600) : 1100);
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
          <path d={route?.gate === 1 ? "M50 62 18 100" : "M50 62 82 100"} stroke="#ffc531" strokeWidth="1.6" fill="none" opacity={route ? 1 : 0.4} />
        </svg>
        {idx < words.length && (
          <div
            key={idx}
            className={"hp-cart" + (route ? (route.ok ? " is-ok" : " is-bad") : "")}
            style={route ? { left: route.gate === 0 ? "80%" : "20%", top: "88%" } : { left: "50%", top: 4 + pos * 0.56 + "%" }}
            aria-live="polite"
          >
            <span className="hp-word">{w.word}</span>
            <svg viewBox="0 0 60 16" aria-hidden="true"><rect x="2" y="0" width="56" height="9" rx="2" fill="#7c3aed" /><circle cx="14" cy="12" r="4" fill="#231942" /><circle cx="46" cy="12" r="4" fill="#231942" /></svg>
          </div>
        )}
      </div>
      <div className="hp-gates" role="group" aria-label="מנהרות">
        {set.gates.map((g, i) => (
          <button key={g} type="button" className={"hp-gate hp-gate-" + i + (route?.gate === i ? (route.ok ? " is-right" : " is-wrong") : "")} onClick={() => send(i as 0 | 1)} aria-label={"למנהרה " + g + (i === 0 ? " (חץ ימינה)" : " (חץ שמאלה)")}>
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
  howTo: "עגלה עם מילה מחליקה במורד המסילה. כוונו אותה למנהרה הנכונה לפני הפיצול: יחיד או רבים, זכר או נקבה. ברמה המאתגרת מחכות מילים מבלבלות כמו לילה ועיר.",
  controls: "הקישו על מנהרה. במקלדת: חץ ימינה למנהרה הימנית וחץ שמאלה לשמאלית. אפשר גם להחליק באצבע.",
  levels: [
    { name: "קל", hint: "יחיד או רבים" },
    { name: "בינוני", hint: "זכר או נקבה" },
    { name: "מאתגר", hint: "מילים מבלבלות: לילה, שדה, עיר, אבן" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "מילה",
  theme: ["#7c3aed", "#ff8a3d"],
  Play,
});

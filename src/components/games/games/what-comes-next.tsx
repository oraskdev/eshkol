"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { RULE_HINTS, sameCard, SEQ_CHOICES, sequenceRun, sequenceSeconds, type SeqCard, type SeqIcon, type Sequence } from "@/lib/games/early";
import "./new-games.css";
import "./fix-what-comes-next.css";

const ROUNDS = 10;

const COLORS = ["#ff5fa2", "#35b8ff", "#2fbf5f", "#ff8a3d", "#7c3aed"];
const SCALE = [0.55, 0.75, 0.95, 1.18];

function Item({ icon, color, size, turn }: { icon: SeqIcon; color: string; size: number; turn: number }) {
  const s = SCALE[size];
  return (
    <g transform={`scale(${s}) rotate(${turn})`}>
      {icon === "dot" && <circle r="9" fill={color} stroke="#231942" strokeWidth="1.5" />}
      {icon === "arrow" && <path d="M0 -12 10 -1H4v12h-8V-1h-6Z" fill={color} stroke="#231942" strokeWidth="1.5" strokeLinejoin="round" />}
      {icon === "star" && <path d="m0-13 3.8 8 8.7 1-6.4 6 1.7 8.7L0 6.4l-7.8 4.3 1.7-8.7-6.4-6 8.7-1Z" fill={color} stroke="#231942" strokeWidth="1.4" strokeLinejoin="round" />}
      {icon === "heart" && <path d="M0 11-10 0a6 6 0 0 1 10-6.5A6 6 0 0 1 10 0Z" fill={color} stroke="#231942" strokeWidth="1.4" strokeLinejoin="round" />}
      {icon === "flower" && (
        <g>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-8" rx="5" ry="8" fill={color} transform={`rotate(${a})`} />)}
          <circle r="5" fill="#ffc531" stroke="#231942" strokeWidth="1" />
        </g>
      )}
    </g>
  );
}

const RADIUS: Record<SeqIcon, number> = { dot: 9, arrow: 12, flower: 16, star: 13.5, heart: 12 };
const layout = (n: number) => {
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  return { cols, rows, cell: 64 / Math.max(cols, rows) };
};
/** One zoom for the whole sequence, so a bigger size always looks bigger and nothing overflows its card. */
export const sequenceFit = (cards: SeqCard[], icon: SeqIcon) =>
  Math.min(2.4, ...cards.map((c) => (layout(c.count).cell / 2 - 1.5) / (RADIUS[icon] * SCALE[c.size])));

/** Up to eight icons laid out in a small grid inside a card. */
export function SeqPicture({ card, icon, color, fit }: { card: SeqCard; icon: SeqIcon; color: string; fit: number }) {
  const n = card.count;
  const { cols, rows, cell } = layout(n);
  const big = fit;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const inRow = Math.min(cols, n - r * cols);
        const x = 32 + (c - (inRow - 1) / 2) * cell;
        const y = 32 + (r - (rows - 1) / 2) * cell;
        return <g key={i} transform={`translate(${x} ${y}) scale(${big})`}><Item icon={icon} color={color} size={card.size} turn={card.turn} /></g>;
      })}
    </svg>
  );
}

const ICON_NAMES: Record<SeqIcon, string> = { dot: "עיגולים", arrow: "חצים", flower: "פרחים", star: "כוכבים", heart: "לבבות" };
const describe = (c: SeqCard, icon: SeqIcon) =>
  c.count + " " + ICON_NAMES[icon] + ", גודל " + (c.size + 1) + (icon === "arrow" ? ", מסובב " + c.turn + " מעלות" : "");

function Play({ api }: PlayProps) {
  // Every puzzle of a run is different. Mistakes can add a few puzzles, so the run is a little longer than the level.
  const [run] = useState<Sequence[]>(() => sequenceRun(api.level, Math.random, ROUNDS + 4));
  const [step, setStep] = useState(0);
  const q = run[step % run.length];
  const [picked, setPicked] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const told = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const color = COLORS[q.color];
  const fit = useMemo(() => sequenceFit([...q.cards, ...q.choices], q.icon), [q]);

  function next() {
    setStep((n) => n + 1);
    setPicked(null);
    setReveal(false);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(sequenceSeconds(api.level), !api.paused && !lock.current, () => {
    lock.current = true;
    // The missing card is shown, so the rule can be seen before the next puzzle.
    setReveal(true);
    api.miss("הזמן עבר. " + RULE_HINTS[q.rule] + ".");
    later(next, 2400);
  }, key);

  function choose(i: number) {
    if (api.paused || lock.current || i >= q.choices.length) return;
    setPicked(i);
    if (sameCard(q.choices[i], q.answer)) {
      lock.current = true;
      api.sfx("pop");
      api.hit(10 + Math.round(left), { x: 50, y: 52 });
      // The rule is put into words the first time it is solved.
      if (!told.current.has(q.rule)) { told.current.add(q.rule); api.announce("נכון! " + RULE_HINTS[q.rule] + "."); }
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 350 : 900);
    } else {
      api.miss("לא זה. רמז: " + RULE_HINTS[q.rule] + ".");
      later(() => setPicked(null), 700);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < SEQ_CHOICES) { e.preventDefault(); choose(i); }
  }, !api.paused);

  const solved = reveal || (lock.current && picked !== null && sameCard(q.choices[picked], q.answer));
  return (
    <div className="wn">
      <p className="ag-prompt">מה בא אחר כך?</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / sequenceSeconds(api.level)) * 100 + "%" }} /></div>
      <div className="wn-track" key={key} dir="ltr" role="group" aria-label="הסדרה, משמאל לימין">
        <svg className="wn-head" viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="32" r="24" fill="#2fbf5f" stroke="#1a7a3a" strokeWidth="3" />
          <circle cx="22" cy="26" r="6" fill="#fff" /><circle cx="38" cy="26" r="6" fill="#fff" />
          <circle cx="23" cy="27" r="3" fill="#231942" /><circle cx="39" cy="27" r="3" fill="#231942" />
          <path d="M20 40q10 8 20 0" stroke="#231942" strokeWidth="3" fill="none" />
          <path d="M20 10 16 2M40 10l4-8" stroke="#1a7a3a" strokeWidth="3" />
        </svg>
        {q.cards.map((c, i) => (
          <span key={i} className="wn-card" style={{ animationDelay: i * 0.12 + "s" }} role="img" aria-label={describe(c, q.icon)}>
            <SeqPicture card={c} icon={q.icon} color={color} fit={fit} />
          </span>
        ))}
        <span className={"wn-card wn-gap" + (solved ? " is-filled" : "")} role="img" aria-label={solved ? describe(q.answer, q.icon) : "כרטיס חסר"}>
          {solved ? <SeqPicture card={q.answer} icon={q.icon} color={color} fit={fit} /> : "?"}
        </span>
      </div>
      <div className="ag-choices wn-choices">
        {q.choices.map((c, i) => (
          <button
            key={key + "-" + i}
            type="button"
            className={"ag-choice" + (picked === i ? (sameCard(c, q.answer) ? " is-right" : " is-wrong") : reveal && sameCard(c, q.answer) ? " is-right" : "")}
            onClick={() => choose(i)}
            aria-label={"תשובה " + (i + 1) + ": " + describe(c, q.icon)}
          >
            <SeqPicture card={c} icon={q.icon} color={color} fit={fit} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "what-comes-next",
  title: "מה בא אחר כך?",
  howTo: "הזחל אוסף כרטיסים לפי חוק. הסתכלו מה משתנה מכרטיס לכרטיס ובחרו את הכרטיס הבא, לפני שהזמן נגמר.",
  controls: "הקישו על התשובה. במקלדת: 1, 2, 3 או 4.",
  levels: [
    { name: "קל", hint: "אחד יותר, אחד פחות, גדל או קטן" },
    { name: "בינוני", hint: "סיבובים וספירה לאחור" },
    { name: "מאתגר", hint: "קפיצות של שניים ושני חוקים יחד" },
  ],
  lives: 3,
  rounds: () => ROUNDS,
  roundLabel: "סדרה",
  theme: ["#2fbf5f", "#35b8ff"],
  Play,
});

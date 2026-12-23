"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { canFollow, CHAIN_HINT_SECONDS, chainRound, chainTapHeld, lastLetter } from "@/lib/games/word-logic";
import { isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-word-chain.css";

function Word({ w }: { w: string }) {
  const end = w[w.length - 1];
  return (
    <span className="wc-word">
      <em className="wc-first">{w[0]}</em>
      {w.slice(1, -1)}
      {w.length > 1 && <em className="wc-last">{end}</em>}
    </span>
  );
}

function Play({ api }: PlayProps) {
  const [r, setR] = useState(() => chainRound(api.level, Math.random));
  const [chain, setChain] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  // Easy level: the fitting word is marked only after a mistake, or after some seconds without a move.
  const [hint, setHint] = useState(false);
  const badTimer = useRef<number | undefined>(undefined);
  const missedAt = useRef(-Infinity);
  useEffect(() => () => window.clearTimeout(badTimer.current), []);
  const flow = useBoards(api);
  const pool = r.words.filter((w) => !chain.includes(w));
  const tail = chain[chain.length - 1];
  const stuck = chain.length > 0 && pool.length > 0 && !pool.some((w) => canFollow(tail, w));

  function add(w: string) {
    // Right after a mistake a second tap (a double tap) is not read at all.
    if (api.paused || flow.busy || chain.includes(w) || chainTapHeld(performance.now(), missedAt.current)) return;
    if (tail && !canFollow(tail, w)) {
      missedAt.current = performance.now();
      setBad(w);
      setHint(true);
      window.clearTimeout(badTimer.current);
      badTimer.current = window.setTimeout(() => setBad(null), 500);
      api.miss("״" + tail + "״ נגמרת ב־" + lastLetter(tail) + ", ו״" + w + "״ מתחילה ב־" + w[0]);
      return;
    }
    api.sfx("pop");
    const next = [...chain, w];
    setChain(next);
    setHint(false);
    if (next.length === r.words.length) {
      flow.solve(20 + next.length * 8, "שרשרת שלמה!", { x: 50, y: 35 }, () => {
        setR(chainRound(api.level, Math.random));
        setChain([]);
      });
    }
  }

  useEffect(() => {
    if (api.level !== 0 || api.paused || hint || flow.busy || !chain.length) return;
    const t = window.setTimeout(() => setHint(true), CHAIN_HINT_SECONDS * 1000);
    return () => window.clearTimeout(t);
  }, [api.level, api.paused, hint, flow.busy, chain.length]);

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= r.words.length) { e.preventDefault(); const w = r.words[k - 1]; if (!chain.includes(w)) add(w); }
    else if (isUndoKey(e) && chain.length && !flow.busy) { e.preventDefault(); setChain(chain.slice(0, -1)); }
  }, !api.paused);

  return (
    <div className="wc">
      <p className="ag-prompt pk-prompt">חברו את כל המילים: האות האחרונה היא האות הראשונה של המילה הבאה</p>
      <ol className={"wc-chain" + (flow.busy ? " is-done" : "")} aria-label="השרשרת">
        {Array.from({ length: r.words.length }, (_, i) => (
          <li key={i} className={chain[i] ? "is-full" : ""}>
            {chain[i] ? (
              <button type="button" disabled={i !== chain.length - 1} onClick={() => setChain(chain.slice(0, -1))} aria-label={chain[i] + (i === chain.length - 1 ? ", להחזיר" : "")}>
                <Word w={chain[i]} />
              </button>
            ) : <span aria-hidden="true">{i + 1}</span>}
            {i < r.words.length - 1 && <i className="wc-link" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      {tail && <p className="wc-need">המילה הבאה מתחילה באות <b>{lastLetter(tail)}</b>{lastLetter(tail) !== tail[tail.length - 1] && <> (כי {tail[tail.length - 1]} סופית היא {lastLetter(tail)})</>}</p>}
      <div className="wc-pool" role="group" aria-label="מילים">
        {r.words.map((w, i) => (chain.includes(w) ? null : (
          <button key={w} type="button" className={"wc-card" + (bad === w ? " is-bad" : "") + (hint && tail && canFollow(tail, w) && api.level === 0 ? " is-fit" : "")} onClick={() => add(w)} aria-label={w + " (מקש " + (i + 1) + ")"}>
            <kbd aria-hidden="true">{i + 1}</kbd>
            <Word w={w} />
          </button>
        )))}
      </div>
      <p className={"pk-hint" + (stuck ? " is-warn" : "")}>{stuck ? "אף מילה לא מתחילה באות " + lastLetter(tail) + ". החזירו מילה ונסו סדר אחר." : "הקישו על המילה האחרונה בשרשרת כדי להחזיר אותה."}</p>
      <WinBurst show={flow.busy} text="שרשרת!" />
    </div>
  );
}

export default defineGame({
  slug: "word-chain",
  title: "שרשרת מילים",
  howTo: "בנו שרשרת מכל המילים, כל מילה פעם אחת. האות האחרונה של כל מילה היא האות הראשונה של המילה הבאה. אות סופית נחשבת כמו האות הרגילה: ן היא נ, ם היא מ.",
  controls: "הקישו על מילה כדי לחבר אותה לשרשרת. במקלדת: מקשי המספרים, Z להחזרת המילה האחרונה.",
  levels: [
    { name: "קל", hint: "שלוש מילים, רמז אחרי טעות או המתנה" },
    { name: "בינוני", hint: "חמש מילים" },
    { name: "מאתגר", hint: "שש מילים, ופחות זמן לכל שרשרת" },
  ],
  lives: 3,
  rounds: () => 4,
  seconds: (l) => [150, 180, 170][l],
  roundLabel: "שרשרת",
  theme: ["#ff5fa2", "#7c3aed"],
  Play,
});

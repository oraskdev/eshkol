"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { brokenRules, clueHolds, clueText, codePrize, codeRound, TOKEN_HE, type Clue, type Token } from "@/lib/games/word-logic";
import { isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-logic-code.css";

const ORD = ["ראשון", "שני", "שלישי", "רביעי", "חמישי"];

function Shape({ t }: { t: Token }) {
  const s = { stroke: "#231942", strokeWidth: 2.5, strokeLinejoin: "round" as const };
  const art: Record<Token, React.ReactNode> = {
    star: <path d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill="#ffc531" {...s} />,
    circle: <circle cx="24" cy="24" r="18" fill="#35b8ff" {...s} />,
    triangle: <path d="M24 5 44 41H4Z" fill="#2fcf6f" {...s} />,
    square: <rect x="7" y="7" width="34" height="34" rx="3" fill="#ff8a3d" {...s} />,
    heart: <path d="M24 42 6 24a10 10 0 0 1 18-12 10 10 0 0 1 18 12Z" fill="#ff5fa2" {...s} />,
    moon: <path d="M30 4a20 20 0 1 0 14 30A16 16 0 0 1 30 4Z" fill="#7c3aed" {...s} />,
  };
  return <svg viewBox="0 0 48 48" aria-hidden="true">{art[t]}</svg>;
}

function Play({ api }: PlayProps) {
  const [r, setR] = useState(() => codeRound(api.level, Math.random));
  const size = r.tokens.length;
  const [slots, setSlots] = useState<(Token | null)[]>(() => Array(size).fill(null));
  const [checked, setChecked] = useState(false);
  const [shake, setShake] = useState(false);
  // Wrong orders tried on this code. Guessing every order is not free: from the third wrong try the prize shrinks.
  const [tries, setTries] = useState(0);
  const shakeTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(shakeTimer.current), []);
  const flow = useBoards(api);
  const full = slots.every(Boolean);
  const live = api.level === 0;

  function status(c: Clue): "ok" | "bad" | "" {
    const placedA = slots.includes(c.a);
    const needsB = c.kind !== "at" && c.kind !== "not-at";
    const placedB = needsB ? slots.includes((c as { b: Token }).b) : true;
    const show = live ? placedA && placedB : full && (api.level === 1 || checked);
    if (!show) return "";
    // Evaluate on the slots themselves so gaps keep real positions.
    const pos = (t: Token) => slots.indexOf(t);
    const pa = pos(c.a);
    let ok: boolean;
    switch (c.kind) {
      case "at": ok = pa === c.p; break;
      case "not-at": ok = pa !== c.p; break;
      case "before": ok = pa < pos(c.b); break;
      case "right-after": ok = pa === pos(c.b) + 1; break;
      case "next": ok = Math.abs(pa - pos(c.b)) === 1; break;
      default: ok = Math.abs(pa - pos(c.b)) > 1;
    }
    return ok ? "ok" : "bad";
  }

  function check(next: (Token | null)[]) {
    const ord = next as Token[];
    if (r.clues.every((c) => clueHolds(c, ord))) {
      flow.solve(codePrize(size, tries), "פיצחתם את הקוד!", { x: 50, y: 40 }, () => {
        const nr = codeRound(api.level, Math.random);
        setR(nr);
        setSlots(Array(nr.tokens.length).fill(null));
        setChecked(false);
        setTries(0);
      });
    } else {
      setShake(true);
      window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => setShake(false), 500);
      const n = tries + 1;
      setTries(n);
      // The message names a broken rule, and from the third wrong order says what it costs.
      api.miss(brokenRules(r.clues, ord, size) + (n > 2 && codePrize(size, n) < codePrize(size, n - 1) ? " הפרס ירד ל־" + codePrize(size, n) + "." : ""));
    }
  }

  function place(t: Token) {
    if (api.paused || flow.busy || slots.includes(t)) return;
    const i = slots.indexOf(null);
    if (i < 0) return;
    api.sfx("pop");
    const next = slots.slice();
    next[i] = t;
    setSlots(next);
    setChecked(false);
    if (next.every(Boolean) && api.level < 2) check(next);
  }

  function clear(i: number) {
    if (api.paused || flow.busy || !slots[i]) return;
    api.sfx("tap");
    const next = slots.slice();
    next[i] = null;
    setSlots(next);
    setChecked(false);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= size) { e.preventDefault(); place(r.tokens[k - 1]); }
    else if (isUndoKey(e)) {
      e.preventDefault();
      const last = slots.map((s, i) => (s ? i : -1)).filter((i) => i >= 0).pop();
      if (last !== undefined) clear(last);
    } else if (e.key === "Enter" && full && api.level === 2) { e.preventDefault(); setChecked(true); check(slots); }
  }, !api.paused);

  return (
    <div className="lc">
      <p className="ag-prompt pk-prompt">סדרו את הצורות כך שכל הכללים מתקיימים</p>
      <ul className="lc-clues" aria-label="כללים">
        {r.clues.map((c, i) => {
          const st = status(c);
          return (
            <li key={i} className={st ? "is-" + st : ""}>
              <span className="lc-mark" aria-hidden="true">{st === "ok" ? "✓" : st === "bad" ? "✗" : "•"}</span>
              {clueText(c, size)}
              {st && <span className="arcade-sr">{st === "ok" ? " (מתקיים)" : " (לא מתקיים)"}</span>}
            </li>
          );
        })}
      </ul>
      <ol className={"lc-slots" + (shake ? " is-bad" : "") + (flow.busy ? " is-done" : "")} aria-label="הקוד">
        {slots.map((t, i) => (
          <li key={i}>
            <small>{i === size - 1 ? "אחרון" : ORD[i]}</small>
            <button type="button" className={"lc-slot" + (t ? " is-full" : "")} onClick={() => clear(i)} disabled={!t} aria-label={"מקום " + ORD[i] + ": " + (t ? TOKEN_HE[t] + ", להוציא" : "ריק")}>
              {t && <Shape t={t} />}
            </button>
          </li>
        ))}
      </ol>
      <div className="lc-tray" role="group" aria-label="צורות">
        {r.tokens.map((t, i) => (
          <button key={t} type="button" className={"lc-token" + (slots.includes(t) ? " is-used" : "")} onClick={() => place(t)} disabled={slots.includes(t)} aria-label={TOKEN_HE[t] + " (מקש " + (i + 1) + ")"}>
            <Shape t={t} />
            <small>{TOKEN_HE[t]}</small>
          </button>
        ))}
      </div>
      {api.level === 2 && (
        <div className="pk-bar">
          <button type="button" className="pk-go" disabled={!full || flow.busy} onClick={() => { setChecked(true); check(slots); }}>בדיקה</button>
        </div>
      )}
      <p className={"lc-prize" + (tries > 2 ? " is-down" : "")}>
        פרס על הקוד: <b dir="ltr">{codePrize(size, tries)}</b>{tries >= 2 ? " · כל טעות נוספת מורידה 10" : " נקודות"}
      </p>
      <WinBurst show={flow.busy} text="הקוד נפתח!" />
    </div>
  );
}

export default defineGame({
  slug: "logic-code",
  title: "מפענחים סדר",
  howTo: "קראו את הכללים וסדרו את הצורות במקומות, מהראשון (מימין) ועד האחרון. יש סידור אחד בלבד שבו כל הכללים מתקיימים.",
  controls: "הקישו על צורה כדי להכניס אותה למקום הפנוי הבא, ועל צורה במקום כדי להוציא אותה. במקלדת: מקשי המספרים, Z להוצאה, Enter לבדיקה.",
  levels: [
    { name: "קל", hint: "שלוש צורות, כל כלל נבדק מיד; ניחושים מורידים ניקוד" },
    { name: "בינוני", hint: "ארבע צורות" },
    { name: "מאתגר", hint: "חמש צורות, בודקים בסוף" },
  ],
  lives: 0,
  rounds: () => 3,
  seconds: (l) => [120, 180, 240][l],
  roundLabel: "קוד",
  theme: ["#7c3aed", "#ffc531"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { bridgeRound, type Bridge } from "@/lib/games/crossings";
import { unseen } from "@/lib/games/grids";
import { Walker } from "./puzzle-art";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-bridge.css";

/** side[i] is 0 on the start bank and 1 across; torch is the side of the lamp. */
type State = { side: number[]; torch: number; used: number };

const start = (b: Bridge): State => ({ side: b.times.map(() => 0), torch: 0, used: 0 });

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => bridgeRound(api.level, Math.random), (g) => g.times.join(), used.current);
  const [b, setB] = useState<Bridge>(deal);
  const h = useHistory<State>(() => start(b));
  const flow = useBoards(api);
  const [group, setGroup] = useState<number[]>([]);
  const [walking, setWalking] = useState<{ who: number[]; to: number; ms: number } | null>(null);
  const [warn, setWarn] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const s = h.now;
  const cost = group.length ? Math.max(...group.map((i) => b.times[i])) : 0;
  const left = b.limit - s.used;
  // The button itself says when a crossing will not fit, so crossing anyway is a choice and costs a heart.
  const tooLong = group.length > 0 && cost > left;

  function pick(i: number) {
    if (api.paused || walking || flow.busy) return;
    if (s.side[i] !== s.torch) { api.announce("הפנס בצד השני. רק מי שליד הפנס יכול לחצות"); return; }
    if (group.includes(i)) { setGroup(group.filter((g) => g !== i)); api.sfx("tap"); return; }
    api.sfx("tap");
    setGroup(group.length >= 2 ? [group[1], i] : [...group, i]);
  }

  function cross() {
    if (api.paused || walking || flow.busy || !group.length) return;
    if (tooLong) {
      setWarn(true);
      later(() => setWarn(false), 900);
      api.miss("הפנס ייכבה באמצע! " + (left === 0 ? "לא נשאר זמן" : left === 1 ? "נשארה רק דקה אחת" : "נשארו רק " + left + " דקות") + " והחצייה הזאת לוקחת " + cost + ". בטלו מהלכים.");
      return;
    }
    const to = 1 - s.torch;
    const ms = api.reducedMotion ? 120 : Math.min(1400, 350 + cost * 90);
    setWalking({ who: group, to, ms });
    api.sfx("whoosh");
    later(() => {
      const side = s.side.slice();
      for (const g of group) side[g] = to;
      const next = { side, torch: to, used: s.used + cost };
      setWalking(null);
      setGroup([]);
      h.push(next);
      if (side.every((x) => x === 1)) {
        flow.solve(100, "כולם עברו ב־" + next.used + " דקות, לפני שהפנס כבה!", { x: 50, y: 75 }, () => {
          const nb = deal();
          setB(nb);
          h.load(start(nb));
        });
      }
    }, ms);
  }

  function undo() {
    if (walking || flow.busy) return;
    setGroup([]);
    h.undo();
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= b.times.length) { e.preventDefault(); pick(k - 1); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); cross(); }
    else if (isUndoKey(e)) { e.preventDefault(); undo(); }
  }, !api.paused);

  const bank = (side: number) => (
    <div className={"br-bank" + (side ? " is-goal" : "")} role="group" aria-label={side ? "הצד שאליו עוברים" : "הצד שממנו יוצאים"}>
      <span className="rc-label">{side ? "צד ב׳ · יעד" : "צד א׳ · יציאה"}</span>
      <div className="br-row">
        {b.times.map((t, i) => {
          const here = (walking?.who.includes(i) ? 1 - walking.to : s.side[i]) === side;
          if (!here) return null;
          const moving = walking?.who.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={"br-walker" + (group.includes(i) ? " is-picked" : "") + (moving ? " is-walk" + (walking!.to ? "-down" : "-up") : "") + (s.torch !== side ? " is-far" : "")}
              style={moving ? { animationDuration: walking!.ms + "ms" } : undefined}
              onClick={() => pick(i)}
              aria-pressed={group.includes(i)}
              aria-label={"הולך של " + t + " דקות (מקש " + (i + 1) + ")"}
            >
              <Walker i={i} minutes={t} torch={s.torch === side && (group.length ? group[0] === i : i === b.times.findIndex((_, j) => s.side[j] === side))} />
            </button>
          );
        })}
      </div>
    </div>
  );

  const pct = Math.min(100, ((s.used + (walking ? cost : 0)) / b.limit) * 100);
  return (
    <div className="br">
      <p className="ag-prompt pk-prompt">העבירו את כולם ב־<b>{b.limit}</b> דקות</p>
      <PuzzleBar moves={h.moves} onUndo={undo} onRestart={() => { setGroup([]); h.restart(); }} canUndo={h.moves > 0 && !walking}>
        <span className={"pk-moves br-clock" + (warn ? " is-warn" : "")}>{left === 1 ? "נשארה" : "נשארו"} <b>{left}</b> {left === 1 ? "דקה" : "דקות"}</span>
      </PuzzleBar>
      <div className="br-fuel" aria-hidden="true"><i style={{ inlineSize: 100 - pct + "%" }} /></div>
      <div className="br-scene">
        {bank(0)}
        <div className="br-bridge" aria-hidden="true">
          <svg viewBox="0 0 100 60" preserveAspectRatio="none">
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x="30" y={2 + i * 8.4} width="40" height="6" rx="1.5" fill="#b07a45" stroke="#7a4f22" />)}
            <path d="M28 0v60M72 0v60" stroke="#7a4f22" strokeWidth="2" />
          </svg>
        </div>
        {bank(1)}
      </div>
      <div className="br-go">
        <button type="button" className={"pk-go" + (tooLong ? " is-over" : "")} onClick={cross} disabled={!group.length || !!walking}>
          {!group.length ? "בחרו אחד או שניים" : tooLong ? cost + " דקות · הפנס לא יספיק!" : "חוצים · " + cost + (cost === 1 ? " דקה" : " דקות")}
        </button>
      </div>
      <WinBurst show={flow.busy} text="כולם עברו!" />
    </div>
  );
}

export default defineGame({
  slug: "bridge",
  title: "הגשר והפנס",
  howTo: "בלילה חוצים גשר צר עם פנס אחד. עד שניים עוברים יחד, בקצב של האיטי מביניהם, ומישהו חייב להחזיר את הפנס. העבירו את כולם בזמן שהפנס מחזיק. מי שיוצא לחצייה שהפנס לא יספיק לה מאבד לב; ביטול מהלכים לא עולה כלום.",
  controls: "הקישו על אחד או שניים ליד הפנס ואז על חוצים. במקלדת: מספרים לבחירה, רווח לחצייה, Z לביטול.",
  levels: [
    { name: "קל", hint: "שלושה הולכים" },
    { name: "בינוני", hint: "ארבעה הולכים, צריך טריק" },
    { name: "מאתגר", hint: "חמישה הולכים" },
  ],
  lives: 3,
  rounds: () => 2,
  roundLabel: "גשר",
  theme: ["#231942", "#ff8a3d"],
  Play,
});

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { robotRound, robotWon, runRobot, type Cmd, type Robot } from "@/lib/games/code-puzzles";
import { Battery, RobotFace } from "./puzzle-art";
import { boardPoints, isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";

const CMD: Record<Cmd, { label: string; say: string; icon: React.ReactNode }> = {
  F: { label: "קדימה", say: "צעד קדימה", icon: <path d="M12 20V5M6 11l6-6 6 6" /> },
  R: { label: "ימינה", say: "פנייה ימינה", icon: <path d="M6 19v-6a6 6 0 0 1 6-6h7M15 3l4 4-4 4" /> },
  L: { label: "שמאלה", say: "פנייה שמאלה", icon: <path d="M18 19v-6a6 6 0 0 0-6-6H5M9 3 5 7l4 4" /> },
};
const Icon = ({ c }: { c: Cmd }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{CMD[c].icon}</svg>
);

function Play({ api }: PlayProps) {
  const [b, setB] = useState<Robot>(() => robotRound(api.level, Math.random));
  const [prog, setProg] = useState<Cmd[]>([]);
  const [step, setStep] = useState(-1);
  const [crash, setCrash] = useState(false);
  const flow = useBoards(api);
  const timer = useRef<number | undefined>(undefined);
  const running = step >= 0;
  useEffect(() => () => window.clearInterval(timer.current), []);

  const result = runRobot(b, prog);
  const shownAt = running ? Math.min(step, result.frames.length - 1) : 0;
  const frame = result.frames[shownAt];
  const spin = b.dir * 90 + prog.slice(0, running ? step : 0).reduce((a, c) => a + (c === "R" ? 90 : c === "L" ? -90 : 0), 0);

  function add(c: Cmd) {
    if (api.paused || running || flow.busy) return;
    if (prog.length >= b.limit) { api.announce("התוכנית מלאה: עד " + b.limit + " פקודות"); api.sfx("tap"); return; }
    api.sfx("tap");
    setProg([...prog, c]);
  }

  function run() {
    if (api.paused || running || flow.busy || !prog.length) return;
    const { frames, crash: hit } = runRobot(b, prog);
    let i = 0;
    setStep(0);
    api.sfx("whoosh");
    timer.current = window.setInterval(() => {
      i++;
      if (hit >= 0 && i > hit) {
        window.clearInterval(timer.current);
        setCrash(true);
        api.miss("בום! בפקודה " + (hit + 1) + " הרובוט נתקע בקיר. תקנו את התוכנית");
        window.setTimeout(() => { setCrash(false); setStep(-1); }, 900);
        return;
      }
      if (i >= frames.length) {
        window.clearInterval(timer.current);
        const last = frames[frames.length - 1];
        if (robotWon(b, last)) {
          flow.solve(boardPoints(prog.length, b.par), "הרובוט הגיע!", { x: 50, y: 45 }, () => {
            const nb = robotRound(api.level, Math.random);
            setB(nb);
            setProg([]);
            setStep(-1);
          });
        } else {
          api.miss(last.got.length < b.batteries.length ? "הרובוט לא אסף את כל הסוללות" : "הרובוט עצר לפני הדגל");
          window.setTimeout(() => setStep(-1), 700);
        }
        return;
      }
      api.sfx("tick");
      setStep(i);
    }, api.reducedMotion ? 120 : 420);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    if (e.key === "ArrowUp") { e.preventDefault(); add("F"); }
    else if (e.key === "ArrowRight") { e.preventDefault(); add("R"); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); add("L"); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); }
    else if (isUndoKey(e) && !running) { e.preventDefault(); setProg(prog.slice(0, -1)); }
  }, !api.paused);

  const n = b.size;
  const pos = (p: number) => ({ left: (((p % n) + 0.5) / n) * 100 + "%", top: ((Math.floor(p / n) + 0.5) / n) * 100 + "%" });
  return (
    <div className="rp">
      <p className="ag-prompt pk-prompt">כתבו תוכנית שמביאה את הרובוט לדגל{b.batteries.length ? " ואוספת את הסוללות" : ""}</p>
      <div className="rp-board" dir="ltr" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, "--n": n } as React.CSSProperties} aria-label={"לוח " + n + " על " + n} role="img">
        {Array.from({ length: n * n }, (_, i) => (
          <span key={i} className={"rp-cell" + (b.walls.includes(i) ? " is-wall" : "")} />
        ))}
        <span className="rp-flag" style={pos(b.goal)} aria-hidden="true">
          <svg viewBox="0 0 40 40"><path d="M12 36V6" stroke="#5b3a1e" strokeWidth="3" /><path d="M13 6h18l-5 6 5 6H13Z" fill="#ff5fa2" /></svg>
        </span>
        {b.batteries.map((p) => !frame.got.includes(p) && (
          <span key={p} className="rp-bat" style={pos(p)} aria-hidden="true"><Battery /></span>
        ))}
        <span className={"rp-bot" + (crash ? " is-crash" : "")} style={{ ...pos(frame.pos), transform: `translate(-50%, -50%) rotate(${spin}deg)` }} aria-hidden="true">
          <RobotFace />
        </span>
      </div>
      <ol className="rp-prog" aria-label={"התוכנית: " + (prog.map((c) => CMD[c].say).join(", ") || "ריקה")}>
        {Array.from({ length: b.limit }, (_, i) => (
          <li key={i} className={(prog[i] ? "is-full" : "") + (running && step - 1 === i ? " is-now" : "")}>
            {prog[i] ? <button type="button" onClick={() => !running && setProg(prog.filter((_, j) => j !== i))} aria-label={"למחוק את פקודה " + (i + 1) + ": " + CMD[prog[i]].say}><Icon c={prog[i]} /></button> : <span aria-hidden="true">{i + 1}</span>}
          </li>
        ))}
      </ol>
      <div className="rp-pad" role="group" aria-label="פקודות" dir="ltr">
        {(["L", "F", "R"] as Cmd[]).map((c) => (
          <button key={c} type="button" className="ag-choice rp-cmd" onClick={() => add(c)} disabled={running} aria-label={"להוסיף: " + CMD[c].say}>
            <Icon c={c} /><small>{CMD[c].label}</small>
          </button>
        ))}
      </div>
      <div className="rp-actions">
        <button type="button" className="pk-btn" onClick={() => setProg(prog.slice(0, -1))} disabled={running || !prog.length}>מחיקה</button>
        <button type="button" className="pk-btn" onClick={() => setProg([])} disabled={running || !prog.length}>ניקוי</button>
        <button type="button" className="pk-go" onClick={run} disabled={running || !prog.length}>▶ הפעלה</button>
      </div>
      <p className="pk-hint">פקודות: {prog.length}/{b.limit} · התוכנית הקצרה ביותר: {b.par}. הפניות הן לפי הכיוון של הרובוט.</p>
      <WinBurst show={flow.busy} text="הרובוט הגיע!" />
    </div>
  );
}

export default defineGame({
  slug: "robot-program",
  title: "מתכנתים רובוט",
  howTo: "בונים תוכנית של פקודות: צעד קדימה, פנייה ימינה ופנייה שמאלה, לפי הכיוון שהרובוט מסתכל אליו. לוחצים הפעלה ובודקים אם הרובוט מגיע לדגל בלי להיתקע בקיר.",
  controls: "הקישו על פקודות כדי להוסיף אותן, ועל פקודה בתוכנית כדי למחוק אותה. במקלדת: חץ למעלה קדימה, חצים ימינה ושמאלה לפנייה, Enter להפעלה, Z למחיקה.",
  levels: [
    { name: "קל", hint: "לוח 5×5 ופקודות רזרבה" },
    { name: "בינוני", hint: "לוח 6×6 וסוללה לאסוף" },
    { name: "מאתגר", hint: "שתי סוללות וכמעט בלי רזרבה" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "משימה",
  theme: ["#1d6fa5", "#2fcf6f"],
  Play,
});

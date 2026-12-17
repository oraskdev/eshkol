"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { missingNeeds, projectsFor, taskReady, type Project } from "@/lib/games/code-puzzles";
import { pick, shuffle } from "@/lib/games/rng";
import { isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";

type Deal = { p: Project; order: number[] };

function deal(level: number, avoid?: string): Deal {
  const list = projectsFor(level).filter((p) => p.name !== avoid);
  const p = pick(Math.random, list);
  return { p, order: shuffle(Math.random, p.tasks.map((_, i) => i)) };
}

function Play({ api }: PlayProps) {
  const [d, setD] = useState<Deal>(() => deal(api.level));
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const flow = useBoards(api);
  const { p, order } = d;
  const locks = api.level === 0;
  const rulesOnTop = api.level === 2;

  function choose(i: number) {
    if (api.paused || flow.busy || done.includes(i)) return;
    if (!taskReady(p, done, i)) {
      const miss = missingNeeds(p, done, i);
      setBad(i);
      window.setTimeout(() => setBad(null), 500);
      api.miss("עוד לא! קודם צריך: " + miss.map((n) => p.tasks[n]).join(" ו"));
      return;
    }
    api.sfx("pop");
    const next = [...done, i];
    setDone(next);
    api.hit(5, { x: 50, y: 80 });
    if (next.length === p.tasks.length) {
      flow.solve(20 + p.tasks.length * 4, p.name + ": סיימתם!", { x: 50, y: 30 }, () => {
        setD(deal(api.level, p.name));
        setDone([]);
      });
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= order.length) { e.preventDefault(); choose(order[k - 1]); }
    else if (isUndoKey(e) && done.length && !flow.busy) { e.preventDefault(); setDone(done.slice(0, -1)); }
  }, !api.paused);

  const needText = (i: number) => p.needs[i].map((n) => p.tasks[n]).join(" ו");
  return (
    <div className="to">
      <p className="ag-prompt pk-prompt">{p.name}: בחרו מה עושים עכשיו</p>
      <ol className="to-line" aria-label="מה כבר עשינו">
        {p.tasks.map((_, k) => (
          <li key={k} className={done[k] !== undefined ? "is-done" : ""}>
            {done[k] !== undefined ? <><b>{k + 1}</b> {p.tasks[done[k]]}</> : <b>{k + 1}</b>}
          </li>
        ))}
      </ol>
      {rulesOnTop && (
        <ul className="to-rules" aria-label="כללים">
          {p.tasks.map((t, i) => (p.needs[i].length ? <li key={i} className={done.includes(i) ? "is-done" : ""}>{t}, רק אחרי: {needText(i)}</li> : null))}
        </ul>
      )}
      <div className="to-cards" role="group" aria-label="משימות">
        {order.map((i, k) => {
          if (done.includes(i)) return null;
          const ready = taskReady(p, done, i);
          return (
            <button
              key={i}
              type="button"
              className={"to-card" + (locks && !ready ? " is-locked" : "") + (bad === i ? " is-bad" : "")}
              onClick={() => choose(i)}
              aria-label={p.tasks[i] + (p.needs[i].length && !rulesOnTop ? ". צריך קודם: " + needText(i) : "") + " (מקש " + (k + 1) + ")"}
            >
              <kbd aria-hidden="true">{k + 1}</kbd>
              <strong>{p.tasks[i]}</strong>
              {!rulesOnTop && p.needs[i].length > 0 && (
                <small>
                  {locks && !ready && <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor" /><path d="M7 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="2" fill="none" /></svg>}
                  אחרי: {needText(i)}
                </small>
              )}
            </button>
          );
        })}
      </div>
      <WinBurst show={flow.busy} text="המשימה הושלמה!" />
    </div>
  );
}

export default defineGame({
  slug: "topological-order",
  title: "בונים לפי תלות",
  howTo: "לכל פרויקט יש משימות, ויש משימות שאפשר לעשות רק אחרי משימות אחרות. בחרו בכל פעם משימה שכל מה שהיא צריכה כבר נעשה, עד שהפרויקט מוכן.",
  controls: "הקישו על משימה, או לחצו על המספר שלה. Z מבטל את הבחירה האחרונה.",
  levels: [
    { name: "קל", hint: "מנעולים מראים מה עוד לא מוכן" },
    { name: "בינוני", hint: "בלי מנעולים, קוראים מה צריך קודם" },
    { name: "מאתגר", hint: "פרויקטים גדולים, הכללים ברשימה" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [120, 150, 150][l],
  roundLabel: "פרויקט",
  theme: ["#ff8a3d", "#7c3aed"],
  Play,
});

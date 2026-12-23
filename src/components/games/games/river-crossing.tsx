"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import {
  boatSide, CRITTER_NAMES, dangerText, riverDanger, riverDone, riverRound, riverSail, riverSide, type River,
} from "@/lib/games/crossings";
import { moveBudget, unseen } from "@/lib/games/grids";
import { Critter, Farmer } from "./puzzle-art";
import { boardPoints, isButtonKey, isUndoKey, outOfMoves, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-river-crossing.css";

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  /** `board` is the number of the river in the level: on the easy level the two rivers are different puzzles. */
  const deal = (board: number) => unseen(() => riverRound(api.level, Math.random, board), (r) => r.cast.slice().sort().join(), used.current);
  const [river, setRiver] = useState<River>(() => deal(0));
  const h = useHistory(() => 0);
  const flow = useBoards(api);
  const [riders, setRiders] = useState<number[]>([]);
  const [sailing, setSailing] = useState(false);
  const [alarm, setAlarm] = useState<[number, number] | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const n = river.cast.length;
  const s = h.now;
  const side = boatSide(s, n);
  const shown = sailing ? 1 - side : side;
  const budget = moveBudget(river.par);

  function toggle(i: number) {
    if (api.paused || sailing || flow.busy) return;
    if (riders.includes(i)) { setRiders(riders.filter((r) => r !== i)); api.sfx("tap"); return; }
    if (riverSide(s, i) !== side) { api.announce(CRITTER_NAMES[river.cast[i]] + " על הגדה השנייה"); return; }
    if (riders.length >= river.seats) {
      api.announce("בסירה אין עוד מקום, אז הנוסע הקודם ירד ממנה");
      setRiders([...riders.slice(1), i]);
      return;
    }
    api.sfx("pop");
    setRiders([...riders, i]);
  }

  function sail() {
    if (api.paused || sailing || flow.busy) return;
    const next = riverSail(river, s, riders);
    if (next === null) return;
    const danger = riverDanger(river, next);
    if (danger) {
      setAlarm(danger);
      api.miss(dangerText(river, danger) + "! אי אפשר להשאיר אותם לבד בלי השומר.");
      later(() => setAlarm(null), 1400);
      return;
    }
    setSailing(true);
    api.sfx("whoosh");
    later(() => {
      setSailing(false);
      setRiders([]);
      const moves = h.moves + 1;
      if (riverDone(river, next)) {
        h.push(next);
        flow.solve(boardPoints(moves, river.par), moves <= river.par ? "כולם עברו בשלום, בהכי מעט הפלגות!" : "כולם עברו בשלום!", { x: 50, y: 70 }, () => {
          setRiver(deal(api.round + 1));
          h.load(0);
        });
      } else if (outOfMoves(api, moves, budget, "הפלגות")) h.restart();
      else h.push(next);
    }, api.reducedMotion ? 120 : 850);
  }

  function undo() {
    if (sailing || flow.busy) return;
    setRiders([]);
    h.undo();
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= n) { e.preventDefault(); toggle(k - 1); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); sail(); }
    else if (isUndoKey(e)) { e.preventDefault(); undo(); }
  }, !api.paused);

  const bank = (b: number) => (
    <div className={"rc-bank" + (b === 1 ? " is-goal" : "")} role="group" aria-label={b === 0 ? "הגדה שממנה יוצאים" : "הגדה שאליה עוברים"}>
      <span className="rc-label">{b === 0 ? "גדה א׳ · יציאה" : "גדה ב׳ · יעד"}</span>
      <div className="rc-row">
        {river.cast.map((c, i) =>
          riverSide(s, i) === b && !riders.includes(i) ? (
            <button
              key={c}
              type="button"
              className={"rc-critter" + (alarm?.includes(i) ? " is-alarm" : "") + (side === b ? "" : " is-far")}
              onClick={() => toggle(i)}
              aria-label={CRITTER_NAMES[c] + " (מקש " + (i + 1) + ")" + (side === b ? ", להעלות לסירה" : "")}
            >
              <Critter id={c} />
              <small>{CRITTER_NAMES[c]}</small>
              <kbd aria-hidden="true">{i + 1}</kbd>
            </button>
          ) : null,
        )}
      </div>
    </div>
  );

  return (
    <div className="rc">
      <p className="ag-prompt pk-prompt">העבירו את כולם בשלום לגדה ב׳</p>
      <PuzzleBar moves={h.moves} budget={budget} label="הפלגות" onUndo={undo} onRestart={() => { if (sailing || flow.busy) return; setRiders([]); h.restart(); }} canUndo={h.moves > 0 && !sailing} />
      <p className="rc-info">{river.seats === 1 ? "בסירה מקום לנוסע אחד" : "בסירה מקום לשני נוסעים"} · אפשר ב־{river.par} הפלגות</p>
      <ul className="rc-rules" aria-label="מי לא נשאר לבד">
        {river.dangers.map((d) => (
          <li key={d.join()} className={alarm && alarm.join() === d.join() ? "is-alarm" : ""}>{dangerText(river, d)}</li>
        ))}
      </ul>
      <div className="rc-scene">
        {bank(0)}
        <div className="rc-water">
          <svg className="rc-waves" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 10q12-8 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" fill="none" stroke="#bfe6ff" strokeWidth="2" />
          </svg>
          <div className={"rc-boat" + (shown === 1 ? " is-down" : "") + (sailing ? " is-sailing" : "")}>
            {/* The whole boat sails. Only a passenger's own picture takes that passenger off. */}
            <div className="rc-hull" onClick={sail}>
              <span className="rc-farmer"><Farmer /></span>
              {riders.map((i) => (
                <button key={river.cast[i]} type="button" className="rc-rider" onClick={(e) => { e.stopPropagation(); toggle(i); }} aria-label={"להוריד את ה" + CRITTER_NAMES[river.cast[i]] + " מהסירה (מקש " + (i + 1) + ")"}>
                  <Critter id={river.cast[i]} />
                </button>
              ))}
              <svg className="rc-hullart" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 4h116l-14 24H16Z" fill="#8b5a2b" stroke="#5b3a1e" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <button type="button" className="pk-go rc-sail" onClick={sail} disabled={sailing || flow.busy} aria-label={"להפליג לגדה " + (side ? "א׳" : "ב׳") + (riders.length ? " עם " + riders.map((i) => CRITTER_NAMES[river.cast[i]]).join(" ו") : " בלי נוסעים") + " (רווח)"}>
            <span>הפליגו</span>
            <i aria-hidden="true">{shown === 0 ? "▼" : "▲"}</i>
          </button>
        </div>
        {bank(1)}
      </div>
      <WinBurst show={flow.busy} text="כולם עברו!" />
    </div>
  );
}

export default defineGame({
  slug: "river-crossing",
  title: "הזאב, העז והכרוב",
  howTo: "השומר חוצה את הנהר בסירה ולוקח איתו נוסעים. אסור להשאיר בלי השומר שני חברים שאחד מהם יאכל או ירדוף אחרי השני. העבירו את כולם לגדה השנייה. הפלגה שמשאירה יריבים לבד עולה לב, וגם נהר שנגמרו בו ההפלגות.",
  controls: "הקישו על חבר שעל הגדה כדי להעלות אותו לסירה, ועל חבר שבסירה כדי להוריד אותו. להפלגה הקישו על הכפתור הירוק ״הפליגו״ או על הסירה עצמה. במקלדת: מספרים לבחירה, רווח להפלגה, Z לביטול.",
  levels: [
    { name: "קל", hint: "שלושה נוסעים ומקום אחד בסירה: נהר קצר ואז החידה המפורסמת" },
    { name: "בינוני", hint: "ארבעה נוסעים: קודם שני מקומות בסירה, ואז רק אחד" },
    { name: "מאתגר", hint: "חמישה נוסעים וארבע סכנות" },
  ],
  lives: 3,
  rounds: () => 2,
  roundLabel: "נהר",
  theme: ["#1d6fa5", "#2fcf6f"],
  Play,
});

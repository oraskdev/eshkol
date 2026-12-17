"use client";
import { useEffect, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import {
  boatSide, CRITTER_NAMES, dangerText, riverDanger, riverDone, riverRound, riverSail, riverSide, type River,
} from "@/lib/games/crossings";
import { Critter, Farmer } from "./puzzle-art";
import { boardPoints, isButtonKey, isUndoKey, overPar, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

function Play({ api }: PlayProps) {
  const [river, setRiver] = useState<River>(() => riverRound(api.level, Math.random));
  const h = useHistory(() => 0);
  const flow = useBoards(api);
  const [riders, setRiders] = useState<number[]>([]);
  const [sailing, setSailing] = useState(false);
  const [alarm, setAlarm] = useState<[number, number] | null>(null);
  const n = river.cast.length;
  const s = h.now;
  const side = boatSide(s, n);
  const shown = sailing ? 1 - side : side;

  useEffect(() => {
    api.announce("לוח חדש: " + river.cast.map((c) => CRITTER_NAMES[c]).join(", ") + ". בסירה יש מקום ל־" + river.seats + " נוסעים מלבד השומר.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [river]);

  function toggle(i: number) {
    if (api.paused || sailing || flow.busy) return;
    if (riders.includes(i)) { setRiders(riders.filter((r) => r !== i)); api.sfx("tap"); return; }
    if (riverSide(s, i) !== side) { api.announce(CRITTER_NAMES[river.cast[i]] + " על הגדה השנייה"); return; }
    if (riders.length >= river.seats) {
      api.announce("הסירה מלאה");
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
      api.miss(dangerText(river, danger) + "! אי אפשר להשאיר אותם לבד");
      window.setTimeout(() => setAlarm(null), 1400);
      return;
    }
    setSailing(true);
    api.sfx("whoosh");
    window.setTimeout(() => {
      setSailing(false);
      setRiders([]);
      h.push(next);
      const moves = h.moves + 1;
      if (riverDone(river, next)) {
        flow.solve(boardPoints(moves, river.par), "כולם עברו בשלום!", { x: 50, y: 70 }, () => {
          setRiver(riverRound(api.level, Math.random));
          h.load(0);
        });
      } else overPar(api, moves, river.par);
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
      <p className="ag-prompt pk-prompt">העבירו את כולם לגדה ב׳ בלי להשאיר שני יריבים לבד</p>
      <PuzzleBar moves={h.moves} par={river.par} parLabel="אפשר ב־" onUndo={undo} onRestart={() => { setRiders([]); h.restart(); }} canUndo={h.moves > 0 && !sailing} />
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
            <button type="button" className="rc-hull" onClick={sail} aria-label={"להפליג לגדה " + (side ? "א׳" : "ב׳") + (riders.length ? " עם " + riders.map((i) => CRITTER_NAMES[river.cast[i]]).join(" ו") : " בלי נוסעים") + " (רווח)"}>
              <span className="rc-farmer"><Farmer /></span>
              {riders.map((i) => (
                <span key={river.cast[i]} className="rc-rider" onClick={(e) => { e.stopPropagation(); toggle(i); }}>
                  <Critter id={river.cast[i]} />
                </span>
              ))}
              <svg className="rc-hullart" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 4h116l-14 24H16Z" fill="#8b5a2b" stroke="#5b3a1e" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="rc-go" aria-hidden="true">{shown === 0 ? "▼ הפלגה" : "▲ הפלגה"}</span>
          </div>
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
  howTo: "השומר חוצה את הנהר בסירה ולוקח איתו נוסעים. אסור להשאיר בלי השומר שני חברים שאחד מהם יאכל או ירדוף אחרי השני. העבירו את כולם לגדה השנייה.",
  controls: "הקישו על חבר כדי להעלות או להוריד אותו מהסירה, ועל הסירה כדי להפליג. במקלדת: מספרים לבחירה, רווח להפלגה, Z לביטול.",
  levels: [
    { name: "קל", hint: "שלושה נוסעים ומקום אחד בסירה" },
    { name: "בינוני", hint: "ארבעה נוסעים, שני מקומות בסירה" },
    { name: "מאתגר", hint: "חמישה נוסעים וארבע סכנות" },
  ],
  lives: 0,
  rounds: () => 2,
  roundLabel: "נהר",
  theme: ["#1d6fa5", "#2fcf6f"],
  Play,
});

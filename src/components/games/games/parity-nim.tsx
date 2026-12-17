"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { nimReply, nimRound } from "@/lib/games/number-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";

type Turn = "you" | "rival" | "over";

function Match({ state }: { state: "" | "hover" | "you" | "rival" }) {
  return (
    <svg viewBox="0 0 14 60" className={"nim-match" + (state ? " is-" + state : "")} aria-hidden="true">
      <rect x="5" y="12" width="4" height="46" rx="1.5" fill="#e8c08a" stroke="#b98a4c" strokeWidth="0.8" />
      <ellipse cx="7" cy="9" rx="5" ry="7" fill="#e53935" />
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const [game, setGame] = useState(() => nimRound(api.level, Math.random));
  const [pile, setPile] = useState(game.pile);
  const [turn, setTurn] = useState<Turn>("you");
  const [hover, setHover] = useState(0);
  const [leaving, setLeaving] = useState<{ n: number; who: "you" | "rival" } | null>(null);
  const [log, setLog] = useState<string>("");
  const flow = useBoards(api);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function newGame() {
    const g = nimRound(api.level, Math.random);
    setGame(g);
    setPile(g.pile);
    setTurn("you");
    setLog("");
  }

  function take(n: number) {
    if (api.paused || flow.busy || turn !== "you" || n < 1 || n > Math.min(game.take, pile)) return;
    api.sfx("pop");
    setHover(0);
    setLeaving({ n, who: "you" });
    setTurn("rival");
    const left = pile - n;
    timer.current = window.setTimeout(() => {
      setLeaving(null);
      setPile(left);
      if (left === 0) {
        setTurn("over");
        flow.solve(40 + game.pile * 2, "לקחתם את הגפרור האחרון!", { x: 50, y: 45 }, newGame);
        return;
      }
      setLog("לקחתם " + n + ". תור היריב…");
      timer.current = window.setTimeout(() => {
        const r = nimReply(left, game.take, game.smart, Math.random);
        setLeaving({ n: r, who: "rival" });
        api.sfx("flip");
        timer.current = window.setTimeout(() => {
          setLeaving(null);
          const after = left - r;
          setPile(after);
          setLog("היריב לקח " + r + ". נשארו " + after + ".");
          api.announce("היריב לקח " + r + ". נשארו " + after + " גפרורים. תורכם");
          if (after === 0) {
            setTurn("over");
            api.miss("היריב לקח את הגפרור האחרון. משחק חדש!");
            timer.current = window.setTimeout(newGame, 1400);
          } else setTurn("you");
        }, api.reducedMotion ? 100 : 550);
      }, api.reducedMotion ? 150 : 700);
    }, api.reducedMotion ? 100 : 450);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= game.take) { e.preventDefault(); take(k); }
  }, !api.paused);

  const shown = pile;
  const state = (i: number): "" | "hover" | "you" | "rival" => {
    const fromEnd = shown - 1 - i;
    if (leaving && fromEnd < leaving.n) return leaving.who;
    if (turn === "you" && fromEnd < hover) return "hover";
    return "";
  };

  return (
    <div className="nim">
      <p className="ag-prompt pk-prompt">בכל תור לוקחים 1 עד {game.take}. מי שלוקח את האחרון מנצח!</p>
      <div className="pk-bar">
        <span className="pk-moves">נשארו <b>{pile}</b></span>
        <span className={"nim-turn is-" + turn}>{turn === "you" ? "התור שלכם" : turn === "rival" ? "היריב חושב…" : "סוף המשחק"}</span>
      </div>
      <div className="nim-table" dir="ltr" aria-label={"על השולחן " + pile + " גפרורים"} role="img">
        {Array.from({ length: shown }, (_, i) => <Match key={i} state={state(i)} />)}
      </div>
      <p className="nim-log" aria-hidden="true">{log || "\u00a0"}</p>
      <div className="nim-take" role="group" aria-label="כמה לקחת">
        {Array.from({ length: game.take }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className="ag-choice"
            disabled={turn !== "you" || n > pile}
            onClick={() => take(n)}
            onPointerEnter={() => setHover(n)}
            onPointerLeave={() => setHover(0)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            aria-label={"לקחת " + n + " (מקש " + n + ")"}
          >
            קחו {n}
          </button>
        ))}
      </div>
      {api.level === 0 && <p className="pk-hint">רמז: נסו להשאיר ליריב מספר שמתחלק ב־{game.take + 1}.</p>}
      <WinBurst show={flow.busy} text="ניצחתם!" />
    </div>
  );
}

export default defineGame({
  slug: "parity-nim",
  title: "הגפרור האחרון",
  howTo: "משחקים נגד יריב ממוחשב. בכל תור לוקחים גפרור אחד או כמה, עד המספר המותר. מי שלוקח את הגפרור האחרון מנצח. גלו את המספרים שכדאי להשאיר ליריב.",
  controls: "הקישו על כמה גפרורים לקחת, או לחצו על מקשי המספרים.",
  levels: [
    { name: "קל", hint: "7 עד 10 גפרורים, לוקחים 1–2" },
    { name: "בינוני", hint: "עד 20 גפרורים, לוקחים 1–3" },
    { name: "מאתגר", hint: "עד 30 גפרורים, 1–4, יריב חכם" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "משחקון",
  theme: ["#e53935", "#ffc531"],
  Play,
});

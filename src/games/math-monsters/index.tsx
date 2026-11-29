"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";

const ROUNDS = 8;

const MONSTERS = [
  { emoji: "👾", bg: "linear-gradient(135deg, #b995ff, #7c3aed)" },
  { emoji: "🐙", bg: "linear-gradient(135deg, #ff9cc8, #ff5fa2)" },
  { emoji: "🦕", bg: "linear-gradient(135deg, #8cf0b0, #2fcf6f)" },
  { emoji: "👻", bg: "linear-gradient(135deg, #8ed8ff, #35b8ff)" },
  { emoji: "🤖", bg: "linear-gradient(135deg, #ffe08a, #ffab1a)" },
];

const BUTTON_COLOURS = ["btn-sun", "btn-sky", "btn-candy"];

type Round = { a: number; b: number; op: "+" | "−"; answer: number; options: number[]; monster: number };
type DotState = "todo" | "star" | "done";

const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeExercise(difficulty: Difficulty): { a: number; b: number; op: "+" | "−" } {
  const limit = difficulty === "hard" ? 20 : 10;
  const subtract = difficulty !== "easy" && Math.random() < 0.5;
  if (subtract) {
    const a = difficulty === "hard" ? randInt(6, limit) : randInt(2, limit);
    return { a, b: randInt(1, a), op: "−" };
  }
  if (difficulty === "hard") {
    // prefer sums above 10 so the level feels different from "medium"
    const sum = randInt(8, limit);
    const a = randInt(1, sum - 1);
    return { a, b: sum - a, op: "+" };
  }
  const a = randInt(1, limit - 1);
  return { a, b: randInt(1, limit - a), op: "+" };
}

function buildRounds(difficulty: Difficulty): Round[] {
  const seen = new Set<string>();
  const monsterOrder = shuffle(MONSTERS.map((_, i) => i));
  const rounds: Round[] = [];
  for (let i = 0; i < ROUNDS; i++) {
    let ex = makeExercise(difficulty);
    for (let tries = 0; tries < 30 && seen.has(`${ex.a}${ex.op}${ex.b}`); tries++) {
      ex = makeExercise(difficulty);
    }
    seen.add(`${ex.a}${ex.op}${ex.b}`);
    const answer = ex.op === "+" ? ex.a + ex.b : ex.a - ex.b;
    const near = shuffle([answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 0));
    rounds.push({
      ...ex,
      answer,
      options: shuffle([answer, near[0], near[1]]),
      monster: monsterOrder[i % monsterOrder.length],
    });
  }
  return rounds;
}

function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => {
    const list = ids.current;
    return () => {
      list.forEach((id) => window.clearTimeout(id));
      list.length = 0;
    };
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

function shake(el: HTMLElement) {
  if (typeof el.animate !== "function") return;
  el.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-7px)" },
      { transform: "translateX(7px)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 320, easing: "ease-in-out" },
  );
}

export default function MathMonstersGame({ difficulty, onFinish, sound }: GameProps) {
  const [rounds] = useState<Round[]>(() => buildRounds(difficulty));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const monster = MONSTERS[round.monster];

  const choose = (value: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (solved || finished.current || wrong.includes(value)) return;

    if (value !== round.answer) {
      sound("bad");
      shake(e.currentTarget);
      setWrong((w) => [...w, value]);
      return;
    }

    const firstTry = wrong.length === 0;
    if (firstTry) scoreRef.current += 1;
    sound("good");
    setSolved(true);
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: ROUNDS });
      }, 1200);
    } else {
      later(() => {
        setIndex(index + 1);
        setWrong([]);
        setSolved(false);
      }, 1200);
    }
  };

  const message = solved ? "כל הכבוד! ⭐" : wrong.length > 0 ? "כמעט! נסו שוב 💪" : "כמה זה?";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" dir="ltr" aria-label={`שאלה ${index + 1} מתוך ${ROUNDS}`}>
        {dots.map((state, i) => (
          <span
            key={i}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition-all duration-300 ${
              state === "star"
                ? "bg-sun shadow-pop"
                : state === "done"
                  ? "bg-leaf shadow-pop"
                  : i === index
                    ? "scale-110 bg-white ring-4 ring-grape-400"
                    : "bg-grape-100"
            }`}
          >
            {state === "star" ? "⭐" : state === "done" ? "✓" : ""}
          </span>
        ))}
      </div>

      {/* monster */}
      <div key={index} className="animate-pop flex w-full flex-col items-center gap-3">
        <div className={solved ? "animate-grape" : "animate-float"}>
          <div
            className="flex h-32 w-32 items-center justify-center border-4 border-white shadow-pop"
            style={{ background: monster.bg, borderRadius: "46% 54% 50% 50% / 55% 52% 48% 45%" }}
          >
            <span className="text-7xl leading-none">{monster.emoji}</span>
          </div>
        </div>

        <div className="card3d w-full px-3 py-4 text-center">
          <div dir="ltr" className="font-display text-5xl font-bold tracking-wide text-grape-800">
            {round.a} {round.op} {round.b} ={" "}
            <span className={solved ? "inline-block animate-pop text-leaf" : "text-candy"}>
              {solved ? round.answer : "?"}
            </span>
          </div>
        </div>
      </div>

      <p className="min-h-7 font-display text-xl font-semibold text-grape-700" aria-live="polite">
        {message}
      </p>

      {/* answers */}
      <div className="grid w-full grid-cols-3 gap-3" dir="ltr">
        {round.options.map((value, i) => {
          const isWrong = wrong.includes(value);
          const isRight = solved && value === round.answer;
          return (
            <button
              key={`${index}-${value}`}
              type="button"
              disabled={isWrong || (solved && !isRight)}
              onClick={(e) => choose(value, e)}
              className={`btn3d ${isRight ? "btn-leaf" : BUTTON_COLOURS[i]} h-20 px-0 text-4xl font-bold`}
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}

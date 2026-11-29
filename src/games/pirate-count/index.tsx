"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 8;
const COLS = 5;
const RANGE: Record<Difficulty, { min: number; max: number; rows: number }> = {
  easy: { min: 1, max: 6, rows: 2 },
  medium: { min: 3, max: 10, rows: 2 },
  hard: { min: 6, max: 15, rows: 3 },
};
const BUTTON_COLOURS = ["btn-sun", "btn-sky", "btn-candy"];
const HATS = ["🏴‍☠️", "🦜", "⚓", "🗺️"];

/** A character of the game: a real classmate, or a friendly animal when the class list is empty. */
type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { emoji: "🦊", name: "שועלי" },
  { emoji: "🐻", name: "דובי" },
  { emoji: "🐰", name: "ארנבי" },
  { emoji: "🐼", name: "פנדי" },
  { emoji: "🦁", name: "אריה" },
  { emoji: "🐸", name: "צפרדי" },
  { emoji: "🐱", name: "חתולי" },
  { emoji: "🐶", name: "כלבלבי" },
];

type Coin = { cell: number; dx: number; dy: number; rot: number };
type Round = { count: number; options: number[]; coins: Coin[]; star: Star; hat: string };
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

function pickStars(list: Classmate[], n: number): Star[] {
  const others = list.filter((k) => !k.isMe);
  const pool = pickClassmates(others.length > 0 ? others : list, n);
  const friends = shuffle(FRIENDS);
  return Array.from({ length: n }, (_, i) => {
    if (pool.length > 0) {
      const kid = pool[i % pool.length];
      return { key: `${kid.id}-${i}`, name: kid.name, kid, emoji: "" };
    }
    const f = friends[i % friends.length];
    return { key: `friend-${i}`, name: f.name, kid: null, emoji: f.emoji };
  });
}

function StarFace({ star, size }: { star: Star; size: number }) {
  if (star.kid) return <KidFace kid={star.kid} size={size} />;
  return (
    <span
      className="flex items-center justify-center rounded-full border-2 border-white bg-grape-100 shadow-pop"
      style={{ width: size, height: size, fontSize: size * 0.6, lineHeight: 1 }}
    >
      {star.emoji}
    </span>
  );
}

function buildRounds(difficulty: Difficulty, classmates: Classmate[]): Round[] {
  const { min, max, rows } = RANGE[difficulty];
  const stars = pickStars(classmates, ROUNDS);
  const rounds: Round[] = [];
  let prev = -1;
  for (let i = 0; i < ROUNDS; i++) {
    let count = randInt(min, max);
    for (let tries = 0; tries < 20 && count === prev; tries++) count = randInt(min, max);
    prev = count;
    const near = shuffle([count - 2, count - 1, count + 1, count + 2].filter((n) => n >= 1));
    const cells = shuffle(Array.from({ length: COLS * rows }, (_, c) => c)).slice(0, count);
    rounds.push({
      count,
      options: shuffle([count, near[0], near[1]]),
      coins: cells.map((cell) => ({ cell, dx: randInt(-4, 4), dy: randInt(-3, 3), rot: randInt(-20, 20) })),
      star: stars[i],
      hat: HATS[i % HATS.length],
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

export default function PirateCountGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(difficulty, classmates));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const rows = RANGE[difficulty].rows;

  const choose = (value: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (solved || finished.current || wrong.includes(value)) return;

    if (value !== round.count) {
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
      }, 1400);
    } else {
      later(() => {
        setIndex(index + 1);
        setWrong([]);
        setSolved(false);
      }, 1400);
    }
  };

  const message = solved
    ? `נכון${me ? `, ${me.name}` : ""}! ${round.star.name}: תודה! ⭐`
    : wrong.length > 0
      ? "כמעט! סופרים שוב לאט 👆"
      : `כמה מטבעות מצא/ה ${round.star.name}?`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" dir="ltr" aria-label={`סיבוב ${index + 1} מתוך ${ROUNDS}`}>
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

      <div key={index} className="animate-pop flex w-full flex-col items-center gap-3">
        {/* the pirate of this round */}
        <div className="flex items-center gap-3">
          <div className={`relative ${solved ? "animate-grape" : "animate-float"}`}>
            <StarFace star={round.star} size={76} />
            <span className="absolute -top-3 -left-2 rotate-[-14deg] text-3xl leading-none">{round.hat}</span>
          </div>
          <div className="chip flex-col !items-start !rounded-2xl !px-4 !py-2">
            <span className="text-xs font-semibold text-grape-500">הפיראט/ית</span>
            <span className="font-display text-2xl font-bold leading-tight text-grape-800">{round.star.name}</span>
          </div>
        </div>

        {/* treasure chest */}
        <div
          className="w-full rounded-3xl border-4 border-[#7a4a1c] p-2 shadow-pop"
          style={{ background: "linear-gradient(180deg, #b9793a, #8a5424)" }}
        >
          <div
            className="grid rounded-2xl p-1"
            dir="ltr"
            style={{
              gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, 48px)`,
              background: "radial-gradient(circle at 50% 30%, #5b3413, #3a1f08)",
            }}
          >
            {round.coins.map((coin, i) => (
              <span
                key={i}
                className="flex items-center justify-center"
                style={{ gridColumn: (coin.cell % COLS) + 1, gridRow: Math.floor(coin.cell / COLS) + 1 }}
              >
                <span
                  className={`text-[34px] leading-none ${solved ? "animate-grape" : "animate-pop"}`}
                  style={{ animationDelay: `${i * (solved ? 60 : 40)}ms` }}
                >
                  <span className="inline-block" style={{ transform: `translate(${coin.dx}px, ${coin.dy}px) rotate(${coin.rot}deg)` }}>
                    🪙
                  </span>
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="min-h-8 text-center font-display text-xl font-semibold text-grape-700" aria-live="polite">
        {message}
      </p>

      {/* answers */}
      <div className="grid w-full grid-cols-3 gap-3" dir="ltr">
        {round.options.map((value, i) => {
          const isWrong = wrong.includes(value);
          const isRight = solved && value === round.count;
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

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 8;

const CREATURES = ["🐟", "🐠", "🐡", "🦀", "🐙", "🐢", "🐬", "🦐", "🐚", "🦑"];

/** Pattern units per level, the number of creatures in the row and how many are missing at the end. */
const LEVELS: Record<Difficulty, { units: string[]; total: number; blanks: number }> = {
  easy: { units: ["AB"], total: 6, blanks: 1 },
  medium: { units: ["ABB", "AAB", "ABC"], total: 8, blanks: 1 },
  hard: { units: ["ABCB", "AABB"], total: 10, blanks: 2 },
};

/** Sea researchers used when the class list is empty. */
const RESEARCHERS = [
  { name: "דולפין", emoji: "🐬" },
  { name: "צב", emoji: "🐢" },
  { name: "תמנון", emoji: "🐙" },
  { name: "סרטן", emoji: "🦀" },
  { name: "לווייתן", emoji: "🐳" },
  { name: "פינגווין", emoji: "🐧" },
  { name: "ינשוף", emoji: "🦉" },
  { name: "שועל", emoji: "🦊" },
];

const BUTTON_COLOURS = ["btn-sun", "btn-ghost", "btn-candy"];

type Star = { key: string; name: string; emoji: string; kid: Classmate | null };
type Round = { seq: string[]; blanks: number; options: string[][]; star: Star };
type DotState = "todo" | "star" | "done";

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickStars(classmates: Classmate[], n: number): Star[] {
  const base: Star[] =
    classmates.length > 0
      ? pickClassmates(classmates, classmates.length).map((kid) => ({ key: kid.id, name: kid.name, emoji: "🙂", kid }))
      : shuffle(RESEARCHERS).map((c) => ({ key: c.name, name: c.name, emoji: c.emoji, kid: null }));
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

function buildRounds(classmates: Classmate[], difficulty: Difficulty): Round[] {
  const level = LEVELS[difficulty];
  const stars = pickStars(classmates, ROUNDS);
  return stars.map((star, r) => {
    const unit = level.units[(r + Math.floor(Math.random() * level.units.length)) % level.units.length];
    const cast = shuffle(CREATURES);
    const symbols: Record<string, string> = { A: cast[0], B: cast[1], C: cast[2] };
    const used = Array.from(new Set(unit.split(""))).map((s) => symbols[s]);
    const spare = cast.slice(3);
    const seq = Array.from({ length: level.total }, (_, i) => symbols[unit[i % unit.length]]);
    const options = Array.from({ length: level.blanks }, (_, b) => {
      const answer = seq[level.total - level.blanks + b];
      const others = [...shuffle(used.filter((c) => c !== answer)), ...shuffle(spare)].slice(0, 2);
      return shuffle([answer, ...others]);
    });
    return { seq, blanks: level.blanks, options, star };
  });
}

/** setTimeout that is always cleared on unmount. */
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

function Face({ star, size }: { star: Star; size: number }) {
  if (star.kid) return <KidFace kid={star.kid} size={size} />;
  return (
    <span className="leading-none" style={{ fontSize: size * 0.78 }}>
      {star.emoji}
    </span>
  );
}

export default function FishPatternsGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const missedRef = useRef(false);
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const total = round.seq.length;
  const firstBlank = total - round.blanks;
  const solved = step >= round.blanks;
  const options = round.options[Math.min(step, round.blanks - 1)];
  const answer = round.seq[firstBlank + Math.min(step, round.blanks - 1)];

  const choose = (value: string, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (solved || finished.current || wrong.includes(value)) return;

    if (value !== answer) {
      sound("bad");
      shake(e.currentTarget);
      missedRef.current = true;
      setWrong((w) => [...w, value]);
      return;
    }

    const nextStep = step + 1;
    setStep(nextStep);
    setWrong([]);

    if (nextStep < round.blanks) {
      sound("pop");
      return;
    }

    const firstTry = !missedRef.current;
    if (firstTry) scoreRef.current += 1;
    sound("good");
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: ROUNDS });
      }, 1400);
    } else {
      later(() => {
        missedRef.current = false;
        setIndex(index + 1);
        setStep(0);
        setWrong([]);
      }, 1400);
    }
  };

  const speech = solved ? "יופי! מצאנו! 🎉" : wrong.length > 0 ? "כמעט! נסו שוב 💪" : step > 0 ? "ומה בא עכשיו?" : "מה בא אחרי?";
  const cellText = total <= 6 ? "text-4xl" : total <= 8 ? "text-3xl" : "text-2xl";
  const cellHeight = total <= 6 ? "h-14" : total <= 8 ? "h-12" : "h-11";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" aria-label={`דוגמה ${index + 1} מתוך ${ROUNDS}`}>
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

      {/* the sea */}
      <div
        className="relative flex w-full flex-col gap-4 overflow-hidden rounded-3xl border-4 border-white px-2 pb-5 pt-3 shadow-pop"
        style={{ background: "linear-gradient(180deg, #a8e4ff 0%, #35b8ff 55%, #1a7fd6 100%)" }}
      >
        <span className="pointer-events-none absolute bottom-0 left-2 text-2xl opacity-80">🌿</span>
        <span className="pointer-events-none absolute bottom-0 right-2 text-2xl opacity-80">🪸</span>
        <span className="pointer-events-none absolute left-6 top-3 text-lg opacity-70">🫧</span>

        {/* the classmate researcher */}
        <div key={`who-${index}`} className="animate-pop flex items-center justify-center gap-3 px-1">
          <div className="flex min-w-0 flex-col items-center gap-1">
            <div
              className={`flex h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-100 shadow-pop ${
                solved ? "animate-grape" : "animate-float"
              }`}
            >
              <Face star={round.star} size={72} />
            </div>
            <span className="chip max-w-[150px] truncate text-base text-grape-800">🔍 {round.star.name}</span>
          </div>
          <div
            className="relative rounded-3xl bg-white px-4 py-3 text-center font-display text-xl font-bold text-grape-800 shadow-pop"
            aria-live="polite"
          >
            {speech}
          </div>
        </div>

        {/* the pattern — reads from right to left */}
        <div key={`row-${index}`} className="flex w-full items-center justify-center gap-0.5 rounded-2xl bg-white/35 px-1 py-2">
          {round.seq.map((creature, i) => {
            const blank = i >= firstBlank;
            const filledIn = blank && i - firstBlank < step;
            const current = blank && i - firstBlank === step;
            return (
              <span
                key={i}
                className={`flex ${cellHeight} min-w-0 flex-1 items-center justify-center rounded-xl leading-none ${cellText} ${
                  !blank
                    ? ""
                    : filledIn
                      ? "animate-pop bg-green-100 ring-2 ring-leaf"
                      : current
                        ? "animate-wiggle bg-white font-display font-bold text-candy ring-2 ring-candy"
                        : "bg-white/70 font-display font-bold text-grape-300"
                }`}
                style={{ maxWidth: 56 }}
              >
                {blank && !filledIn ? "?" : creature}
              </span>
            );
          })}
        </div>
      </div>

      {/* answers */}
      <div className="grid w-full grid-cols-3 gap-3" dir="ltr">
        {options.map((value, i) => {
          const isWrong = wrong.includes(value);
          return (
            <button
              key={`${index}-${step}-${value}`}
              type="button"
              disabled={isWrong || solved}
              onClick={(e) => choose(value, e)}
              aria-label={`תשובה ${value}`}
              className={`btn3d ${BUTTON_COLOURS[i]} h-20 px-0 text-5xl`}
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}

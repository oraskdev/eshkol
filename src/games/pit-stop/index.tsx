"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const CARS = 4;
const STEP_COUNT: Record<Difficulty, number> = { easy: 3, medium: 4, hard: 5 };
const RECIPE_MS = 4000;
const PEEK_MS = 3000;

const STEPS = [
  { emoji: "⛽", label: "מתדלקים" },
  { emoji: "🛞", label: "מחליפים גלגל" },
  { emoji: "🧽", label: "מנקים שמשה" },
  { emoji: "🔧", label: "מהדקים ברגים" },
  { emoji: "🏁", label: "יוצאים לדרך" },
];
const GO_STEP = 4;
const CAR_EMOJI = ["🏎️", "🚗", "🚙", "🚕"];

/** A character of the game: a real classmate, or a friendly animal when the class list is empty. */
type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { emoji: "🦊", name: "שועלי" },
  { emoji: "🐻", name: "דובי" },
  { emoji: "🐰", name: "ארנבי" },
  { emoji: "🐼", name: "פנדי" },
  { emoji: "🦁", name: "אריה" },
  { emoji: "🐸", name: "צפרדי" },
];

type Car = { driver: Star; emoji: string; order: number[]; cards: number[] };
type DotState = "todo" | "star" | "done";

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

function buildCars(difficulty: Difficulty, classmates: Classmate[]): Car[] {
  const n = STEP_COUNT[difficulty];
  const drivers = pickStars(classmates, CARS);
  const emojis = shuffle(CAR_EMOJI);
  return drivers.map((driver, i) => {
    // the car always drives off last; the other steps change from car to car
    const order = [...shuffle([0, 1, 2, 3]).slice(0, n - 1), GO_STEP];
    let cards = shuffle(order);
    for (let tries = 0; tries < 10 && cards.every((s, k) => s === order[k]); tries++) cards = shuffle(order);
    return { driver, emoji: emojis[i % emojis.length], order, cards };
  });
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

function wiggle(el: HTMLElement) {
  if (typeof el.animate !== "function") return;
  el.animate(
    [
      { transform: "rotate(0deg)" },
      { transform: "rotate(-6deg)" },
      { transform: "rotate(6deg)" },
      { transform: "rotate(-3deg)" },
      { transform: "rotate(0deg)" },
    ],
    { duration: 340, easing: "ease-in-out" },
  );
}

export default function PitStopGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [cars] = useState<Car[]>(() => buildCars(difficulty, classmates));
  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState(0);
  const [missesHere, setMissesHere] = useState(0);
  const [showRecipe, setShowRecipe] = useState(true);
  const [driving, setDriving] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: CARS }, () => "todo" as DotState));
  const carMisses = useRef(0);
  const toughCars = useRef(0);
  const finished = useRef(false);
  const peekToken = useRef(0);
  const later = useTimers();

  const car = cars[index];
  const n = car.order.length;
  const recipeAlwaysOn = difficulty === "easy";
  const recipeVisible = recipeAlwaysOn || showRecipe || driving;

  // medium / hard: the recipe hides a few seconds after each car arrives
  useEffect(() => {
    if (recipeAlwaysOn) return;
    const id = window.setTimeout(() => setShowRecipe(false), RECIPE_MS);
    return () => window.clearTimeout(id);
  }, [index, recipeAlwaysOn]);

  const peek = () => {
    if (driving || finished.current) return;
    sound("tap");
    setShowRecipe(true);
    const token = ++peekToken.current;
    later(() => {
      if (peekToken.current === token) setShowRecipe(false);
    }, PEEK_MS);
  };

  const tapCard = (step: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (driving || finished.current) return;
    if (car.order.indexOf(step) < pos) return;

    if (step !== car.order[pos]) {
      sound("bad");
      wiggle(e.currentTarget);
      carMisses.current += 1;
      setMissesHere((m) => m + 1);
      return;
    }

    setMissesHere(0);
    const nextPos = pos + 1;
    setPos(nextPos);
    if (nextPos < n) {
      sound("pop");
      return;
    }

    // car is fixed — the driver waves and drives off
    sound("good");
    const smooth = carMisses.current <= 2;
    if (!smooth) toughCars.current += 1;
    setDots((d) => d.map((s, i) => (i === index ? (smooth ? "star" : "done") : s)));
    setDriving(true);

    if (index === CARS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: Math.max(2, CARS - toughCars.current), maxScore: CARS });
      }, 1900);
    } else {
      later(() => {
        carMisses.current = 0;
        peekToken.current += 1;
        setIndex(index + 1);
        setPos(0);
        setMissesHere(0);
        setShowRecipe(true);
        setDriving(false);
      }, 1900);
    }
  };

  const bubble = driving
    ? `תודה${me ? `, ${me.name}` : ""}! 👋`
    : pos === 0
      ? "אוי, נעצרתי! עוזרים לי?"
      : "יופי! מה עכשיו?";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* progress: one dot per car */}
      <div className="flex items-center justify-center gap-2" dir="ltr" aria-label={`מכונית ${index + 1} מתוך ${CARS}`}>
        {dots.map((state, i) => (
          <span
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-base transition-all duration-300 ${
              state === "star"
                ? "bg-sun shadow-pop"
                : state === "done"
                  ? "bg-leaf shadow-pop"
                  : i === index
                    ? "scale-110 bg-white ring-4 ring-grape-400"
                    : "bg-grape-100"
            }`}
          >
            {state === "star" ? "⭐" : state === "done" ? "✓" : "🚗"}
          </span>
        ))}
      </div>

      {/* the driver and the car */}
      <div className="relative w-full overflow-hidden rounded-3xl border-2 border-white shadow-pop" style={{ background: "linear-gradient(180deg, #cfeeff 0%, #e9f7ff 55%, #8a8fa3 55%, #6b7085 100%)" }}>
        <div className="absolute inset-x-0 bottom-3 h-1" style={{ background: "repeating-linear-gradient(90deg, #fff 0 18px, transparent 18px 34px)" }} />
        <div
          key={index}
          className="flex items-end justify-center gap-2 px-3 pt-2 pb-4"
          style={{
            transform: driving ? "translateX(-130%)" : "translateX(0)",
            transition: driving ? "transform 1100ms cubic-bezier(0.5, 0, 0.9, 0.6) 600ms" : "none",
          }}
        >
          <div className="animate-pop flex items-end gap-1">
            <div className={`flex flex-col items-center ${driving ? "animate-grape" : ""}`}>
              <StarFace star={car.driver} size={60} />
              <span className="chip mt-0.5 !px-2 !py-0 text-grape-800">{car.driver.name}</span>
            </div>
            <span className={`text-6xl leading-none ${driving ? "" : "animate-wiggle"}`}>{car.emoji}</span>
            {!driving && <span className="animate-float self-start text-2xl">💨</span>}
          </div>
          <div className="card3d mb-2 max-w-[150px] !rounded-2xl px-3 py-1.5 text-center font-display text-base font-semibold leading-tight text-grape-800" aria-live="polite">
            {bubble}
          </div>
        </div>
      </div>

      {/* the recipe: the right order */}
      <div className="flex min-h-[52px] w-full items-center justify-center gap-1 rounded-2xl bg-white/80 px-2 py-1">
        {recipeVisible ? (
          <>
            <span className="ms-1 me-1 text-sm font-bold text-grape-700">הסדר:</span>
            {car.order.map((step, i) => (
              <span key={step} className="flex items-center gap-1">
                {i > 0 && <span className="text-grape-300">←</span>}
                <span
                  className={`relative flex items-center justify-center rounded-xl ${n >= 5 ? "h-9 w-9 text-xl" : "h-11 w-11 text-2xl"} ${
                    i < pos ? "bg-leaf/25" : i === pos && !driving ? "bg-sun/50 ring-2 ring-sun" : "bg-grape-50"
                  }`}
                >
                  {STEPS[step].emoji}
                  <span dir="ltr" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-grape-500 text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                </span>
              </span>
            ))}
          </>
        ) : (
          <button type="button" onClick={peek} className="btn3d btn-ghost btn-sm min-h-11">
            👀 להציץ בסדר
          </button>
        )}
      </div>

      {/* numbered targets */}
      <div className="flex w-full items-center justify-center gap-1.5">
        {car.order.map((step, i) => (
          <span
            key={`${index}-${i}`}
            className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-2xl ${
              i < pos ? "border-leaf bg-white shadow-pop" : i === pos ? "border-dashed border-grape-500 bg-white" : "border-dashed border-grape-200 bg-white/50"
            }`}
          >
            {i < pos ? (
              <span className="animate-pop">{STEPS[step].emoji}</span>
            ) : (
              <span dir="ltr" className="font-display text-xl font-bold text-grape-300">
                {i + 1}
              </span>
            )}
          </span>
        ))}
      </div>

      {/* step cards */}
      <div className={`grid w-full gap-2 ${n === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
        {car.cards.map((step) => {
          const used = car.order.indexOf(step) < pos;
          const hint = !used && !driving && missesHere >= 2 && step === car.order[pos];
          return (
            <button
              key={`${index}-${step}`}
              type="button"
              disabled={used || driving}
              onClick={(e) => tapCard(step, e)}
              className={`btn3d btn-ghost h-[76px] flex-col !gap-0 px-1 ${used ? "!opacity-35" : ""} ${hint ? "animate-grape ring-4 ring-sun" : ""}`}
            >
              <span className="text-3xl leading-none">{used ? "✅" : STEPS[step].emoji}</span>
              <span className="text-sm leading-tight font-bold">{STEPS[step].label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

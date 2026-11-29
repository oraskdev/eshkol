"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 10;

type Category = { label: string; bg: string; items: string[] };

const COLOUR_PLANETS: Category[] = [
  { label: "אדום", bg: "radial-gradient(circle at 32% 28%, #ff9a9a, #e11d48 70%)", items: ["🍎", "🍓", "🍒", "❤️", "🌹", "🚒", "🍅"] },
  { label: "כחול", bg: "radial-gradient(circle at 32% 28%, #9ad8ff, #1d6fe1 70%)", items: ["💙", "🫐", "🐳", "💧", "🧢", "👖", "🦋"] },
  { label: "צהוב", bg: "radial-gradient(circle at 32% 28%, #fff3a6, #f0a800 70%)", items: ["🍌", "🌟", "🍋", "🐥", "🌻", "🧀", "💛"] },
  { label: "ירוק", bg: "radial-gradient(circle at 32% 28%, #b6f5c4, #16a34a 70%)", items: ["🐸", "🥒", "🍀", "🥦", "🐢", "🌵", "💚"] },
];

const KIND_PLANETS: Category[] = [
  { label: "חיות", bg: "radial-gradient(circle at 32% 28%, #ffd9a6, #ff8a3d 70%)", items: ["🐶", "🐱", "🐰", "🦁", "🐘", "🐵", "🐷", "🐮"] },
  { label: "פירות", bg: "radial-gradient(circle at 32% 28%, #ffc0dc, #f43f8e 70%)", items: ["🍎", "🍌", "🍇", "🍓", "🍉", "🍊", "🍐", "🍒"] },
  { label: "כלי רכב", bg: "radial-gradient(circle at 32% 28%, #a8e4ff, #1a9af0 70%)", items: ["🚗", "🚌", "🚲", "🚂", "✈️", "🚁", "🚜", "⛵"] },
];

const NUMBER_PLANETS: Category[] = [
  { label: "קטן מ-5", bg: "radial-gradient(circle at 32% 28%, #b6f5c4, #16a34a 70%)", items: ["0", "1", "2", "3", "4"] },
  { label: "5 ומעלה", bg: "radial-gradient(circle at 32% 28%, #d6c2ff, #7c3aed 70%)", items: ["5", "6", "7", "8", "9", "10"] },
];

/** Friendly space crew used when the class list is empty. */
const CREW = [
  { name: "אריה", emoji: "🦁" },
  { name: "דובי", emoji: "🐻" },
  { name: "ארנב", emoji: "🐰" },
  { name: "פנדה", emoji: "🐼" },
  { name: "שועל", emoji: "🦊" },
  { name: "קופי", emoji: "🐵" },
  { name: "נמר", emoji: "🐯" },
  { name: "צפרדע", emoji: "🐸" },
  { name: "ינשוף", emoji: "🦉" },
  { name: "פינגווין", emoji: "🐧" },
];

const SPACE_STARS = [
  { top: "8%", left: "10%", size: 5 },
  { top: "18%", left: "78%", size: 7 },
  { top: "34%", left: "6%", size: 4 },
  { top: "12%", left: "45%", size: 4 },
  { top: "62%", left: "90%", size: 6 },
  { top: "74%", left: "12%", size: 6 },
  { top: "48%", left: "70%", size: 4 },
  { top: "86%", left: "55%", size: 5 },
  { top: "28%", left: "92%", size: 4 },
];

type Star = { key: string; name: string; emoji: string; kid: Classmate | null };
type Item = { show: string; planet: number; star: Star };
type Setup = { planets: Category[]; items: Item[]; digits: boolean };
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
      : shuffle(CREW).map((c) => ({ key: c.name, name: c.name, emoji: c.emoji, kid: null }));
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

function buildSetup(classmates: Classmate[], difficulty: Difficulty): Setup {
  const planets =
    difficulty === "easy" ? shuffle(COLOUR_PLANETS).slice(0, 2) : difficulty === "medium" ? shuffle(KIND_PLANETS) : NUMBER_PLANETS;
  const pools = planets.map((p) => shuffle(p.items));
  const stars = pickStars(classmates, ROUNDS);
  const raw: { show: string; planet: number }[] = [];
  for (let i = 0; i < ROUNDS; i++) {
    const planet = i % planets.length;
    const pool = pools[planet];
    raw.push({ show: pool[Math.floor(i / planets.length) % pool.length], planet });
  }
  const items = shuffle(raw).map((r, i) => ({ ...r, star: stars[i] }));
  return { planets, items, digits: difficulty === "hard" };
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

export default function PlanetSortGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [setup] = useState<Setup>(() => buildSetup(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [flying, setFlying] = useState<number | null>(null);
  const [landed, setLanded] = useState<Star[][]>(() => setup.planets.map(() => []));
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const { planets, items, digits } = setup;
  const item = items[index];
  const count = planets.length;

  const choose = (planet: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (flying !== null || finished.current || wrong.includes(planet)) return;

    if (planet !== item.planet) {
      sound("bad");
      shake(e.currentTarget);
      setWrong((w) => [...w, planet]);
      return;
    }

    const firstTry = wrong.length === 0;
    if (firstTry) scoreRef.current += 1;
    sound("good");
    setFlying(planet);
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));

    const last = index === ROUNDS - 1;
    if (last) finished.current = true;
    later(() => {
      sound("pop");
      setLanded((l) => l.map((list, i) => (i === planet ? [...list, item.star] : list)));
      if (last) return;
      setIndex(index + 1);
      setWrong([]);
      setFlying(null);
    }, 1100);
    if (last) {
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: ROUNDS });
      }, 2000);
    }
  };

  // RTL grid: planet 0 is the right-most one
  const flyX = flying === null ? 0 : (0.5 - (flying + 0.5) / count) * 100;
  const message = flying !== null ? "תודה! נחתנו 💫" : wrong.length > 0 ? "כמעט! נסו כוכב אחר 💪" : `לאן טסים עם ${item.star.name}?`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-1" aria-label={`אסטרונאוט ${index + 1} מתוך ${ROUNDS}`}>
        {dots.map((state, i) => (
          <span
            key={i}
            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs transition-all duration-300 ${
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

      {/* space */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-4 border-white px-2 pb-3 pt-3 shadow-pop"
        style={{ background: "linear-gradient(180deg, #160a33 0%, #261052 55%, #3a157a 100%)" }}
      >
        {SPACE_STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/70"
            style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          />
        ))}

        {/* the astronaut and the item */}
        <div className="relative h-[168px] w-full">
          <div
            key={index}
            className="absolute inset-0"
            style={{
              transform: flying === null ? "translate(0, 0) scale(1)" : `translate(${flyX}%, 190px) scale(0.2)`,
              opacity: flying === null ? 1 : 0,
              transition: flying === null ? "none" : "transform 1s cubic-bezier(0.5, 0, 0.8, 0.5), opacity 1s ease-in",
            }}
          >
            <div className="animate-pop flex h-full items-center justify-center gap-3">
              <div className="animate-float flex min-w-0 flex-col items-center gap-1">
                <div
                  className="relative flex h-[104px] w-[104px] items-center justify-center rounded-full border-[6px] border-white shadow-pop"
                  style={{ background: "radial-gradient(circle at 30% 25%, #e8f7ff, #8ed8ff 75%)" }}
                >
                  <Face star={item.star} size={78} />
                  <span className="absolute left-3 top-2 h-4 w-7 -rotate-[30deg] rounded-full bg-white/70" />
                </div>
                <span className="chip max-w-[140px] truncate text-base text-grape-800">🧑‍🚀 {item.star.name}</span>
              </div>
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border-4 border-sun bg-white shadow-pop">
                {digits ? (
                  <span dir="ltr" className="font-display text-6xl font-bold text-grape-700">
                    {item.show}
                  </span>
                ) : (
                  <span className="text-6xl leading-none">{item.show}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="relative min-h-7 truncate px-1 text-center font-display text-lg font-semibold text-white" aria-live="polite">
          {message}
        </p>

        {/* planets */}
        <div className={`relative mt-2 grid gap-2 ${count === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {planets.map((planet, p) => (
            <div key={planet.label} className="flex flex-col items-center gap-1">
              <button
                type="button"
                disabled={wrong.includes(p) || (flying !== null && flying !== p)}
                onClick={(e) => choose(p, e)}
                className={`flex aspect-square w-full max-w-[112px] cursor-pointer items-center justify-center rounded-full border-4 p-1 text-center font-display font-bold leading-tight text-white shadow-pop outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-sun active:scale-95 disabled:cursor-default ${
                  count === 3 ? "text-lg" : "text-xl"
                } ${flying === p ? "scale-110 border-sun" : "border-white/80"} ${wrong.includes(p) ? "opacity-40" : ""}`}
                style={{ background: planet.bg, textShadow: "0 2px 0 rgb(0 0 0 / 0.3)" }}
              >
                {planet.label}
              </button>
              <div className="flex h-7 items-center justify-center" dir="ltr">
                {landed[p].slice(-4).map((star, i) => (
                  <span
                    key={`${star.key}-${i}`}
                    className="animate-pop -mx-0.5 flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-sky-100"
                  >
                    <Face star={star} size={22} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

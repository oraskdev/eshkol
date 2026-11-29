"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const SETS = 3;
const DIVERS = 4;
const MIN_SCORE = 1;
const MAX_WRONG = 2;

/** Sea friends used when the class list is empty. */
const SEA_FRIENDS = [
  { name: "דולפין", emoji: "🐬" },
  { name: "צב", emoji: "🐢" },
  { name: "תמנון", emoji: "🐙" },
  { name: "סרטן", emoji: "🦀" },
  { name: "לווייתן", emoji: "🐳" },
  { name: "כלב ים", emoji: "🦭" },
  { name: "פינגווין", emoji: "🐧" },
  { name: "דגיג", emoji: "🐠" },
];

type Star = { key: string; name: string; emoji: string; kid: Classmate | null };
type Bubble = { value: number; x: number; y: number; delay: number };
type SetDef = { order: number[]; bubbles: Bubble[]; hint: string; divers: Star[] };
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
      : shuffle(SEA_FRIENDS).map((c) => ({ key: c.name, name: c.name, emoji: c.emoji, kid: null }));
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

function makeOrder(difficulty: Difficulty): { order: number[]; hint: string } {
  if (difficulty === "easy") {
    return { order: [1, 2, 3, 4, 5, 6], hint: "פוצצו מהקטן אל הגדול ⬆️" };
  }
  if (difficulty === "medium") {
    return { order: Array.from({ length: 10 }, (_, i) => i + 1), hint: "פוצצו מהקטן אל הגדול ⬆️" };
  }
  if (Math.random() < 0.5) {
    return { order: Array.from({ length: 10 }, (_, i) => (i + 1) * 2), hint: "קופצים בשתיים, מהקטן אל הגדול ⬆️" };
  }
  return { order: Array.from({ length: 10 }, (_, i) => 10 - i), hint: "הפעם מהגדול אל הקטן ⬇️" };
}

function buildSets(classmates: Classmate[], difficulty: Difficulty): SetDef[] {
  const stars = pickStars(classmates, SETS * DIVERS);
  return Array.from({ length: SETS }, (_, s) => {
    const { order, hint } = makeOrder(difficulty);
    const cols = order.length <= 6 ? 3 : 4;
    const rows = Math.ceil(order.length / cols);
    const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, order.length);
    const bubbles = order.map((value, i) => {
      const col = cells[i] % cols;
      const row = Math.floor(cells[i] / cols);
      return {
        value,
        x: ((col + 0.5) / cols) * 100 + (Math.random() * 4 - 2),
        y: ((row + 0.5) / rows) * 100 + (Math.random() * 4 - 2),
        delay: Math.random() * -4,
      };
    });
    return { order, hint, bubbles, divers: stars.slice(s * DIVERS, s * DIVERS + DIVERS) };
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

function wobble(el: HTMLElement) {
  if (typeof el.animate !== "function") return;
  el.animate(
    [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(-10deg) scale(1.06)" },
      { transform: "rotate(10deg) scale(1.06)" },
      { transform: "rotate(-6deg) scale(1)" },
      { transform: "rotate(0deg) scale(1)" },
    ],
    { duration: 420, easing: "ease-in-out" },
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

export default function BubblePopGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [sets] = useState<SetDef[]>(() => buildSets(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [popped, setPopped] = useState(0);
  const [missStreak, setMissStreak] = useState(0);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: SETS }, () => "todo" as DotState));
  const wrongRef = useRef(0);
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const set = sets[index];
  const total = set.order.length;
  const allDone = popped === total;
  const next = allDone ? null : set.order[popped];
  const big = total <= 6;
  const size = big ? 84 : 66;

  const tap = (value: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (allDone || finished.current) return;

    if (value !== next) {
      sound("bad");
      wobble(e.currentTarget);
      wrongRef.current += 1;
      setMissStreak((m) => m + 1);
      return;
    }

    const nextPopped = popped + 1;
    setPopped(nextPopped);
    setMissStreak(0);

    if (nextPopped < total) {
      sound("pop");
      return;
    }

    // the whole set is popped — the divers cheer
    const clean = wrongRef.current <= MAX_WRONG;
    if (clean) scoreRef.current += 1;
    sound("good");
    setDots((d) => d.map((s, i) => (i === index ? (clean ? "star" : "done") : s)));

    if (index === SETS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: Math.min(SETS, Math.max(MIN_SCORE, scoreRef.current)), maxScore: SETS });
      }, 1900);
    } else {
      later(() => {
        wrongRef.current = 0;
        setIndex(index + 1);
        setPopped(0);
        setMissStreak(0);
      }, 1900);
    }
  };

  const clapper = popped > 0 && !allDone ? (popped - 1) % DIVERS : -1;
  const message = allDone ? (me ? `כל הכבוד, ${me.name}! 🎉` : "כל הכבוד! 🎉") : set.hint;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* HUD */}
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-2" aria-label={`סיבוב ${index + 1} מתוך ${SETS}`}>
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
        <span className="chip text-base text-grape-700">
          🫧{" "}
          <span dir="ltr">
            {popped}/{total}
          </span>
        </span>
      </div>

      <p className="min-h-7 text-center font-display text-lg font-semibold text-grape-700" aria-live="polite">
        {message}
      </p>

      {/* the sea */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-4 border-white shadow-pop"
        style={{ background: "linear-gradient(180deg, #8ed8ff 0%, #35b8ff 45%, #1667c7 100%)" }}
      >
        <span className="pointer-events-none absolute bottom-[92px] left-2 text-3xl opacity-80">🪸</span>
        <span className="pointer-events-none absolute bottom-[92px] right-3 text-3xl opacity-80">🌿</span>

        <div key={index} className="relative h-[280px] w-full" dir="ltr">
          {set.bubbles.map((b) => {
            const pos = set.order.indexOf(b.value);
            const gone = pos < popped;
            const hinted = !gone && b.value === next && missStreak >= 2;
            return (
              <div
                key={b.value}
                className="absolute"
                style={{ left: `${b.x}%`, top: `${b.y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
              >
                <div className="animate-float h-full w-full" style={{ animationDelay: `${b.delay}s` }}>
                  <button
                    type="button"
                    disabled={gone}
                    onClick={(e) => tap(b.value, e)}
                    aria-label={`בועה ${b.value}`}
                    className={`flex h-full w-full cursor-pointer items-center justify-center rounded-full border-[3px] font-display font-bold text-grape-900 outline-none transition-all duration-300 focus-visible:ring-4 focus-visible:ring-sun ${
                      big ? "text-4xl" : "text-3xl"
                    } ${gone ? "pointer-events-none scale-150 opacity-0" : "opacity-100"} ${
                      hinted ? "border-sun ring-4 ring-sun" : "border-white/90"
                    }`}
                    style={{
                      background:
                        "radial-gradient(circle at 30% 26%, rgb(255 255 255 / 0.95) 0 12%, rgb(255 255 255 / 0.55) 30%, rgb(214 240 255 / 0.5) 70%, rgb(255 255 255 / 0.75) 100%)",
                      boxShadow: "inset -4px -6px 10px rgb(22 103 199 / 0.25), 0 4px 10px rgb(11 60 120 / 0.25)",
                    }}
                  >
                    {b.value}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* classmate divers */}
        <div className="grid grid-cols-4 gap-1 bg-gradient-to-b from-transparent to-[#0b3c78]/60 px-1 pb-2 pt-1">
          {set.divers.map((star, i) => {
            const happy = allDone || clapper === i;
            return (
              <div key={`${index}-${i}`} className="flex min-w-0 flex-col items-center">
                <div className={`relative ${happy ? "animate-grape" : ""}`}>
                  <div className="flex h-[52px] w-[52px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-sky-100">
                    <Face star={star} size={44} />
                  </div>
                  <span className="absolute -bottom-1 -left-2 text-xl leading-none">🤿</span>
                  {happy && (
                    <span key={popped} className="animate-pop absolute -right-3 -top-2 text-2xl leading-none">
                      {allDone ? "🎉" : "👏"}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 w-full truncate text-center text-sm font-bold text-white">{star.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

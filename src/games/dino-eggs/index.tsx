"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 5;
const EGG_COUNT: Record<Difficulty, number> = { easy: 3, medium: 4, hard: 5 };
/** egg widths in px, by rank (smallest first) */
const EGG_SIZES: Record<number, number[]> = {
  3: [30, 46, 64],
  4: [28, 40, 52, 64],
  5: [26, 35, 44, 54, 64],
};
const EGG_COLOURS = [
  { a: "#fff3c4", b: "#ffc531", spot: "#ff8a3d" },
  { a: "#d9f7ff", b: "#35b8ff", spot: "#6525d3" },
  { a: "#e3ffe9", b: "#2fcf6f", spot: "#0e7a39" },
  { a: "#ffe0ef", b: "#ff5fa2", spot: "#b01560" },
  { a: "#efe6ff", b: "#9b66fb", spot: "#4f1ba8" },
];
const BABIES = ["🦕", "🦖"];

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

type Round = { eggs: number[]; asc: boolean; keeper: Star; colour: number; baby: string };
type DotState = "todo" | "star" | "done";
type Stage = "play" | "crack" | "hatched";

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
  const n = EGG_COUNT[difficulty];
  const keepers = pickStars(classmates, ROUNDS);
  const colours = shuffle(EGG_COLOURS.map((_, i) => i));
  const startAsc = Math.random() < 0.5;
  const ranks = Array.from({ length: n }, (_, i) => i);
  const isSorted = (list: number[]) => list.every((r, i) => r === i) || list.every((r, i) => r === n - 1 - i);
  return keepers.map((keeper, i) => {
    let eggs = shuffle(ranks);
    for (let tries = 0; tries < 10 && isSorted(eggs); tries++) eggs = shuffle(ranks);
    return {
      eggs,
      asc: difficulty === "easy" ? true : (i % 2 === 0) === startAsc,
      keeper,
      colour: colours[i % colours.length],
      baby: BABIES[i % BABIES.length],
    };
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
      { transform: "rotate(-9deg)" },
      { transform: "rotate(9deg)" },
      { transform: "rotate(-5deg)" },
      { transform: "rotate(0deg)" },
    ],
    { duration: 360, easing: "ease-in-out" },
  );
}

/** A speckled egg drawn with CSS so the sizes are crisp and easy to compare. */
function Egg({ width, colour }: { width: number; colour: number }) {
  const c = EGG_COLOURS[colour];
  return (
    <span
      className="relative block"
      style={{
        width,
        height: width * 1.28,
        borderRadius: "50% 50% 50% 50% / 62% 62% 38% 38%",
        background: `radial-gradient(circle at 35% 28%, #ffffff, ${c.a} 35%, ${c.b} 110%)`,
        boxShadow: "inset -3px -5px 0 rgba(35,25,66,0.12), 0 4px 0 rgba(35,25,66,0.15)",
      }}
    >
      <span className="absolute rounded-full" style={{ left: "22%", top: "48%", width: "20%", height: "15%", background: c.spot, opacity: 0.55 }} />
      <span className="absolute rounded-full" style={{ left: "58%", top: "34%", width: "16%", height: "12%", background: c.spot, opacity: 0.55 }} />
      <span className="absolute rounded-full" style={{ left: "52%", top: "66%", width: "22%", height: "16%", background: c.spot, opacity: 0.55 }} />
    </span>
  );
}

export default function DinoEggsGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(difficulty, classmates));
  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState(0);
  const [missesHere, setMissesHere] = useState(0);
  const [stage, setStage] = useState<Stage>("play");
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const roundMisses = useRef(0);
  const calmRounds = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const n = round.eggs.length;
  const sizes = EGG_SIZES[n];
  /** rank of the egg that belongs at nest position `p` */
  const rankAt = (p: number) => (round.asc ? p : n - 1 - p);
  /** nest position of an egg with this rank */
  const posOf = (rank: number) => (round.asc ? rank : n - 1 - rank);

  const tapEgg = (rank: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (stage !== "play" || finished.current || posOf(rank) < pos) return;

    if (rank !== rankAt(pos)) {
      sound("bad");
      wiggle(e.currentTarget);
      roundMisses.current += 1;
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

    // the row is complete — the eggs hatch
    sound("good");
    const calm = roundMisses.current <= 1;
    if (calm) calmRounds.current += 1;
    setDots((d) => d.map((s, i) => (i === index ? (calm ? "star" : "done") : s)));
    setStage("crack");
    later(() => {
      setStage("hatched");
      sound("pop");
    }, 800);

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: Math.max(2, calmRounds.current), maxScore: ROUNDS });
      }, 2800);
    } else {
      later(() => {
        roundMisses.current = 0;
        setIndex(index + 1);
        setPos(0);
        setMissesHere(0);
        setStage("play");
      }, 2800);
    }
  };

  const bubble =
    stage === "hatched"
      ? `הידד! הם בקעו! תודה${me ? `, ${me.name}` : ""}! 🎉`
      : stage === "crack"
        ? "ששש… הביצים זזות!"
        : round.asc
          ? "מהקטנה לגדולה"
          : "מהגדולה לקטנה";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-2" dir="ltr" aria-label={`סיבוב ${index + 1} מתוך ${ROUNDS}`}>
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
            {state === "star" ? "⭐" : state === "done" ? "✓" : "🥚"}
          </span>
        ))}
      </div>

      {/* the dino keeper and the instruction */}
      <div key={index} className="animate-pop flex w-full items-center gap-3">
        <div className="flex shrink-0 flex-col items-center">
          <div className={stage === "hatched" ? "animate-grape" : "animate-float"}>
            <StarFace star={round.keeper} size={68} />
          </div>
          <span className="chip mt-0.5 max-w-[96px] truncate !px-2 !py-0 text-grape-800">{round.keeper.name}</span>
        </div>
        <div className="card3d min-w-0 flex-1 !rounded-2xl px-3 py-2 text-center" aria-live="polite">
          {stage === "play" && <span className="block text-xs font-semibold text-grape-500">שמים בקן לפי הסדר:</span>}
          <span className="font-display text-xl font-bold leading-tight text-grape-800">{bubble}</span>
          {stage === "play" && (
            <span className="mt-1 flex items-end justify-center gap-2">
              <Egg width={round.asc ? 14 : 26} colour={round.colour} />
              <span className="pb-1 text-lg font-bold text-grape-400">←</span>
              <Egg width={round.asc ? 26 : 14} colour={round.colour} />
            </span>
          )}
        </div>
      </div>

      {/* eggs waiting on the grass */}
      <div
        className="flex h-[108px] w-full items-end justify-around rounded-3xl border-2 border-white px-1 pb-2 shadow-pop"
        style={{ background: "linear-gradient(180deg, #d9f7e3 0%, #a8e9bd 70%, #7fd99b 100%)" }}
      >
        {round.eggs.map((rank) => {
          const used = posOf(rank) < pos;
          const hint = !used && stage === "play" && missesHere >= 2 && rank === rankAt(pos);
          return (
            <button
              key={`${index}-${rank}`}
              type="button"
              aria-label={`ביצה ${rank + 1}`}
              disabled={used || stage !== "play"}
              onClick={(e) => tapEgg(rank, e)}
              className={`flex h-[94px] min-w-[58px] flex-1 cursor-pointer items-end justify-center rounded-2xl pb-1 ${hint ? "bg-sun/50 ring-4 ring-sun" : ""}`}
            >
              {used ? (
                <span className="mb-1 h-2 w-8 rounded-full bg-black/10" />
              ) : (
                <span className={hint ? "animate-grape" : "animate-pop"}>
                  <Egg width={sizes[rank]} colour={round.colour} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* the nest */}
      <div className="w-full rounded-[28px] border-4 border-[#8a5424] px-1 pt-1 pb-2 shadow-pop" style={{ background: "repeating-linear-gradient(115deg, #e0b060 0 8px, #c9963f 8px 16px)" }}>
        <div className="flex h-[94px] items-end justify-around">
          {Array.from({ length: n }, (_, p) => {
            const rank = rankAt(p);
            const filled = p < pos;
            return (
              <span key={`${index}-${p}`} className="flex h-full min-w-[56px] flex-1 items-end justify-center pb-1">
                {!filled ? (
                  <span
                    dir="ltr"
                    className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-bold ${
                      p === pos && stage === "play" ? "bg-white text-grape-600 ring-4 ring-grape-300" : "bg-white/50 text-grape-400"
                    }`}
                  >
                    {p + 1}
                  </span>
                ) : stage === "hatched" ? (
                  <span className="animate-pop leading-none" style={{ fontSize: sizes[rank] * 1.05, animationDelay: `${p * 90}ms` }}>
                    {round.baby}
                  </span>
                ) : (
                  <span className={stage === "crack" ? "animate-wiggle" : "animate-grape"} style={stage === "crack" ? undefined : { animationIterationCount: 1 }}>
                    <Egg width={sizes[rank]} colour={round.colour} />
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

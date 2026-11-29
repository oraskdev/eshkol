"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 8;

const ALPHABET = "אבגדהוזחטיכלמנסעפצקרשת".split("");
const FINALS = "םןץףך".split("");
/** Letters that look alike — used as tricky balloons on the hard level. */
const LOOKALIKES = ["בכפ", "דרך", "חהת", "וזן", "גנ", "סם", "עצץ", "טמ", "יו", "קה", "שע", "לך", "אצ", "ףך"];
const HEBREW = /[א-ת]/g;
const ONLY_HEBREW = /^[א-ת]+$/;

/** Friends used when the class list is empty (or has no Hebrew names). */
const FRIENDS = [
  { name: "אריה", emoji: "🦁" },
  { name: "דובי", emoji: "🐻" },
  { name: "ארנב", emoji: "🐰" },
  { name: "פנדה", emoji: "🐼" },
  { name: "שועל", emoji: "🦊" },
  { name: "קוף", emoji: "🐵" },
  { name: "נמר", emoji: "🐯" },
  { name: "צב", emoji: "🐢" },
  { name: "ינשוף", emoji: "🦉" },
  { name: "חתול", emoji: "🐱" },
  { name: "כלב", emoji: "🐶" },
  { name: "גמל", emoji: "🐪" },
];

const BALLOONS = [
  { a: "#ff8cc0", b: "#f43f8e" },
  { a: "#6fd0ff", b: "#1a9af0" },
  { a: "#ffd866", b: "#ffab1a" },
  { a: "#63e596", b: "#1fb85a" },
  { a: "#b995ff", b: "#7c3aed" },
  { a: "#ffb27a", b: "#ff7a1a" },
];

const PARTICLES = ["✨", "⭐", "🎉", "✨", "💜", "⭐", "🎊", "✨", "💛", "⭐"];

type Star = { key: string; name: string; emoji: string; kid: Classmate | null };
type Kind = "first" | "last" | "count";
type Round = {
  star: Star;
  kind: Kind;
  answer: string;
  options: string[];
  /** index in the name string of the letter the question is about (-1 for counting) */
  mark: number;
  colours: number[];
};
type DotState = "todo" | "star" | "done";

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const lettersOf = (name: string): string[] => name.match(HEBREW) ?? [];

function pickStars(classmates: Classmate[], n: number): Star[] {
  const kids: Star[] = pickClassmates(classmates, classmates.length)
    .filter((kid) => lettersOf(kid.name).length > 0)
    .map((kid) => ({ key: kid.id, name: kid.name.trim(), emoji: "🙂", kid }));
  const base = kids.length > 0 ? kids : shuffle(FRIENDS).map((c) => ({ key: c.name, name: c.name, emoji: c.emoji, kid: null }));
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

function pickKind(star: Star, difficulty: Difficulty): Kind {
  const letters = lettersOf(star.name);
  const canLast = letters.length >= 2;
  const canCount = ONLY_HEBREW.test(star.name) && letters.length >= 2 && letters.length <= 7;
  const r = Math.random();
  if (difficulty === "medium" && canLast && r < 0.4) return "last";
  if (difficulty === "hard") {
    if (canCount && r < 0.3) return "count";
    if (canLast && r < 0.65) return "last";
  }
  return "first";
}

function letterOptions(answer: string, kind: Kind, difficulty: Difficulty, count: number): string[] {
  const pool = (kind === "last" ? [...ALPHABET, ...FINALS] : ALPHABET).filter((l) => l !== answer);
  const tricky =
    difficulty === "hard"
      ? shuffle(
          Array.from(new Set(LOOKALIKES.filter((g) => g.includes(answer)).join("").split(""))).filter((l) => l && l !== answer),
        ).slice(0, 2)
      : [];
  const rest = shuffle(pool.filter((l) => !tricky.includes(l)));
  return shuffle([answer, ...[...tricky, ...rest].slice(0, count - 1)]);
}

function buildRounds(classmates: Classmate[], difficulty: Difficulty): Round[] {
  const count = difficulty === "easy" ? 3 : 4;
  return pickStars(classmates, ROUNDS).map((star) => {
    const letters = lettersOf(star.name);
    const kind = pickKind(star, difficulty);
    const colours = shuffle(BALLOONS.map((_, i) => i)).slice(0, count);

    if (kind === "count") {
      const n = letters.length;
      const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1)).slice(0, count - 1);
      return { star, kind, answer: String(n), options: shuffle([n, ...near]).map(String), mark: -1, colours };
    }

    const answer = kind === "first" ? letters[0] : letters[letters.length - 1];
    const mark = kind === "first" ? star.name.indexOf(answer) : star.name.lastIndexOf(answer);
    return { star, kind, answer, options: letterOptions(answer, kind, difficulty, count), mark, colours };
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

/** A wrong balloon bobs away and comes back. */
function bobAway(el: HTMLElement) {
  if (typeof el.animate !== "function") return;
  el.animate(
    [
      { transform: "translateY(0) rotate(0deg)" },
      { transform: "translateY(-46px) rotate(-8deg)" },
      { transform: "translateY(-30px) rotate(8deg)" },
      { transform: "translateY(0) rotate(0deg)" },
    ],
    { duration: 800, easing: "ease-in-out" },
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

const STYLES = `
@keyframes bl-rise { 0% { transform: translateY(150px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
@keyframes bl-burst { 0% { transform: translate(0, 0) scale(0.4); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.1); opacity: 0; } }
`;

export default function BalloonLettersGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const name = round.star.name;

  const choose = (value: string, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (solved || finished.current) return;

    if (value !== round.answer) {
      sound("bad");
      bobAway(e.currentTarget);
      if (!wrong.includes(value)) setWrong((w) => [...w, value]);
      return;
    }

    const firstTry = wrong.length === 0;
    if (firstTry) scoreRef.current += 1;
    sound("pop");
    setSolved(true);
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));
    later(() => sound("good"), 180);

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: ROUNDS });
      }, 1500);
    } else {
      later(() => {
        setIndex(index + 1);
        setWrong([]);
        setSolved(false);
      }, 1500);
    }
  };

  const question =
    round.kind === "first"
      ? `באיזו אות מתחיל השם ${name}?`
      : round.kind === "last"
        ? `באיזו אות נגמר השם ${name}?`
        : `כמה אותיות יש בשם ${name}?`;
  const message = solved ? "כל הכבוד! 🎉" : wrong.length > 0 ? "כמעט! נסו בלון אחר 💪" : question;
  const nameSize = name.length <= 5 ? "text-5xl" : name.length <= 8 ? "text-4xl" : "text-3xl";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      <style>{STYLES}</style>

      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" aria-label={`שאלה ${index + 1} מתוך ${ROUNDS}`}>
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

      {/* the classmate and the name */}
      <div key={`who-${index}`} className="card3d animate-pop flex w-full flex-col items-center gap-1 px-3 py-3">
        <div className="relative">
          <div
            className={`flex h-[104px] w-[104px] items-center justify-center overflow-hidden rounded-full border-4 border-grape-200 bg-grape-50 ${
              solved ? "animate-grape" : "animate-float"
            }`}
          >
            <Face star={round.star} size={92} />
          </div>
          {solved && <span className="animate-pop absolute -left-4 -top-1 text-3xl leading-none">🙌</span>}
        </div>
        <div className={`max-w-full break-words text-center font-display font-bold leading-tight text-grape-800 ${nameSize}`}>
          {name.split("").map((ch, i) => (
            <span key={i} className={solved && i === round.mark ? "inline-block animate-pop text-candy" : undefined}>
              {ch}
            </span>
          ))}
          {solved && round.kind === "count" && (
            <span
              dir="ltr"
              className="ms-3 inline-flex h-12 w-12 animate-pop items-center justify-center rounded-full bg-candy align-middle text-3xl text-white"
            >
              {round.answer}
            </span>
          )}
        </div>
      </div>

      <p className="min-h-14 px-1 text-center font-display text-xl font-semibold leading-7 text-grape-700" aria-live="polite">
        {message}
      </p>

      {/* balloons */}
      <div key={`balloons-${index}`} className="flex w-full items-start justify-center gap-2" dir="ltr">
        {round.options.map((value, i) => {
          const colour = BALLOONS[round.colours[i]];
          const isRight = solved && value === round.answer;
          const tried = wrong.includes(value);
          return (
            <div
              key={value}
              className="relative flex min-w-0 flex-1 flex-col items-center"
              style={{ maxWidth: 80, animation: `bl-rise 0.7s cubic-bezier(0.2, 1.2, 0.4, 1) ${i * 0.09}s both` }}
            >
              <div className="animate-float flex w-full flex-col items-center" style={{ animationDelay: `${i * -0.9}s` }}>
                <button
                  type="button"
                  disabled={solved}
                  onClick={(e) => choose(value, e)}
                  aria-label={round.kind === "count" ? `המספר ${value}` : `האות ${value}`}
                  className={`relative flex h-[92px] w-full max-w-[74px] cursor-pointer items-center justify-center border-[3px] border-white/80 font-display text-5xl font-bold text-white outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-sun ${
                    isRight ? "scale-150 opacity-0" : solved ? "opacity-50" : tried ? "opacity-70" : "opacity-100"
                  }`}
                  style={{
                    borderRadius: "50% 50% 50% 50% / 46% 46% 54% 54%",
                    background: `radial-gradient(circle at 30% 26%, #ffffffcc 0 8%, ${colour.a} 22%, ${colour.b} 100%)`,
                    boxShadow: "0 6px 0 rgb(35 25 66 / 0.15)",
                    textShadow: "0 2px 0 rgb(0 0 0 / 0.25)",
                  }}
                >
                  {round.kind === "count" ? <span dir="ltr">{value}</span> : value}
                </button>
                <span className={`h-9 w-0.5 bg-grape-300 transition-opacity ${isRight ? "opacity-0" : ""}`} />
              </div>

              {isRight && (
                <div className="pointer-events-none absolute left-1/2 top-[46px]">
                  {PARTICLES.map((p, k) => {
                    const angle = (k / PARTICLES.length) * Math.PI * 2;
                    const style = {
                      "--dx": `${Math.round(Math.cos(angle) * 70)}px`,
                      "--dy": `${Math.round(Math.sin(angle) * 70)}px`,
                      animation: "bl-burst 0.8s ease-out both",
                    } as CSSProperties;
                    return (
                      <span key={k} className="absolute -ml-3 -mt-3 text-2xl leading-none" style={style}>
                        {p}
                      </span>
                    );
                  })}
                  <span className="animate-pop absolute -ml-6 -mt-6 flex h-12 w-12 items-center justify-center font-display text-4xl font-bold text-leaf">
                    {round.answer}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

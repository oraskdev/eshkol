"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 8;

type Word = { word: string; emoji: string };
type RhymeGroup = { id: string; words: Word[]; avoid?: string[] };

/**
 * Rhyme families — every word in a family rhymes with the others in spoken Hebrew
 * (same stressed vowel + ending). `avoid` lists families that are spelled alike and
 * would be confusing as "does not rhyme" options.
 */
const GROUPS: RhymeGroup[] = [
  { id: "on", words: [{ word: "בלון", emoji: "🎈" }, { word: "חלון", emoji: "🪟" }, { word: "שעון", emoji: "⏰" }, { word: "לימון", emoji: "🍋" }, { word: "עיפרון", emoji: "✏️" }] },
  { id: "an", words: [{ word: "גן", emoji: "🌳" }, { word: "ענן", emoji: "☁️" }, { word: "דובדבן", emoji: "🍒" }] },
  { id: "al", words: [{ word: "גמל", emoji: "🐪" }, { word: "סל", emoji: "🧺" }, { word: "גל", emoji: "🌊" }, { word: "נמל", emoji: "⚓" }] },
  { id: "il", words: [{ word: "פיל", emoji: "🐘" }, { word: "מעיל", emoji: "🧥" }, { word: "שביל", emoji: "🏞️" }] },
  { id: "ol", words: [{ word: "כחול", emoji: "🔵" }, { word: "תרנגול", emoji: "🐓" }, { word: "אשכול", emoji: "🍇" }, { word: "חול", emoji: "🏖️" }], avoid: ["ul"] },
  { id: "ul", words: [{ word: "חתול", emoji: "🐱" }, { word: "טיול", emoji: "🎒" }], avoid: ["ol"] },
  { id: "ag", words: [{ word: "דג", emoji: "🐟" }, { word: "חג", emoji: "🎉" }] },
  { id: "ayit", words: [{ word: "בית", emoji: "🏠" }, { word: "זית", emoji: "🫒" }], avoid: ["it"] },
  { id: "it", words: [{ word: "מכונית", emoji: "🚗" }, { word: "משאית", emoji: "🚚" }, { word: "חללית", emoji: "🚀" }, { word: "כפית", emoji: "🥄" }], avoid: ["ayit"] },
  { id: "uach", words: [{ word: "תפוח", emoji: "🍎" }, { word: "רוח", emoji: "🌬️" }, { word: "לוח", emoji: "📋" }] },
  { id: "or", words: [{ word: "ציפור", emoji: "🐦" }, { word: "כינור", emoji: "🎻" }, { word: "אור", emoji: "💡" }] },
  { id: "ar", words: [{ word: "הר", emoji: "⛰️" }, { word: "פר", emoji: "🐂" }] },
  { id: "er", words: [{ word: "נר", emoji: "🕯️" }, { word: "חבר", emoji: "🤝" }] },
  { id: "ir", words: [{ word: "עיר", emoji: "🏙️" }, { word: "שיר", emoji: "🎵" }, { word: "קיר", emoji: "🧱" }] },
  { id: "ad", words: [{ word: "יד", emoji: "✋" }, { word: "אחד", emoji: "1️⃣" }] },
  { id: "ev", words: [{ word: "לב", emoji: "❤️" }, { word: "זאב", emoji: "🐺" }] },
  { id: "ov", words: [{ word: "דוב", emoji: "🐻" }, { word: "טוב", emoji: "👍" }, { word: "צהוב", emoji: "🟡" }] },
  { id: "esh", words: [{ word: "אש", emoji: "🔥" }, { word: "שש", emoji: "6️⃣" }, { word: "חמש", emoji: "5️⃣" }] },
  { id: "ish", words: [{ word: "כריש", emoji: "🦈" }, { word: "כביש", emoji: "🛣️" }, { word: "איש", emoji: "🧍" }] },
  { id: "om", words: [{ word: "אדום", emoji: "🔴" }, { word: "שלום", emoji: "👋" }, { word: "חלום", emoji: "💭" }] },
  { id: "ayim", words: [{ word: "מים", emoji: "🚰" }, { word: "נעליים", emoji: "👟" }, { word: "משקפיים", emoji: "👓" }] },
  { id: "ets", words: [{ word: "עץ", emoji: "🌲" }, { word: "חץ", emoji: "🏹" }] },
];

/** Carousel riders used when the class list is empty. */
const RIDERS = [
  { name: "אריה", emoji: "🦁" },
  { name: "דובי", emoji: "🐻" },
  { name: "ארנב", emoji: "🐰" },
  { name: "פנדה", emoji: "🐼" },
  { name: "שועל", emoji: "🦊" },
  { name: "קופי", emoji: "🐵" },
  { name: "נמר", emoji: "🐯" },
  { name: "צפרדע", emoji: "🐸" },
];

const SEATS = ["🎠", "🦄", "🎠", "🐴", "🎠"];
const BUTTON_COLOURS = ["btn-sun", "btn-sky", "btn-candy"];

type Star = { key: string; name: string; emoji: string; kid: Classmate | null };
type Round = { target: Word; answer: Word; options: Word[]; star: Star };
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
      : shuffle(RIDERS).map((c) => ({ key: c.name, name: c.name, emoji: c.emoji, kid: null }));
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

const lastLetter = (w: Word) => w.word[w.word.length - 1];

function buildRounds(classmates: Classmate[], difficulty: Difficulty): Round[] {
  const stars = pickStars(classmates, ROUNDS);
  // easy: short words only; other levels: everything
  const usable = GROUPS.map((g) => ({
    ...g,
    words: difficulty === "easy" ? g.words.filter((w) => w.word.length <= 4) : g.words,
  })).filter((g) => g.words.length >= 2);

  return shuffle(usable)
    .slice(0, ROUNDS)
    .map((group, r) => {
      const [target, answer] = shuffle(group.words);
      const others = shuffle(usable.filter((g) => g.id !== group.id && !(group.avoid ?? []).includes(g.id)));
      // hard: prefer words that END with the same letter but do not rhyme
      const ranked =
        difficulty === "hard"
          ? [
              ...others.filter((g) => g.words.some((w) => lastLetter(w) === lastLetter(target))),
              ...others.filter((g) => !g.words.some((w) => lastLetter(w) === lastLetter(target))),
            ]
          : [
              ...others.filter((g) => !g.words.some((w) => lastLetter(w) === lastLetter(target))),
              ...others.filter((g) => g.words.some((w) => lastLetter(w) === lastLetter(target))),
            ];
      const distractors = ranked.slice(0, 2).map((g) => {
        const same = g.words.filter((w) => lastLetter(w) === lastLetter(target));
        const pool = difficulty === "hard" && same.length > 0 ? same : g.words;
        return pool[Math.floor(Math.random() * pool.length)];
      });
      return { target, answer, options: shuffle([answer, ...distractors]), star: stars[r] };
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

const STYLES = `
@keyframes cr-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;
const SPIN = "cr-spin 16s linear infinite";
const UNSPIN = "cr-spin 16s linear infinite reverse";
const RADIUS = 66;

export default function CarouselRhymesGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const carouselRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];

  // a correct answer makes the carousel spin fast for a moment
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || typeof el.getAnimations !== "function") return;
    el.getAnimations({ subtree: true }).forEach((a) => {
      if (typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation && a.animationName === "cr-spin") {
        a.playbackRate = solved ? 9 : 1;
      }
    });
  }, [solved]);

  const choose = (value: Word, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (solved || finished.current || wrong.includes(value.word)) return;

    if (value.word !== round.answer.word) {
      sound("bad");
      shake(e.currentTarget);
      setWrong((w) => [...w, value.word]);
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
      }, 1700);
    } else {
      later(() => {
        setIndex(index + 1);
        setWrong([]);
        setSolved(false);
      }, 1700);
    }
  };

  const message = solved
    ? `${round.target.word} – ${round.answer.word} 🎵 כל הכבוד!`
    : wrong.length > 0
      ? "כמעט! נסו שוב 💪"
      : `מה מתחרז עם ${round.target.word}?`;

  const seatCount = SEATS.length + 1;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      <style>{STYLES}</style>

      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" aria-label={`חרוז ${index + 1} מתוך ${ROUNDS}`}>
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

      {/* the carousel, seen from above — the classmate rides around */}
      <div className="flex w-full items-center justify-center gap-3">
        <div ref={carouselRef} className="relative h-[190px] w-[190px] shrink-0" dir="ltr">
          <div
            className="absolute inset-0 rounded-full border-4 border-white shadow-pop"
            style={{
              background: "repeating-conic-gradient(#ff8cc0 0deg 30deg, #fff8ee 30deg 60deg)",
              animation: SPIN,
            }}
          />
          <div className="absolute inset-0" style={{ animation: SPIN }}>
            {Array.from({ length: seatCount }, (_, i) => {
              const angle = (i / seatCount) * Math.PI * 2;
              const x = Math.round(95 + Math.cos(angle) * RADIUS);
              const y = Math.round(95 + Math.sin(angle) * RADIUS);
              const isKid = i === 0;
              const box = isKid ? 60 : 36;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{ left: x - box / 2, top: y - box / 2, width: box, height: box }}
                >
                  <div className="flex h-full w-full items-center justify-center" style={{ animation: UNSPIN }}>
                    {isKid ? (
                      <div key={index} className="animate-pop relative">
                        <div
                          className={`flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full border-4 border-sun bg-white shadow-pop ${
                            solved ? "animate-grape" : ""
                          }`}
                        >
                          <Face star={round.star} size={50} />
                        </div>
                        {solved && <span className="animate-pop absolute -right-3 -top-3 text-2xl leading-none">👋</span>}
                      </div>
                    ) : (
                      <span className="text-3xl leading-none">{SEATS[i - 1]}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {/* the hub shows the picture the classmate is holding */}
          <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-grape-100 shadow-pop">
            <span key={index} className="animate-pop text-4xl leading-none">
              {round.target.emoji}
            </span>
          </div>
        </div>
      </div>

      {/* who is riding + the word */}
      <div key={`word-${index}`} className="card3d animate-pop flex w-full flex-col items-center gap-0.5 px-3 py-2">
        <span className="max-w-full truncate text-base font-bold text-grape-600">🎠 {round.star.name} על הקרוסלה</span>
        <div className="flex items-center justify-center gap-3">
          <span className="text-4xl leading-none">{round.target.emoji}</span>
          <span className="font-display text-5xl font-bold leading-tight text-grape-800">{round.target.word}</span>
        </div>
      </div>

      <p className="min-h-7 text-center font-display text-xl font-semibold text-grape-700" aria-live="polite">
        {message}
      </p>

      {/* answers */}
      <div className="grid w-full grid-cols-3 gap-2.5">
        {round.options.map((option, i) => {
          const isWrong = wrong.includes(option.word);
          const isRight = solved && option.word === round.answer.word;
          return (
            <button
              key={`${index}-${option.word}`}
              type="button"
              disabled={isWrong || (solved && !isRight)}
              onClick={(e) => choose(option, e)}
              className={`btn3d ${isRight ? "btn-leaf" : BUTTON_COLOURS[i]} h-[104px] flex-col gap-1 px-1 py-2`}
            >
              <span className="text-4xl leading-none">{option.emoji}</span>
              <span className={`font-bold leading-tight ${option.word.length > 6 ? "text-lg" : "text-2xl"}`}>{option.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

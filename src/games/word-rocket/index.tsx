"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 5;
const MIN_SCORE = 2;

/** Short first-grade words used when the class has too few "spellable" names. */
const WORDS: { word: string; emoji: string }[] = [
  { word: "אבא", emoji: "👨" },
  { word: "אמא", emoji: "👩" },
  { word: "ילד", emoji: "🧒" },
  { word: "בית", emoji: "🏠" },
  { word: "גן", emoji: "🌳" },
  { word: "דג", emoji: "🐟" },
  { word: "כלב", emoji: "🐶" },
  { word: "חתול", emoji: "🐱" },
  { word: "שמש", emoji: "☀️" },
  { word: "ספר", emoji: "📕" },
];

const ALPHABET = "אבגדהוזחטיכלמנסעפצקרשת".split("");
const FINAL_TO_BASE: Record<string, string> = { ם: "מ", ן: "נ", ץ: "צ", ף: "פ", ך: "כ" };
const SPELLABLE = /^[א-ת]{2,5}$/;

const TILE_COLOURS = ["btn-sun", "btn-sky", "btn-candy", "btn-leaf"];

const SKY_STARS = [
  { top: "10%", left: "8%", size: 6 },
  { top: "22%", left: "82%", size: 8 },
  { top: "38%", left: "20%", size: 5 },
  { top: "14%", left: "58%", size: 5 },
  { top: "52%", left: "90%", size: 6 },
  { top: "60%", left: "6%", size: 7 },
  { top: "30%", left: "40%", size: 4 },
];

type Tile = { id: number; letter: string };
type Round = { word: string; letters: string[]; kid: Classmate | null; emoji: string; tiles: Tile[] };
type DotState = "todo" | "star" | "done";

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildTiles(letters: string[], difficulty: Difficulty): Tile[] {
  const extra = difficulty === "easy" ? 0 : difficulty === "medium" ? 1 : 2;
  const taken = new Set<string>();
  letters.forEach((l) => {
    taken.add(l);
    if (FINAL_TO_BASE[l]) taken.add(FINAL_TO_BASE[l]);
  });
  const distractors = shuffle(ALPHABET.filter((l) => !taken.has(l))).slice(0, extra);
  const all = [...letters, ...distractors];
  let order = shuffle(all);
  // never hand the answer over already sorted
  for (let tries = 0; tries < 12 && order.slice(0, letters.length).join("") === letters.join(""); tries++) {
    order = shuffle(all);
  }
  return order.map((letter, id) => ({ id, letter }));
}

function buildRounds(classmates: Classmate[], difficulty: Difficulty): Round[] {
  const seen = new Set<string>();
  const targets: { word: string; kid: Classmate | null; emoji: string }[] = [];

  for (const kid of pickClassmates(classmates, classmates.length)) {
    const word = kid.name.trim();
    if (!SPELLABLE.test(word) || seen.has(word)) continue;
    seen.add(word);
    targets.push({ word, kid, emoji: "🙂" });
    if (targets.length === ROUNDS) break;
  }
  for (const w of shuffle(WORDS)) {
    if (targets.length >= ROUNDS) break;
    if (seen.has(w.word)) continue;
    seen.add(w.word);
    targets.push({ word: w.word, kid: null, emoji: w.emoji });
  }

  return shuffle(targets).map((t) => {
    const letters = t.word.split("");
    return { ...t, letters, tiles: buildTiles(letters, difficulty) };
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
      { transform: "rotate(0deg)" },
      { transform: "rotate(-9deg)" },
      { transform: "rotate(9deg)" },
      { transform: "rotate(-5deg)" },
      { transform: "rotate(0deg)" },
    ],
    { duration: 360, easing: "ease-in-out" },
  );
}

export default function WordRocketGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(classmates, difficulty));
  const [index, setIndex] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [slotMisses, setSlotMisses] = useState(0);
  const [launched, setLaunched] = useState(false);
  const [modelHiddenFor, setModelHiddenFor] = useState(-1);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const wrongRef = useRef(0);
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const filled = used.length;

  // medium: the model name is visible for 3 seconds, then it hides
  useEffect(() => {
    if (difficulty !== "medium") return;
    const id = window.setTimeout(() => setModelHiddenFor(index), 3000);
    return () => window.clearTimeout(id);
  }, [difficulty, index]);

  const showModel = difficulty === "easy" || (difficulty === "medium" && modelHiddenFor !== index);

  const tapTile = (tile: Tile, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (launched || finished.current || used.includes(tile.id)) return;

    if (tile.letter !== round.letters[filled]) {
      sound("bad");
      shake(e.currentTarget);
      wrongRef.current += 1;
      setSlotMisses((m) => m + 1);
      return;
    }

    const nextUsed = [...used, tile.id];
    setUsed(nextUsed);
    setSlotMisses(0);

    if (nextUsed.length < round.letters.length) {
      sound("tap");
      return;
    }

    // the whole name is built — lift-off!
    const clean = wrongRef.current <= 1;
    if (clean) scoreRef.current += 1;
    sound("good");
    setLaunched(true);
    setDots((d) => d.map((s, i) => (i === index ? (clean ? "star" : "done") : s)));

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: Math.min(ROUNDS, Math.max(MIN_SCORE, scoreRef.current)), maxScore: ROUNDS });
      }, 2000);
    } else {
      later(() => {
        wrongRef.current = 0;
        setIndex(index + 1);
        setUsed([]);
        setSlotMisses(0);
        setLaunched(false);
      }, 2000);
    }
  };

  const face = (size: number) =>
    round.kid ? (
      <KidFace kid={round.kid} size={size} />
    ) : (
      <span className="leading-none" style={{ fontSize: size * 0.8 }}>
        {round.emoji}
      </span>
    );

  const prompt = launched
    ? `${round.word} 🚀 כל הכבוד!`
    : round.kid
      ? showModel
        ? `בונים את השם של ${round.word}`
        : "בונים את השם של…"
      : showModel
        ? `בונים את המילה ${round.word}`
        : "בונים את המילה…";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-2" aria-label={`שם ${index + 1} מתוך ${ROUNDS}`}>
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
            {state === "star" ? "⭐" : state === "done" ? "🚀" : ""}
          </span>
        ))}
      </div>

      {/* launch pad */}
      <div
        className="relative h-44 w-full overflow-hidden rounded-3xl border-4 border-white shadow-pop"
        style={{ background: "linear-gradient(180deg, #261052 0%, #4f1ba8 55%, #35b8ff 100%)" }}
      >
        {SKY_STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/80"
            style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-b from-leaf to-green-700" />

        {/* the classmate waits next to the rocket, then boards it */}
        {!launched && (
          <div key={`kid-${index}`} className="animate-pop absolute bottom-4 right-5 flex flex-col items-center">
            <div className="animate-float flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white bg-white/90 shadow-pop">
              {face(64)}
            </div>
          </div>
        )}
        {launched && (
          <span className="animate-pop absolute right-6 top-5 rounded-2xl bg-white px-3 py-1 font-display text-lg font-bold text-grape-700 shadow-pop">
            להתראות! 👋
          </span>
        )}

        {/* rocket */}
        <div
          key={`rocket-${index}`}
          className="absolute bottom-4 left-1/2 flex flex-col items-center"
          style={{
            transform: launched ? "translate(-50%, -260px)" : "translate(-50%, 0)",
            transition: launched ? "transform 1.5s cubic-bezier(0.55, 0, 0.9, 0.4) 0.35s" : "none",
          }}
        >
          <div className={`relative ${launched ? "animate-wiggle" : ""}`}>
            <span className="absolute -left-3 bottom-1 h-10 w-5 rounded-l-full bg-sun" />
            <span className="absolute -right-3 bottom-1 h-10 w-5 rounded-r-full bg-sun" />
            <div
              className="relative flex h-28 w-20 items-start justify-center border-4 border-white bg-gradient-to-b from-candy to-grape-500"
              style={{ borderRadius: "50% 50% 16% 16% / 62% 62% 10% 10%" }}
            >
              <div className="mt-7 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-4 border-sky2 bg-sky-100">
                {launched ? face(40) : <span className="text-xl leading-none">✨</span>}
              </div>
            </div>
          </div>
          <span className={`-mt-1 text-3xl leading-none transition-opacity ${launched ? "opacity-100" : "opacity-0"}`}>🔥</span>
        </div>
      </div>

      <p className="min-h-7 text-center font-display text-xl font-semibold text-grape-700" aria-live="polite">
        {prompt}
      </p>

      {/* slots — RTL: the first letter is on the right */}
      <div key={`slots-${index}`} className="flex items-center justify-center gap-2">
        {round.letters.map((letter, i) => {
          const done = i < filled;
          const current = i === filled && !launched;
          const ghost =
            !done && (showModel || (difficulty === "hard" && i === 0) || (current && slotMisses >= 2));
          return (
            <span
              key={i}
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border-4 font-display text-4xl font-bold transition-colors ${
                done
                  ? "animate-pop border-leaf bg-green-50 text-grape-800"
                  : current
                    ? "border-grape-400 bg-white text-grape-300"
                    : "border-dashed border-grape-200 bg-white/70 text-grape-200"
              }`}
            >
              {done || ghost ? letter : ""}
            </span>
          );
        })}
      </div>

      {/* letter tiles */}
      <div key={`tiles-${index}`} className="flex min-h-[136px] flex-wrap content-start items-start justify-center gap-2.5">
        {round.tiles.map((tile, i) => {
          const gone = used.includes(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              disabled={gone || launched}
              onClick={(e) => tapTile(tile, e)}
              aria-label={`האות ${tile.letter}`}
              className={`btn3d ${TILE_COLOURS[i % TILE_COLOURS.length]} h-[60px] w-[60px] px-0 py-0 text-4xl font-bold ${
                gone ? "invisible" : ""
              }`}
            >
              {tile.letter}
            </button>
          );
        })}
      </div>
    </div>
  );
}

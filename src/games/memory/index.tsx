"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "../class-context";

const EMOJIS = ["🍇", "🚀", "🦖", "🏎️", "⚽", "🐠", "🍭", "🎡", "🏝️", "🎨", "🐣", "⭐"];

const PAIRS: Record<Difficulty, number> = { easy: 6, medium: 8, hard: 10 };

type Card = { id: number; emoji: string };

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * The cards are the children of the class: each pair is a classmate's face.
 * (`emoji` holds the classmate id then.) Falls back to emoji when the class
 * is smaller than the number of pairs.
 */
function buildDeck(pairs: number, classmates: Classmate[]): Card[] {
  const chosen = classmates.length >= pairs ? pickClassmates(classmates, pairs).map((k) => k.id) : shuffle(EMOJIS).slice(0, pairs);
  return shuffle([...chosen, ...chosen]).map((emoji, id) => ({ id, emoji }));
}

function calcScore(pairs: number, moves: number): number {
  const extra = Math.max(0, moves - pairs * 2);
  return Math.max(Math.ceil(pairs / 2), pairs - Math.floor(extra / 2));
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

export default function MemoryGame({ difficulty, onFinish, sound }: GameProps) {
  const pairs = PAIRS[difficulty];
  const { classmates } = useClass();
  const [deck] = useState<Card[]>(() => buildDeck(pairs, classmates));
  const kidOf = (key: string) => classmates.find((k) => k.id === key);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const finished = useRef(false);
  const later = useTimers();

  const handleTap = (index: number) => {
    const card = deck[index];
    if (finished.current || open.length >= 2 || open.includes(index) || matched.includes(card.emoji)) return;

    if (open.length === 0) {
      sound("tap");
      setOpen([index]);
      return;
    }

    const first = deck[open[0]];
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (first.emoji === card.emoji) {
      const nextMatched = [...matched, card.emoji];
      setOpen([open[0], index]);
      later(() => {
        setMatched(nextMatched);
        setOpen([]);
      }, 350);
      sound("good");
      if (nextMatched.length === pairs) {
        finished.current = true;
        later(() => {
          sound("win");
          onFinish({ score: calcScore(pairs, nextMoves), maxScore: pairs });
        }, 1100);
      }
    } else {
      sound("tap");
      setOpen([open[0], index]);
      later(() => setOpen([]), 900);
    }
  };

  const cols = difficulty === "easy" ? "grid-cols-3" : "grid-cols-4";
  const emojiSize = difficulty === "easy" ? "text-5xl" : "text-4xl";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 select-none">
      <div className="flex items-center justify-between gap-2">
        <span className="chip text-base text-grape-700">
          👆 צעדים: <span dir="ltr">{moves}</span>
        </span>
        <span className="chip text-base text-grape-700">
          ⭐ זוגות:{" "}
          <span dir="ltr">
            {matched.length}/{pairs}
          </span>
        </span>
      </div>

      <div className={`grid ${cols} gap-2`}>
        {deck.map((card, index) => {
          const isMatched = matched.includes(card.emoji);
          const faceUp = isMatched || open.includes(index);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleTap(index)}
              aria-label={faceUp ? (kidOf(card.emoji)?.name ?? card.emoji) : "קלף סגור"}
              className="relative aspect-square min-h-14 w-full cursor-pointer rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-sun"
              style={{ perspective: "600px" }}
            >
              <div
                className="absolute inset-0 transition-transform duration-300 ease-out"
                style={{
                  transformStyle: "preserve-3d",
                  transform: faceUp ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* back of the card */}
                <div
                  className="absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-white/70 bg-gradient-to-br from-grape-400 to-grape-600 shadow-pop"
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                  <span className="font-display text-3xl font-bold text-white/80">?</span>
                </div>
                {/* front of the card */}
                <div
                  className={`absolute inset-0 flex items-center justify-center rounded-2xl border-4 shadow-pop transition-colors duration-300 ${
                    isMatched ? "border-leaf bg-green-50" : "border-grape-200 bg-white"
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  {kidOf(card.emoji) ? (
                    <span className={`flex flex-col items-center ${isMatched ? "animate-pop" : ""}`}>
                      <KidFace kid={kidOf(card.emoji)!} size={difficulty === "easy" ? 58 : 46} />
                      <span className="max-w-full truncate font-display text-xs font-semibold leading-tight text-ink">{kidOf(card.emoji)!.name}</span>
                    </span>
                  ) : (
                    <span className={`${emojiSize} leading-none ${isMatched ? "animate-pop" : ""}`}>
                      {card.emoji}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-center font-display text-lg font-semibold text-grape-700">
        {matched.length === pairs ? "מצאתם הכול! 🎉" : "מצאו שני קלפים זהים"}
      </p>
    </div>
  );
}

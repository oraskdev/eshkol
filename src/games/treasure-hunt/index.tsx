"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";

const TREASURES = ["💎", "🗝️", "👑", "🪙", "🧭", "📜", "💍", "🏺", "🔱"];
const TARGET_COUNT: Record<Difficulty, number> = { easy: 5, medium: 7, hard: 9 };

/** Scene is 4:5 — x is % of width, y is % of height. */
const ASPECT = 1.25;

type Item = {
  id: number;
  emoji: string;
  x: number;
  y: number;
  /** font size in cqw (percent of the scene width) */
  size: number;
  rot: number;
  z: number;
  target: boolean;
};

type Zone = { emoji: string; count: number; yMin: number; yMax: number; sMin: number; sMax: number; rot: number };

const DECOYS: Zone[] = [
  { emoji: "☁️", count: 3, yMin: 5, yMax: 20, sMin: 11, sMax: 16, rot: 0 },
  { emoji: "🕊️", count: 1, yMin: 8, yMax: 22, sMin: 7, sMax: 8, rot: 10 },
  { emoji: "⛵", count: 2, yMin: 29, yMax: 37, sMin: 9, sMax: 13, rot: 8 },
  { emoji: "🐬", count: 1, yMin: 33, yMax: 42, sMin: 9, sMax: 11, rot: 15 },
  { emoji: "🌊", count: 3, yMin: 33, yMax: 45, sMin: 7, sMax: 10, rot: 0 },
  { emoji: "🐟", count: 1, yMin: 36, yMax: 45, sMin: 6, sMax: 8, rot: 15 },
  { emoji: "🌴", count: 5, yMin: 50, yMax: 82, sMin: 15, sMax: 22, rot: 10 },
  { emoji: "🪨", count: 4, yMin: 55, yMax: 94, sMin: 9, sMax: 14, rot: 20 },
  { emoji: "🐚", count: 4, yMin: 55, yMax: 95, sMin: 6, sMax: 9, rot: 40 },
  { emoji: "🦀", count: 3, yMin: 55, yMax: 95, sMin: 7, sMax: 10, rot: 25 },
  { emoji: "🌺", count: 3, yMin: 55, yMax: 95, sMin: 6, sMax: 9, rot: 30 },
  { emoji: "🐢", count: 2, yMin: 55, yMax: 94, sMin: 8, sMax: 10, rot: 20 },
  { emoji: "🥥", count: 2, yMin: 58, yMax: 95, sMin: 6, sMax: 8, rot: 40 },
  { emoji: "🍍", count: 1, yMin: 58, yMax: 92, sMin: 8, sMax: 10, rot: 20 },
  { emoji: "🦜", count: 1, yMin: 50, yMax: 70, sMin: 8, sMax: 10, rot: 10 },
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildScene(count: number): Item[] {
  const items: Item[] = [];
  let id = 0;

  for (const zone of DECOYS) {
    for (let i = 0; i < zone.count; i++) {
      const y = rand(zone.yMin, zone.yMax);
      items.push({
        id: id++,
        emoji: zone.emoji,
        x: rand(8, 92),
        y,
        size: rand(zone.sMin, zone.sMax),
        rot: rand(-zone.rot, zone.rot),
        z: Math.round(y),
        target: false,
      });
    }
  }

  // Targets: rejection sampling with a minimum distance so tap areas never overlap much.
  const spots: { x: number; y: number }[] = [];
  let minDist = 24;
  for (const emoji of shuffle(TREASURES).slice(0, count)) {
    let placed = false;
    while (!placed) {
      for (let attempt = 0; attempt < 150 && !placed; attempt++) {
        const x = rand(10, 90);
        const y = rand(33, 92);
        const ok = spots.every((s) => Math.hypot(s.x - x, (s.y - y) * ASPECT) >= minDist);
        if (ok) {
          spots.push({ x, y });
          items.push({ id: id++, emoji, x, y, size: rand(7.5, 9), rot: rand(-25, 25), z: 200, target: true });
          placed = true;
        }
      }
      if (!placed) minDist *= 0.9;
    }
  }
  return items;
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
      { transform: "translateX(-5px)" },
      { transform: "translateX(5px)" },
      { transform: "translateX(-3px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 280, easing: "ease-in-out" },
  );
}

export default function TreasureHuntGame({ difficulty, onFinish, sound }: GameProps) {
  const total = TARGET_COUNT[difficulty];
  const [items] = useState<Item[]>(() => buildScene(total));
  const [found, setFound] = useState<number[]>([]);
  const [hintId, setHintId] = useState<number | null>(null);
  const finished = useRef(false);
  const hintToken = useRef(0);
  const later = useTimers();

  const targets = items.filter((it) => it.target);

  const tapTarget = (item: Item) => {
    if (finished.current || found.includes(item.id)) return;
    const next = [...found, item.id];
    setFound(next);
    if (hintId === item.id) setHintId(null);
    sound("good");
    if (next.length === total) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: total, maxScore: total });
      }, 1000);
    }
  };

  const tapDecoy = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const inner = e.currentTarget.firstElementChild;
    if (inner instanceof HTMLElement) shake(inner);
  };

  const showHint = () => {
    const remaining = targets.filter((t) => !found.includes(t.id));
    if (remaining.length === 0) return;
    sound("pop");
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    const token = ++hintToken.current;
    setHintId(pick.id);
    later(() => {
      if (hintToken.current === token) setHintId(null);
    }, 2600);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2 select-none">
      {/* tray */}
      <div className="card3d flex flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-lg font-semibold text-grape-800">
            מצאו את האוצרות!{" "}
            <span dir="ltr" className="text-grape-500">
              {found.length}/{total}
            </span>
          </span>
          <button
            type="button"
            onClick={showHint}
            disabled={found.length === total}
            className="btn3d btn-sun btn-sm min-h-12 shrink-0"
          >
            רמז 💡
          </button>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {targets.map((t) => {
            const isFound = found.includes(t.id);
            return (
              <span
                key={t.id}
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl border-2 text-2xl transition-all duration-300 ${
                  isFound ? "border-leaf bg-green-50" : "border-grape-200 bg-white"
                }`}
              >
                <span className={`transition-opacity duration-300 ${isFound ? "opacity-30" : ""}`}>{t.emoji}</span>
                {isFound && (
                  <span className="animate-pop absolute inset-0 flex items-center justify-center text-xl font-black text-green-600">
                    ✓
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* scene */}
      <div
        className="relative isolate w-full overflow-hidden rounded-3xl border-4 border-white shadow-pop"
        style={{
          aspectRatio: "4 / 5",
          containerType: "inline-size",
          touchAction: "manipulation",
          background: "linear-gradient(180deg, #7fd0ff 0%, #c8eeff 27%, #1f9fe6 28%, #4cc3ee 44%, #7fdcf0 50%)",
        }}
      >
        {/* sun */}
        <div
          className="animate-float pointer-events-none absolute"
          style={{ top: "3%", insetInlineStart: "6%", fontSize: "15cqw", lineHeight: 1 }}
        >
          ☀️
        </div>
        {/* sand */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            top: "46%",
            left: "-10%",
            right: "-10%",
            borderRadius: "50% 50% 0 0 / 14% 14% 0 0",
            background:
              "radial-gradient(circle at 30% 30%, rgb(255 255 255 / 0.35), transparent 40%), linear-gradient(180deg, #fbe9ae 0%, #f3cd72 100%)",
          }}
        />

        {items.map((item) => {
          if (!item.target) {
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onPointerDown={tapDecoy}
                className="absolute cursor-pointer border-0 bg-transparent p-0 leading-none outline-none"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  zIndex: item.z,
                  fontSize: `${item.size}cqw`,
                  transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
                }}
              >
                <span className="block">{item.emoji}</span>
              </button>
            );
          }
          const isFound = found.includes(item.id);
          const isHint = hintId === item.id && !isFound;
          return (
            <button
              key={item.id}
              type="button"
              disabled={isFound}
              aria-label={`אוצר ${item.emoji}`}
              onClick={() => tapTarget(item)}
              className="absolute flex cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 leading-none outline-none focus-visible:ring-4 focus-visible:ring-sun"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: "17cqw",
                height: "17cqw",
                zIndex: item.z,
                fontSize: `${item.size}cqw`,
                transform: "translate(-50%, -50%)",
                pointerEvents: isFound ? "none" : "auto",
              }}
            >
              {isHint && <span className="absolute inset-1 animate-ping rounded-full bg-sun/70" />}
              {isHint && <span className="absolute inset-1 rounded-full bg-sun/50 ring-4 ring-white" />}
              <span
                className="relative block transition-all duration-500 ease-out"
                style={{
                  transform: isFound ? "scale(2.4) rotate(0deg)" : `scale(1) rotate(${item.rot}deg)`,
                  opacity: isFound ? 0 : 1,
                }}
              >
                {item.emoji}
              </span>
            </button>
          );
        })}

        {found.length === total && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ zIndex: 300 }}>
            <span className="animate-pop card3d px-5 py-3 font-display text-2xl font-bold text-grape-700">
              מצאתם הכול! 🎉
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const LEVELS: Record<Difficulty, { size: number; bones: number; maxWidth: number }> = {
  easy: { size: 4, bones: 4, maxWidth: 288 },
  medium: { size: 5, bones: 6, maxWidth: 320 },
  hard: { size: 6, bones: 8, maxWidth: 384 },
};

const CHEERS = ["מצאנו עצם!", "יש! עוד עצם!", "איזה יופי!", "וואו, עצם!", "חופרים נהדר!", "עוד אחת!", "מדהים!", "כמעט שלם!"];
const DECO = ["🪨", "🐚", "🪨", "🌱"];
const NUMBER_COLOURS = ["", "text-sky2", "text-leaf", "text-tangerine", "text-candy"];
const FLY_MS = 600;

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

type Tile = { bone: boolean; near: number; deco: string };
type Flyer = { id: number; x0: number; y0: number; x1: number; y1: number };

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
    if (pool.length > i) {
      const kid = pool[i];
      return { key: kid.id, name: kid.name, kid, emoji: "" };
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

function buildField(size: number, bones: number): Tile[] {
  const cells = size * size;
  const boneSet = new Set(shuffle(Array.from({ length: cells }, (_, i) => i)).slice(0, bones));
  return Array.from({ length: cells }, (_, i) => {
    const row = Math.floor(i / size);
    const col = i % size;
    let near = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < size && c >= 0 && c < size && boneSet.has(r * size + c)) near++;
      }
    }
    return { bone: boneSet.has(i), near, deco: DECO[Math.floor(Math.random() * DECO.length)] };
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

/** A bone flying from its tile to the skeleton tray (coordinates relative to the game root). */
function FlyingBone({ flyer }: { flyer: Flyer }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const anim = el.animate(
      [
        { transform: `translate(${flyer.x0}px, ${flyer.y0}px) scale(1.5) rotate(0deg)` },
        { transform: `translate(${(flyer.x0 + flyer.x1) / 2}px, ${Math.min(flyer.y0, flyer.y1) - 24}px) scale(1.7) rotate(180deg)`, offset: 0.5 },
        { transform: `translate(${flyer.x1}px, ${flyer.y1}px) scale(1) rotate(360deg)` },
      ],
      { duration: FLY_MS, easing: "ease-in-out", fill: "forwards" },
    );
    return () => anim.cancel();
  }, [flyer]);
  return (
    <span
      ref={ref}
      className="pointer-events-none absolute top-0 left-0 z-20 -mt-4 -ml-4 flex h-8 w-8 items-center justify-center text-2xl leading-none"
      style={{ transform: `translate(${flyer.x1}px, ${flyer.y1}px)` }}
    >
      🦴
    </span>
  );
}

/** A little brush that sweeps over a freshly dug tile. */
function Brush() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof el.animate !== "function") {
      el.style.opacity = "0";
      return;
    }
    const anim = el.animate(
      [
        { transform: "translateX(-9px) rotate(-20deg)", opacity: 1 },
        { transform: "translateX(9px) rotate(15deg)", opacity: 1 },
        { transform: "translateX(-6px) rotate(-12deg)", opacity: 1 },
        { transform: "translateX(6px) rotate(8deg)", opacity: 0 },
      ],
      { duration: 480, easing: "ease-in-out", fill: "forwards" },
    );
    return () => anim.cancel();
  }, []);
  return (
    <span ref={ref} className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-2xl leading-none">
      🖌️
    </span>
  );
}

export default function FossilDigGame({ difficulty, onFinish, sound }: GameProps) {
  const { size, bones, maxWidth } = LEVELS[difficulty];
  const { classmates, me } = useClass();
  const [field] = useState<Tile[]>(() => buildField(size, bones));
  const [team] = useState<Star[]>(() => pickStars(classmates, 3));
  const [dug, setDug] = useState<number[]>([]);
  const [found, setFound] = useState(0);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [speaker, setSpeaker] = useState(0);
  const [bubble, setBubble] = useState<string>(() => (me ? `${me.name}, חופרים לאט!` : "חופרים לאט לאט!"));
  const [assembled, setAssembled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const flyerId = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const inTray = found - flyers.length;
  const allFound = found === bones;

  const dig = (i: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (finished.current || dug.includes(i)) return;
    const tile = field[i];
    setDug((d) => [...d, i]);

    if (!tile.bone) {
      sound("tap");
      if (tile.near > 0) setBubble(tile.near === 1 ? "עצם אחת קרובה!" : "יש עצמות קרוב!");
      else setBubble("כאן אין. ממשיכים!");
      return;
    }

    const count = found + 1;
    setFound(count);
    setSpeaker(count % team.length);
    sound("good");

    // fly the bone from the tile to its slot in the skeleton tray
    const root = rootRef.current;
    const slot = root?.querySelector<HTMLElement>(`[data-slot="${count - 1}"]`);
    if (root && slot) {
      const base = root.getBoundingClientRect();
      const from = e.currentTarget.getBoundingClientRect();
      const to = slot.getBoundingClientRect();
      const id = flyerId.current++;
      const flyer: Flyer = {
        id,
        x0: from.left + from.width / 2 - base.left,
        y0: from.top + from.height / 2 - base.top,
        x1: to.left + to.width / 2 - base.left,
        y1: to.top + to.height / 2 - base.top,
      };
      setFlyers((f) => [...f, flyer]);
      later(() => {
        setFlyers((f) => f.filter((x) => x.id !== id));
        sound("pop");
      }, FLY_MS);
    }

    if (count === bones) {
      finished.current = true;
      setBubble("מצאנו את כל העצמות! 🎉");
      later(() => {
        setAssembled(true);
        setBubble(`הרכבנו דינוזאור${me ? `, ${me.name}` : ""}! 🦖`);
      }, FLY_MS + 500);
      later(() => {
        sound("win");
        onFinish({ score: bones, maxScore: bones });
      }, FLY_MS + 2300);
    } else {
      setBubble(CHEERS[(count - 1) % CHEERS.length]);
    }
  };

  return (
    <div ref={rootRef} className="relative mx-auto flex w-full max-w-md flex-col items-center gap-2 select-none">
      {/* the archaeologist team + speech bubble */}
      <div className="flex w-full items-center gap-2">
        <div className="flex shrink-0 gap-1.5">
          {team.map((star, i) => (
            <div key={star.key} className="flex w-[50px] flex-col items-center">
              <div className={allFound || (found > 0 && i === speaker) ? "animate-grape" : ""}>
                <StarFace star={star} size={44} />
              </div>
              <span className="w-full truncate text-center text-xs font-bold text-grape-800">{star.name}</span>
            </div>
          ))}
        </div>
        <div key={bubble} className="animate-pop card3d min-w-0 flex-1 !rounded-2xl px-3 py-2 text-center" aria-live="polite">
          <span className="block text-[11px] font-semibold text-grape-500">{team[speaker].name}:</span>
          <span className="font-display text-base font-semibold leading-tight text-grape-800">{bubble}</span>
        </div>
      </div>

      {/* skeleton tray */}
      <div className="flex min-h-[52px] w-full items-center justify-center gap-1 rounded-2xl border-2 border-white bg-[#f3e2bd] px-2 py-1 shadow-pop" dir="ltr" aria-label={`${found} מתוך ${bones} עצמות`}>
        {assembled ? (
          <span className="animate-pop flex items-center gap-2 text-4xl leading-none">
            ✨<span className="animate-grape inline-block text-5xl">🦖</span>✨
          </span>
        ) : (
          Array.from({ length: bones }, (_, k) => (
            <span
              key={k}
              data-slot={k}
              className={`flex items-center justify-center rounded-xl leading-none ${bones > 6 ? "h-8 w-8 text-xl" : "h-9 w-9 text-2xl"} ${k < inTray ? "bg-white shadow-pop" : "bg-white/40"}`}
            >
              <span className={k < inTray ? "animate-pop" : "opacity-20 grayscale"}>🦴</span>
            </span>
          ))
        )}
      </div>

      {/* sand field */}
      <div
        dir="ltr"
        className="grid w-full gap-1 rounded-2xl border-4 border-[#b9793a] bg-[#8a5424] p-1 shadow-pop"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, maxWidth }}
      >
        {field.map((tile, i) => {
          const open = dug.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-label={open ? (tile.bone ? "עצם" : `${tile.near} עצמות קרוב`) : "חול"}
              disabled={open}
              onClick={(e) => dig(i, e)}
              className={`relative flex aspect-square items-center justify-center rounded-lg ${
                open ? "bg-[#6b3f17]" : "cursor-pointer transition-transform duration-100 active:scale-90"
              }`}
              style={
                open
                  ? { boxShadow: "inset 0 3px 6px rgba(0,0,0,0.35)" }
                  : {
                      background: "radial-gradient(circle at 30% 25%, #ffe9a8, #f0c36a 60%, #dba94c)",
                      boxShadow: "0 3px 0 #a8752a, inset 0 2px 0 rgba(255,255,255,0.5)",
                    }
              }
            >
              {open ? (
                <>
                  {tile.bone ? (
                    <span className="text-2xl leading-none opacity-30">🦴</span>
                  ) : tile.near > 0 ? (
                    <span className={`animate-pop font-display text-2xl font-bold ${NUMBER_COLOURS[Math.min(tile.near, 4)]}`}>{tile.near}</span>
                  ) : (
                    <span className="animate-pop text-xl leading-none opacity-80">{tile.deco}</span>
                  )}
                  <Brush />
                </>
              ) : (
                <span className="text-[10px] opacity-40">▪︎</span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-sm font-semibold text-grape-700">
        המספר מגלה: כמה עצמות מסתתרות ליד 🔎
      </p>

      {flyers.map((flyer) => (
        <FlyingBone key={flyer.id} flyer={flyer} />
      ))}
    </div>
  );
}

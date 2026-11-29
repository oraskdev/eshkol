"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

/** The map picture is drawn at a fixed pixel size and cut into tiles. */
const MAP_W = 288;
const MAP_H = 252;

const GRID: Record<Difficulty, { cols: number; rows: number; trayScale: number; ghost: number }> = {
  easy: { cols: 2, rows: 2, trayScale: 0.5, ghost: 0.28 },
  medium: { cols: 3, rows: 2, trayScale: 0.6, ghost: 0.14 },
  hard: { cols: 3, rows: 3, trayScale: 0.6, ghost: 0 },
};

const CHEERS = ["כל הכבוד!", "עוד חתיכה!", "יופי של עין!", "איזה כיף!", "המפה נבנית!", "מעולה!", "כמעט שם!", "וואו!"];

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

/** Shuffled tray order that is never the solved order. */
function buildTray(count: number): number[] {
  const ids = Array.from({ length: count }, (_, i) => i);
  let tray = shuffle(ids);
  for (let tries = 0; tries < 10 && tray.every((id, i) => id === i); tries++) tray = shuffle(ids);
  return tray;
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
      { transform: "translateX(-6px)" },
      { transform: "translateX(6px)" },
      { transform: "translateX(-3px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 300, easing: "ease-in-out" },
  );
}

const MAP_ITEMS: { emoji: string; x: number; y: number; size: number; rot?: number }[] = [
  { emoji: "🧭", x: 12, y: 10, size: 44 },
  { emoji: "☁️", x: 108, y: 4, size: 34 },
  { emoji: "🦜", x: 150, y: 34, size: 30 },
  { emoji: "⛵", x: 214, y: 12, size: 50 },
  { emoji: "🌴", x: 22, y: 92, size: 52 },
  { emoji: "🌋", x: 112, y: 96, size: 46 },
  { emoji: "🐬", x: 226, y: 104, size: 40, rot: -15 },
  { emoji: "🐙", x: 10, y: 196, size: 40 },
  { emoji: "🌺", x: 76, y: 168, size: 22 },
  { emoji: "❌", x: 128, y: 180, size: 34 },
  { emoji: "⚓", x: 232, y: 194, size: 38, rot: 12 },
];

/** The full treasure map, MAP_W × MAP_H px. Pure CSS + emoji. */
function MapPicture() {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: MAP_W,
        height: MAP_H,
        background:
          "radial-gradient(circle at 85% 12%, rgba(255,255,255,0.45), transparent 30%), linear-gradient(160deg, #7fd6ff 0%, #35b8ff 55%, #1a8fe0 100%)",
      }}
    >
      {/* waves */}
      <div
        className="absolute inset-0 opacity-40"
        style={{ background: "repeating-linear-gradient(170deg, transparent 0 16px, rgba(255,255,255,0.5) 16px 18px)" }}
      />
      {/* island */}
      <div
        className="absolute"
        style={{
          left: 6,
          top: 78,
          width: 200,
          height: 150,
          borderRadius: "48% 52% 44% 56% / 55% 48% 52% 45%",
          background: "radial-gradient(circle at 40% 40%, #ffe9a8, #f5c96a 70%, #e0a84a)",
          boxShadow: "0 0 0 6px rgba(255,255,255,0.35)",
        }}
      />
      <div
        className="absolute"
        style={{ left: 86, top: 96, width: 96, height: 62, borderRadius: "50%", background: "radial-gradient(circle, #8cf0b0, #2fcf6f)" }}
      />
      {/* dashed route from the ship to the X */}
      <svg className="absolute inset-0" width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden>
        <path
          d="M236 62 C 250 120, 200 150, 210 200 S 170 230, 150 204"
          fill="none"
          stroke="#c0392b"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="2 11"
        />
      </svg>
      {MAP_ITEMS.map((it) => (
        <span
          key={it.emoji}
          className="absolute leading-none"
          style={{ left: it.x, top: it.y, fontSize: it.size, transform: it.rot ? `rotate(${it.rot}deg)` : undefined }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}

/** One tile: a window onto the map picture. */
function TilePiece({ id, cols, rows, scale }: { id: number; cols: number; rows: number; scale: number }) {
  const tw = MAP_W / cols;
  const th = MAP_H / rows;
  const col = id % cols;
  const row = Math.floor(id / cols);
  return (
    <div className="pointer-events-none overflow-hidden" dir="ltr" style={{ width: tw * scale, height: th * scale }}>
      <div style={{ width: MAP_W, height: MAP_H, transformOrigin: "0 0", transform: `scale(${scale}) translate(${-col * tw}px, ${-row * th}px)` }}>
        <MapPicture />
      </div>
    </div>
  );
}

export default function MapPuzzleGame({ difficulty, onFinish, sound }: GameProps) {
  const { cols, rows, trayScale, ghost } = GRID[difficulty];
  const total = cols * rows;
  const { classmates, me } = useClass();
  const [crew] = useState<Star[]>(() => pickStars(classmates, 3));
  const [tray] = useState<number[]>(() => buildTray(total));
  const [placed, setPlaced] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [speaker, setSpeaker] = useState(0);
  const [bubble, setBubble] = useState<string>(() => (me ? `${me.name}, בונים מפה!` : "בונים את המפה!"));
  const finished = useRef(false);
  const later = useTimers();

  const done = placed.length === total;
  const tw = MAP_W / cols;
  const th = MAP_H / rows;

  const pickTile = (id: number) => {
    if (finished.current || placed.includes(id)) return;
    sound("tap");
    setSelected(selected === id ? null : id);
  };

  const tapSlot = (slot: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (finished.current || placed.includes(slot)) return;
    if (selected === null) {
      sound("tap");
      setBubble("קודם בוחרים חתיכה 👇");
      return;
    }
    if (selected !== slot) {
      sound("bad");
      shake(e.currentTarget);
      setBubble("ננסה מקום אחר 🙂");
      return;
    }
    const next = [...placed, slot];
    setPlaced(next);
    setSelected(null);
    setSpeaker(next.length % crew.length);
    sound("pop");
    if (next.length === total) {
      finished.current = true;
      setBubble("המפה שלמה! יוצאים למסע! 🎉");
      later(() => {
        sound("win");
        onFinish({ score: total, maxScore: total });
      }, 1600);
    } else {
      setBubble(CHEERS[(next.length - 1) % CHEERS.length]);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2 select-none">
      {/* expedition crew + speech bubble */}
      <div className="flex w-full items-center gap-2">
        <div className="flex shrink-0 gap-1.5">
          {crew.map((star, i) => (
            <div key={star.key} className="flex w-[50px] flex-col items-center">
              <div className={i === speaker && placed.length > 0 ? "animate-grape" : done ? "animate-grape" : ""}>
                <StarFace star={star} size={44} />
              </div>
              <span className="w-full truncate text-center text-xs font-bold text-grape-800">{star.name}</span>
            </div>
          ))}
        </div>
        <div key={bubble} className="animate-pop card3d min-w-0 flex-1 !rounded-2xl px-3 py-2 text-center" aria-live="polite">
          <span className="block text-[11px] font-semibold text-grape-500">{crew[speaker].name}:</span>
          <span className="font-display text-base font-semibold leading-tight text-grape-800">{bubble}</span>
        </div>
      </div>

      {/* the map board */}
      <div
        className={`rounded-2xl border-4 p-1 shadow-pop transition-colors duration-500 ${done ? "border-sun bg-sun" : "border-[#b9793a] bg-[#f3e2bd]"}`}
      >
        <div
          dir="ltr"
          className="grid"
          style={{ width: MAP_W, height: MAP_H, gridTemplateColumns: `repeat(${cols}, ${tw}px)`, gridTemplateRows: `repeat(${rows}, ${th}px)` }}
        >
          {Array.from({ length: total }, (_, slot) => {
            const isPlaced = placed.includes(slot);
            return (
              <button
                key={slot}
                type="button"
                aria-label={isPlaced ? "חתיכה במקום" : `מקום ${slot + 1}`}
                disabled={isPlaced}
                onClick={(e) => tapSlot(slot, e)}
                className={`relative overflow-hidden ${
                  isPlaced ? "" : `cursor-pointer border-2 border-dashed ${selected !== null ? "border-grape-400 bg-grape-50" : "border-[#c9a66b] bg-[#fbf1d8]"}`
                }`}
                style={{ width: tw, height: th }}
              >
                {isPlaced ? (
                  <div className="animate-pop">
                    <TilePiece id={slot} cols={cols} rows={rows} scale={1} />
                  </div>
                ) : (
                  <>
                    {ghost > 0 && (
                      <div className="absolute inset-0" style={{ opacity: ghost }}>
                        <TilePiece id={slot} cols={cols} rows={rows} scale={1} />
                      </div>
                    )}
                    {selected !== null && <span className="relative text-2xl opacity-60">👆</span>}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* HUD */}
      <div className="chip text-grape-800">
        🧩 <span dir="ltr">{placed.length} / {total}</span>
      </div>

      {/* tray of shuffled tiles */}
      <div className="flex min-h-[64px] w-full flex-wrap items-center justify-center gap-1" dir="ltr">
        {tray
          .filter((id) => !placed.includes(id))
          .map((id) => {
            const isSel = selected === id;
            return (
              <button
                key={id}
                type="button"
                aria-label="חתיכת מפה"
                aria-pressed={isSel}
                onClick={() => pickTile(id)}
                className={`cursor-pointer overflow-hidden rounded-lg border-2 transition-transform duration-150 ${
                  isSel ? "z-10 -translate-y-1.5 scale-110 border-candy shadow-pop ring-4 ring-sun" : "border-white shadow-pop"
                }`}
              >
                <TilePiece id={id} cols={cols} rows={rows} scale={trayScale} />
              </button>
            );
          })}
        {done && <span className="animate-pop font-display text-2xl font-bold text-grape-800">🗺️ ✨ 💎</span>}
      </div>
    </div>
  );
}

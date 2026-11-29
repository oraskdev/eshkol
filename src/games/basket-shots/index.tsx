"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const SHOTS = 8;
const MIN_SCORE = 3;
const BENCH = 5;
/** How far outside the green zone still counts as "almost" (rim bounce). */
const NEAR = 0.12;

const LEVELS: Record<Difficulty, { half: number; speed: number }> = {
  // half = half-width of the green zone (0..0.5), speed = sweeps per second
  easy: { half: 0.2, speed: 0.5 },
  medium: { half: 0.13, speed: 0.7 },
  hard: { half: 0.08, speed: 1 },
};

/* ---------- the stars of the game ---------- */

type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { name: "דובי", emoji: "🐻" },
  { name: "קיפי", emoji: "🦔" },
  { name: "ארנבי", emoji: "🐰" },
  { name: "נמרי", emoji: "🐯" },
  { name: "פילי", emoji: "🐘" },
];

/** Real classmates first; friendly emoji characters fill the gaps. */
function fillCast(kids: Classmate[], n: number): Star[] {
  const stars: Star[] = kids.slice(0, n).map((k) => ({ key: k.id, name: k.name, kid: k, emoji: "" }));
  for (let i = 0; stars.length < n; i++) {
    const f = FRIENDS[i % FRIENDS.length];
    stars.push({ key: `friend-${i}`, name: f.name, kid: null, emoji: f.emoji });
  }
  return stars;
}

function Face({ star, size }: { star: Star; size: number }) {
  if (star.kid) return <KidFace kid={star.kid} size={size} />;
  return (
    <span
      className="flex items-center justify-center rounded-full border-2 border-white bg-grape-100 leading-none"
      style={{ width: size, height: size, fontSize: size * 0.58 }}
    >
      {star.emoji}
    </span>
  );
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

type Result = "in" | "rim" | "miss";
type Shot = { result: Result; dir: number };
type DotState = "todo" | "in" | "tried";

/** Ball flight (px offsets from its resting spot) for every kind of shot. */
function flight(shot: Shot) {
  const d = shot.dir;
  if (shot.result === "in") {
    return { x: [0, 0, 0, 0], y: [0, -158, -118, -62], scale: [1, 0.74, 0.66, 0.6], opacity: [1, 1, 1, 0], rotate: [0, 200, 300, 360] };
  }
  if (shot.result === "rim") {
    return { x: [0, d * 24, d * 46, d * 96], y: [0, -160, -138, -30], scale: [1, 0.74, 0.7, 0.8], opacity: [1, 1, 1, 0], rotate: [0, 200, 300, 480] };
  }
  return { x: [0, d * 70, d * 100, d * 128], y: [0, -164, -120, -30], scale: [1, 0.74, 0.74, 0.8], opacity: [1, 1, 1, 0], rotate: [0, 200, 300, 480] };
}

export default function BasketShotsGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, className } = useClass();
  const [bench] = useState<Star[]>(() => fillCast(pickClassmates(classmates, BENCH, { includeMe: true }), BENCH));
  const level = LEVELS[difficulty];

  const [shotIndex, setShotIndex] = useState(0);
  const [shot, setShot] = useState<Shot | null>(null);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: SHOTS }, () => "todo" as DotState));
  const [cheer, setCheer] = useState<{ n: number; text: string; happy: boolean }>({ n: 0, text: "", happy: false });
  const [swish, setSwish] = useState(0);

  const markerRef = useRef<HTMLSpanElement>(null);
  const posRef = useRef(0.1);
  const clockRef = useRef(0.1);
  const basketsRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const aiming = shot === null;

  // the sliding marker: a triangle wave driven by requestAnimationFrame
  useEffect(() => {
    if (!aiming) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clockRef.current = (clockRef.current + dt * level.speed) % 2;
      const pos = 1 - Math.abs(clockRef.current - 1);
      posRef.current = pos;
      if (markerRef.current) markerRef.current.style.left = `${pos * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [aiming, level.speed]);

  const shoot = () => {
    if (!aiming || finished.current) return;
    const offset = posRef.current - 0.5;
    const distance = Math.abs(offset);
    const result: Result = distance <= level.half ? "in" : distance <= level.half + NEAR ? "rim" : "miss";
    const current = shotIndex;
    const last = current === SHOTS - 1;
    if (last) finished.current = true;
    sound("tap");
    setShot({ result, dir: offset >= 0 ? 1 : -1 });

    later(() => {
      if (result === "in") {
        basketsRef.current += 1;
        sound("good");
        setSwish((s) => s + 1);
        setCheer((c) => ({ n: c.n + 1, text: "יש! סל! 🎉", happy: true }));
      } else {
        sound("pop");
        setCheer((c) => ({ n: c.n + 1, text: result === "rim" ? "כמעט! ננסה שוב!" : "ננסה שוב! 💪", happy: false }));
      }
      setDots((d) => d.map((s, i) => (i === current ? (result === "in" ? "in" : "tried") : s)));
    }, 620);

    later(() => {
      if (last) {
        sound("win");
        onFinish({ score: Math.min(SHOTS, Math.max(MIN_SCORE, basketsRef.current)), maxScore: SHOTS });
      } else {
        setShot(null);
        setShotIndex(current + 1);
      }
    }, last ? 1900 : 1500);
  };

  const zoneLeft = (0.5 - level.half) * 100;
  const zoneWidth = level.half * 200;
  const nearLeft = (0.5 - level.half - NEAR) * 100;
  const nearWidth = (level.half + NEAR) * 200;
  const team = className ? `קבוצת כיתה ${className}` : "הקבוצה שלנו";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* HUD */}
      <div className="flex w-full items-center justify-between gap-2">
        <span className="chip max-w-[55%] truncate text-grape-800">🏀 {team}</span>
        <div className="flex items-center gap-1" dir="ltr" aria-label={`זריקה ${Math.min(shotIndex + 1, SHOTS)} מתוך ${SHOTS}`}>
          {dots.map((state, i) => (
            <span
              key={i}
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] leading-none transition-all ${
                state === "in" ? "bg-sun" : state === "tried" ? "bg-grape-300" : i === shotIndex ? "bg-white ring-2 ring-grape-400" : "bg-grape-100"
              }`}
            >
              {state === "in" ? "🏀" : ""}
            </span>
          ))}
        </div>
      </div>

      {/* the court */}
      <div
        dir="ltr"
        className="relative h-[220px] w-full overflow-hidden rounded-3xl border-2 border-white shadow-pop"
        style={{ background: "linear-gradient(180deg, #bfe9ff 0%, #e6f6ff 62%, #ffb86b 62%, #ff9a47 100%)" }}
      >
        {/* backboard + hoop */}
        <div className="absolute left-1/2 top-3 h-[58px] w-[104px] -translate-x-1/2 rounded-xl border-4 border-grape-700 bg-white">
          <div className="absolute bottom-1 left-1/2 h-7 w-10 -translate-x-1/2 rounded-sm border-[3px] border-candy" />
        </div>
        <motion.div
          key={swish}
          className="absolute left-1/2 top-[66px] -ml-[34px] w-[68px]"
          animate={swish > 0 ? { scaleY: [1, 1.25, 0.92, 1] } : undefined}
          transition={{ duration: 0.5 }}
          style={{ transformOrigin: "top" }}
        >
          <div className="h-2.5 rounded-full bg-tangerine ring-2 ring-[#c2410c]" />
          <div
            className="mx-auto h-9 w-[54px] rounded-b-2xl border-x-2 border-b-2 border-white/90"
            style={{
              background:
                "repeating-linear-gradient(60deg, transparent 0 6px, rgb(255 255 255 / 0.95) 6px 8px), repeating-linear-gradient(-60deg, transparent 0 6px, rgb(255 255 255 / 0.95) 6px 8px)",
            }}
          />
        </motion.div>

        {/* the ball */}
        <motion.div
          key={shotIndex}
          className="absolute bottom-2 left-1/2 -ml-6 flex h-12 w-12 items-center justify-center text-5xl leading-none"
          initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
          animate={shot ? flight(shot) : { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
          transition={shot ? { duration: 1.05, times: [0, 0.5, 0.68, 1], ease: "easeInOut" } : { duration: 0.25 }}
        >
          🏀
        </motion.div>

        {/* cheer bubble */}
        {cheer.n > 0 && !aiming && (
          <div
            key={cheer.n}
            className={`animate-pop absolute inset-x-0 bottom-3 mx-auto w-fit rounded-2xl px-4 py-1.5 font-display text-xl font-bold shadow-pop ${
              cheer.happy ? "bg-sun text-grape-900" : "bg-white text-grape-700"
            }`}
            dir="rtl"
            aria-live="polite"
          >
            {cheer.text}
          </div>
        )}
      </div>

      {/* aim meter */}
      <div dir="ltr" className="relative h-9 w-full overflow-hidden rounded-full border-4 border-white bg-grape-200 shadow-pop" aria-hidden>
        <span className="absolute inset-y-0 bg-sun/80" style={{ left: `${nearLeft}%`, width: `${nearWidth}%` }} />
        <span className="absolute inset-y-0 bg-leaf" style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }} />
        <span className="absolute inset-y-0 left-1/2 flex w-0 items-center justify-center text-base leading-none">🎯</span>
        <span ref={markerRef} className="absolute inset-y-0 w-0" style={{ left: "10%" }}>
          <span className="absolute inset-y-0 -left-1.5 w-3 rounded-full bg-grape-800 ring-2 ring-white" />
        </span>
      </div>

      <button type="button" disabled={!aiming} onClick={shoot} className="btn3d btn-sun h-[72px] w-full text-3xl">
        זריקה! 🏀
      </button>

      {/* the bench */}
      <div className="flex w-full items-end justify-center gap-1.5">
        {bench.map((star, i) => (
          <motion.div
            key={`${star.key}-${cheer.n}`}
            className="flex w-[60px] flex-col items-center gap-0.5"
            animate={cheer.n > 0 && cheer.happy ? { y: [0, -18, 0, -9, 0] } : cheer.n > 0 ? { rotate: [0, -5, 5, 0] } : undefined}
            transition={{ duration: 0.7, delay: i * 0.06 }}
          >
            <Face star={star} size={46} />
            <span className="max-w-full truncate text-[11px] font-bold text-grape-800">{star.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

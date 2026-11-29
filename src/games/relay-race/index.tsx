"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const LEGS = 4;
const CROWD = 6;

const TAPS_PER_LEG: Record<Difficulty, number> = { easy: 8, medium: 12, hard: 16 };
/** Baton pass: half-width of the (very forgiving) meeting zone and marker speed in sweeps per second. */
const PASS: Record<Difficulty, { half: number; speed: number }> = {
  easy: { half: 0.32, speed: 0.4 },
  medium: { half: 0.27, speed: 0.48 },
  hard: { half: 0.22, speed: 0.56 },
};

/* ---------- the stars of the game ---------- */

type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { name: "דובי", emoji: "🐻" },
  { name: "קיפי", emoji: "🦔" },
  { name: "ארנבי", emoji: "🐰" },
  { name: "נמרי", emoji: "🐯" },
  { name: "פילי", emoji: "🐘" },
  { name: "שועלי", emoji: "🦊" },
];

/** Real classmates first; friendly emoji characters fill the gaps. */
function fillCast(kids: Classmate[], n: number, offset = 0): Star[] {
  const stars: Star[] = kids.slice(0, n).map((k) => ({ key: k.id, name: k.name, kid: k, emoji: "" }));
  for (let i = 0; stars.length < n; i++) {
    const f = FRIENDS[(i + offset) % FRIENDS.length];
    stars.push({ key: `friend-${offset}-${i}`, name: f.name, kid: null, emoji: f.emoji });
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

type Phase = "run" | "pass" | "done";

const RUNNER = 52;

export default function RelayRaceGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [team] = useState(() => {
    const picked = pickClassmates(classmates, LEGS, { includeMe: true });
    const ids = new Set(picked.map((k) => k.id));
    const others = pickClassmates(
      classmates.filter((k) => !ids.has(k.id)),
      CROWD,
    );
    return {
      runners: fillCast(picked, LEGS),
      // an emoji crowd only when no other classmate is around
      crowd: others.length > 0 ? fillCast(others, others.length) : fillCast([], 4, 4),
    };
  });
  const need = TAPS_PER_LEG[difficulty];
  const pass = PASS[difficulty];

  const [leg, setLeg] = useState(0);
  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState<Phase>("run");
  const [bubble, setBubble] = useState<{ n: number; text: string }>({ n: 0, text: "" });
  const [sunGo, setSunGo] = useState(false);

  const markerRef = useRef<HTMLSpanElement>(null);
  const posRef = useRef(0);
  const clockRef = useRef(0);
  const cleanPasses = useRef(true);
  const finished = useRef(false);
  const later = useTimers();

  // the clock sun slowly crosses the sky — it is only scenery, nobody ever runs out of time
  useEffect(() => {
    const id = requestAnimationFrame(() => setSunGo(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // baton pass: the giver slides back and forth past the waiting runner
  useEffect(() => {
    if (phase !== "pass") return;
    let raf = 0;
    let last = performance.now();
    clockRef.current = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clockRef.current = (clockRef.current + dt * pass.speed) % 2;
      const pos = 1 - Math.abs(clockRef.current - 1);
      posRef.current = pos;
      if (markerRef.current) markerRef.current.style.left = `${pos * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, pass.speed]);

  const say = (text: string) => setBubble((b) => ({ n: b.n + 1, text }));

  const run = () => {
    if (phase !== "run" || finished.current) return;
    const next = taps + 1;
    sound("tap");
    setTaps(next);
    if (next < need) return;

    if (leg === LEGS - 1) {
      finished.current = true;
      sound("good");
      setPhase("done");
      later(() => {
        sound("win");
        onFinish({ score: LEGS + (cleanPasses.current ? 1 : 0), maxScore: LEGS + 1 });
      }, 2600);
    } else {
      sound("pop");
      setPhase("pass");
      say("מוסרים את המקל!");
    }
  };

  const handOver = () => {
    if (phase !== "pass" || finished.current) return;
    if (Math.abs(posRef.current - 0.5) <= pass.half) {
      sound("good");
      setLeg(leg + 1);
      setTaps(0);
      setPhase("run");
      say("יופי! רוצו! 💨");
    } else {
      cleanPasses.current = false;
      sound("pop");
      say("עוד פעם! 🙂");
    }
  };

  const done = phase === "done";
  const runner = team.runners[leg];
  const nextRunner = leg < LEGS - 1 ? team.runners[leg + 1] : null;
  const progress = done ? 1 : (leg + Math.min(taps, need) / need) / LEGS;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* the stadium */}
      <div
        className="relative h-[214px] w-full overflow-hidden rounded-3xl border-2 border-white shadow-pop"
        style={{ background: "linear-gradient(180deg, #bfe9ff 0%, #e8f7ff 50%, #8fe3a8 50%, #5fd086 100%)" }}
      >
        {/* clock sun */}
        <span
          className="absolute top-1.5 text-3xl leading-none"
          style={{ right: sunGo ? "84%" : "4%", transition: "right 90s linear" }}
          aria-hidden
        >
          ☀️
        </span>

        {/* the crowd */}
        <div className="absolute inset-x-2 top-9 flex items-end justify-center gap-1">
          {team.crowd.map((star, i) => (
            <div
              key={star.key}
              className={done ? "animate-grape" : "animate-float"}
              style={{ animationDelay: `${i * 0.25}s` }}
            >
              <Face star={star} size={38} />
            </div>
          ))}
        </div>

        {/* speech bubble */}
        <div className="absolute inset-x-0 top-[84px] flex justify-center" aria-live="polite">
          {done ? (
            <span className="animate-pop rounded-2xl bg-sun px-3 py-1 font-display text-lg font-bold text-grape-900 shadow-pop">
              כל הכיתה ניצחה ביחד! 🎉
            </span>
          ) : bubble.n > 0 ? (
            <span key={bubble.n} className="animate-pop rounded-2xl bg-white px-3 py-1 font-display text-base font-bold text-grape-700 shadow-pop">
              {bubble.text}
            </span>
          ) : (
            <span className="rounded-2xl bg-white/80 px-3 py-1 font-display text-base font-bold text-grape-700">רצים ביחד עד הדגל!</span>
          )}
        </div>

        {/* the track: runs from the right to the flag on the left */}
        <div className="absolute inset-x-3 bottom-3 h-[72px] rounded-2xl border-2 border-white bg-tangerine/90">
          <div className="absolute inset-0 flex">
            {Array.from({ length: LEGS }, (_, i) => (
              <span key={i} className={`h-full flex-1 ${i > 0 ? "border-s-2 border-dashed border-white/80" : ""}`} />
            ))}
          </div>
          <span className="absolute -top-4 left-0 text-3xl leading-none" aria-hidden>
            🏁
          </span>
          <div className="absolute inset-y-0 left-1 right-1">
            <div
              className="absolute bottom-2 transition-[right] duration-200 ease-out"
              style={{ right: `calc(${progress} * (100% - ${RUNNER}px))` }}
            >
              <motion.div
                key={done ? "done" : `${leg}-${taps}`}
                animate={done ? { y: [0, -16, 0, -10, 0] } : taps > 0 ? { y: [0, -9, 0], rotate: [0, -6, 0] } : undefined}
                transition={{ duration: done ? 0.9 : 0.22 }}
                className="relative"
              >
                <Face star={done ? team.runners[LEGS - 1] : runner} size={RUNNER} />
                {done ? (
                  <span className="absolute -bottom-1 -left-2 text-lg leading-none" aria-hidden>
                    🏆
                  </span>
                ) : (
                  <span className="absolute bottom-1 -left-2.5 block h-2 w-6 rotate-45 rounded-full bg-candy ring-2 ring-white" aria-hidden />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* the team */}
      <div className="grid w-full grid-cols-4 gap-1.5">
        {team.runners.map((star, i) => {
          const state = done || i < leg ? "done" : i === leg ? "now" : "wait";
          return (
            <div
              key={star.key}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition-all ${
                state === "now" ? "bg-white shadow-pop ring-4 ring-sun" : state === "done" ? "bg-leaf/25" : "bg-white/60"
              } ${done ? "animate-grape" : ""}`}
              style={done ? { animationDelay: `${i * 0.15}s` } : undefined}
            >
              <Face star={star} size={44} />
              <span className="max-w-full truncate text-xs font-bold text-grape-800">{star.name}</span>
              <span className="text-sm leading-none" aria-hidden>
                {state === "done" ? "✅" : state === "now" ? "👟" : "⏳"}
              </span>
            </div>
          );
        })}
      </div>

      {/* controls */}
      {phase === "pass" && nextRunner ? (
        <>
          <div dir="ltr" className="relative h-14 w-full rounded-full border-4 border-white bg-grape-200 shadow-pop">
            <span
              className="absolute inset-y-0 rounded-full bg-leaf"
              style={{ left: `${(0.5 - pass.half) * 100}%`, width: `${pass.half * 200}%` }}
            />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <Face star={nextRunner} size={44} />
            </span>
            <span ref={markerRef} className="absolute inset-y-0 w-0" style={{ left: "0%" }}>
              <span className="absolute -left-[20px] top-1/2 -translate-y-1/2 opacity-95">
                <Face star={runner} size={40} />
              </span>
            </span>
          </div>
          <button type="button" onClick={handOver} className="btn3d btn-leaf h-[76px] w-full text-3xl">
            מוסרים! 🤝
          </button>
        </>
      ) : (
        <>
          <div className="h-4 w-full overflow-hidden rounded-full border-2 border-white bg-grape-100" dir="rtl" aria-hidden>
            <div className="h-full rounded-full bg-sun transition-all duration-200" style={{ width: `${progress * 100}%` }} />
          </div>
          <button type="button" disabled={done} onClick={run} className="btn3d btn-sun h-[76px] w-full text-3xl">
            {done ? "🎉🎉🎉" : "רוצו! 👟"}
          </button>
        </>
      )}
    </div>
  );
}

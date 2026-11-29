"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { GAME_LOADERS } from "./loaders";
import { DIFFICULTIES, type Difficulty, type GameProps, type GameResult } from "@/lib/games/types";
import { BREAK_SUGGESTION_MINUTES } from "@/lib/games/rewards";
import { finishGameAction, type FinishResult } from "@/app/world/actions";
import { useSound } from "@/components/ui/sound";
import { celebrate } from "@/components/ui/confetti";
import { LoadingGrapes } from "@/components/ui/Loading";
import { ClassProvider, type ClassInfo } from "./class-context";

type Phase = "menu" | "loading" | "playing" | "saving" | "done";

const PLAY_CLOCK_KEY = "eshkol_play_started";

/**
 * Wraps every mini-game: difficulty picker → lazy load → play → rewards.
 * Games only implement GameProps; everything around them lives here.
 */
export function GameShell({ slug, title, emoji, description, classInfo }: { slug: string; title: string; emoji: string; description: string; classInfo: ClassInfo }) {
  const [phase, setPhase] = useState<Phase>("menu");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [Game, setGame] = useState<ComponentType<GameProps> | null>(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [needBreak, setNeedBreak] = useState(false);
  const startedAt = useRef(0);
  const { play } = useSound();

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(PLAY_CLOCK_KEY)) sessionStorage.setItem(PLAY_CLOCK_KEY, String(Date.now()));
    } catch {}
  }, []);

  const start = useCallback(
    async (d: Difficulty) => {
      play("tap");
      setDifficulty(d);
      setResult(null);
      setPhase("loading");
      if (!Game) {
        const mod = await GAME_LOADERS[slug]();
        setGame(() => mod.default);
      }
      startedAt.current = Date.now();
      setRound((r) => r + 1);
      setPhase("playing");
    },
    [Game, slug, play],
  );

  const onFinish = useCallback(
    async (r: GameResult) => {
      setPhase("saving");
      let res: FinishResult;
      try {
        res = await finishGameAction({ slug, difficulty, score: r.score, maxScore: r.maxScore, durationSec: Math.round((Date.now() - startedAt.current) / 1000) });
      } catch {
        res = { error: true };
      }
      setResult(res);
      setPhase("done");
      celebrate();
      try {
        const began = Number(sessionStorage.getItem(PLAY_CLOCK_KEY) || Date.now());
        setNeedBreak(Date.now() - began > BREAK_SUGGESTION_MINUTES * 60_000);
      } catch {}
    },
    [slug, difficulty],
  );

  if (phase === "menu") {
    return (
      <div className="card3d animate-pop flex flex-col items-center gap-3 p-6 text-center">
        <span className="animate-float text-8xl">{emoji}</span>
        <h1 className="text-4xl font-bold text-grape-800">{title}</h1>
        <p className="max-w-sm text-lg text-ink/75">{description}</p>
        <p className="mt-2 font-display text-xl font-semibold">בוחרים רמה ומתחילים:</p>
        <div className="flex w-full max-w-xs flex-col gap-3">
          {DIFFICULTIES.map((d, i) => (
            <button key={d.key} onClick={() => start(d.key)} className={`btn3d text-2xl ${["btn-leaf", "btn-sun", "btn-candy"][i]}`}>
              {d.emoji} {d.labelHe}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === "loading" || !Game) return <LoadingGrapes line={3} />;

  if (phase === "playing" || phase === "saving") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-grape-800">{emoji} {title}</h1>
          <button onClick={() => setPhase("menu")} className="chip cursor-pointer">✖ יציאה</button>
        </div>
        <div className={phase === "saving" ? "pointer-events-none opacity-60" : ""}>
          <ClassProvider value={classInfo}>
            <Game key={round} difficulty={difficulty} onFinish={onFinish} sound={play} />
          </ClassProvider>
        </div>
      </div>
    );
  }

  // done
  const ok = result && "stars" in result ? result : null;
  const stars = ok?.stars ?? 0;
  return (
    <div className="card3d animate-pop flex flex-col items-center gap-3 p-6 text-center">
      <span className="text-7xl">🎉</span>
      <h2 className="text-4xl font-bold text-grape-800">כל הכבוד!</h2>
      {ok ? (
        <>
          <div className="flex gap-1 text-6xl" aria-label={`${stars} כוכבים`}>
            {[1, 2, 3].map((i) => (
              <span key={i} className="animate-pop" style={{ animationDelay: `${i * 180}ms`, filter: i <= ok.stars ? "none" : "grayscale(1) opacity(0.3)" }}>⭐</span>
            ))}
          </div>
          <p className="font-display text-xl font-semibold">
            {ok.coins > 0 ? <>הרווחת {ok.stars === 1 ? "כוכב אחד" : `${ok.stars} כוכבים`} ו־{ok.coins} מטבעות 🪙</> : <>שיחקת יפה! עוד רגע יהיו גם מטבעות 😊</>}
          </p>
          {ok.petLeveledUp && <p className="chip bg-leaf text-white">🐾 חיית המחמד שלך עלתה רמה!</p>}
          {ok.missionsCompleted.map((m) => (
            <p key={m} className="chip bg-sky2 text-white">✅ משימה הושלמה: {m}</p>
          ))}
          {ok.newBadges.map((b) => (
            <div key={b.key} className="animate-pop flex items-center gap-2 rounded-2xl bg-gradient-to-l from-sun to-tangerine px-4 py-2 font-display text-lg font-semibold text-ink shadow-pop">
              <span className="text-3xl">{b.emoji}</span> {b.isCertificate ? "תעודה חדשה" : "הישג חדש"}: {b.titleHe}
            </div>
          ))}
        </>
      ) : result && "preview" in result && result.preview ? (
        <p className="text-ink/70">מצב תצוגה מקדימה — ההתקדמות לא נשמרת.</p>
      ) : (
        <p className="text-ink/70">לא הצלחנו לשמור הפעם, אבל שיחקת נהדר!</p>
      )}
      {needBreak && (
        <p className="rounded-2xl bg-sky-50 px-4 py-2 text-sky-800">🌈 שיחקנו כבר הרבה זמן. אולי עכשיו הפסקה קטנה — לשתות מים ולמתוח את הגוף?</p>
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button onClick={() => start(difficulty)} className="btn3d btn-leaf">שוב! 🔁</button>
        <button onClick={() => setPhase("menu")} className="btn3d btn-ghost">רמה אחרת</button>
        <Link href="/world/games" className="btn3d btn-sky">עוד משחקים</Link>
      </div>
    </div>
  );
}

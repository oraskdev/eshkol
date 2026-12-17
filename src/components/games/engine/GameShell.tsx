"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyHit, applyMiss, applyRound, clock, defaultStars, isOutOfLives, multiplier, newRun,
  readBest, readSoundOn, saveBest, saveSoundOn, timeBonus, type Run,
} from "./core";
import { playSfx, setSoundEnabled, type Sfx } from "./sound";
import { useCountdown, useReducedMotion } from "./hooks";
import type { GameApi, GameDef } from "./types";
import "./arcade.css";

const store = () => (typeof window === "undefined" ? undefined : window.localStorage);

type Screen = "title" | "play" | "over";
type Result = { won: boolean; stars: number; score: number; best: number; newBest: boolean; reason: string; bonus: number };
type Popup = { id: number; text: string; x: number; y: number; bad?: boolean };

function logPlay(slug: string) {
  // Signed-in learners keep their activity history; anonymous play sends nothing.
  fetch("/api/learning/auth", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : null))
    .then((s) =>
      s?.signedIn
        ? fetch("/api/learning/action", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug: "game-" + slug, action: "play" }),
          })
        : null,
    )
    .catch(() => {});
}

function Clock({ seconds, running, onEnd, attempt, leftRef }: {
  seconds: number; running: boolean; onEnd: () => void; attempt: number; leftRef: React.MutableRefObject<number>;
}) {
  const left = useCountdown(seconds, running, onEnd, attempt);
  leftRef.current = left;
  const low = left <= 10;
  return (
    <span className={"arcade-chip arcade-clock" + (low ? " is-low" : "")} aria-label={"זמן שנותר " + Math.ceil(left) + " שניות"}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M10 7v4l3 2M8 2h4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
      <span dir="ltr">{clock(left)}</span>
      <i style={{ inlineSize: Math.round((left / seconds) * 100) + "%" }} aria-hidden="true" />
    </span>
  );
}

function Hearts({ lives, max }: { lives: number; max: number }) {
  return (
    <span className="arcade-chip arcade-hearts" aria-label={"לבבות: " + lives + " מתוך " + max}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} viewBox="0 0 24 22" aria-hidden="true" className={i < lives ? "" : "is-lost"}>
          <path d="M12 21 2.5 11.5A5.6 5.6 0 0 1 12 4a5.6 5.6 0 0 1 9.5 7.5Z" />
        </svg>
      ))}
    </span>
  );
}

function Star({ on, i }: { on: boolean; i: number }) {
  return (
    <svg viewBox="0 0 24 24" className={"arcade-star" + (on ? " is-on" : "")} style={{ animationDelay: i * 0.18 + "s" }} aria-hidden="true">
      <path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6Z" />
    </svg>
  );
}

const SoundIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor" />
    {on ? <path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      : <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
  </svg>
);

export function GameShell({ def }: { def: GameDef }) {
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState<Screen>("title");
  const [level, setLevel] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [run, setRun] = useState<Run>(() => newRun(def.lives));
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [flash, setFlash] = useState<"" | "hit" | "miss">("");
  const [message, setMessage] = useState("");
  const [sound, setSound] = useState(false);
  const [bests, setBests] = useState<number[]>([]);
  const runRef = useRef(run);
  const overRef = useRef(true);
  const leftRef = useRef(0);
  const logged = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const popId = useRef(0);
  const rounds = def.rounds(level);
  const seconds = def.seconds?.(level);

  useEffect(() => {
    const on = readSoundOn(store);
    setSound(on);
    setSoundEnabled(on);
    setBests(def.levels.map((_, i) => readBest(store, def.slug, i)));
  }, [def]);

  const commit = (next: Run) => {
    runRef.current = next;
    setRun(next);
  };
  const sfx = useCallback((name: Sfx) => playSfx(name), []);
  const announce = useCallback((text: string) => setMessage(text), []);
  const pulse = useCallback((kind: "hit" | "miss") => {
    setFlash(kind);
    window.setTimeout(() => setFlash((f) => (f === kind ? "" : f)), 380);
  }, []);
  const popup = useCallback((text: string, x: number, y: number, bad?: boolean) => {
    const id = ++popId.current;
    setPopups((p) => [...p.slice(-6), { id, text, x, y, bad }]);
    window.setTimeout(() => setPopups((p) => p.filter((q) => q.id !== id)), 900);
  }, []);

  const finish = useCallback((won: boolean, reason?: string) => {
    if (overRef.current) return;
    overRef.current = true;
    const r = runRef.current;
    const bonus = timeBonus(seconds ? leftRef.current : undefined, won);
    const score = r.score + bonus;
    const stars = won
      ? (def.stars ?? defaultStars)({ won, mistakes: r.mistakes, rounds, level, secondsLeft: seconds ? leftRef.current : undefined })
      : 0;
    const old = readBest(store, def.slug, level);
    const newBest = saveBest(store, def.slug, level, score);
    setBests((b) => b.map((v, i) => (i === level ? Math.max(v, score) : v)));
    setResult({ won, stars, score, best: Math.max(old, score), newBest, bonus, reason: reason ?? (won ? "עברתם את השלב!" : "") });
    setScreen("over");
    setPaused(false);
    playSfx(won ? "win" : "lose");
    setMessage((won ? "ניצחון! " : "המשחק נגמר. ") + "ניקוד " + score + ". " + stars + " כוכבים.");
  }, [def, level, rounds, seconds]);

  const api: GameApi = useMemo(() => ({
    level,
    round: run.round,
    rounds,
    paused,
    reducedMotion: reduced,
    hit(points = 10, at) {
      if (overRef.current) return;
      const before = multiplier(runRef.current.combo);
      const { run: next, gained } = applyHit(runRef.current, points);
      commit(next);
      const up = multiplier(next.combo) > before;
      playSfx(up ? "combo" : "good");
      pulse("hit");
      popup("+" + gained + (up ? " ×" + multiplier(next.combo) : ""), at?.x ?? 50, at?.y ?? 40);
    },
    miss(text) {
      if (overRef.current) return;
      const next = applyMiss(runRef.current, def.lives);
      commit(next);
      playSfx("bad");
      pulse("miss");
      if (text) setMessage(text);
      if (isOutOfLives(next, def.lives)) finish(false, "נגמרו הלבבות. נסו שוב!");
    },
    roundDone(text) {
      if (overRef.current) return;
      const next = applyRound(runRef.current);
      commit(next);
      if (next.round >= rounds) finish(true);
      else {
        playSfx("level");
        setMessage(text ?? "סבב " + next.round + " מתוך " + rounds + " הושלם");
      }
    },
    end(won, text) { finish(won, text); },
    announce,
    sfx,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [level, run.round, rounds, paused, reduced, attempt, finish]);

  function start(l = level) {
    setLevel(l);
    setAttempt((a) => a + 1);
    commit(newRun(def.lives));
    setResult(null);
    setPaused(false);
    setPopups([]);
    overRef.current = false;
    leftRef.current = def.seconds?.(l) ?? 0;
    setScreen("play");
    setMessage("המשחק התחיל: " + def.levels[l].name);
    playSfx("whoosh");
    if (!logged.current) {
      logged.current = true;
      logPlay(def.slug);
    }
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (screen === "over") requestAnimationFrame(() => again.current?.focus({ preventScroll: true }));
  }, [screen]);

  // Pause when the tab is hidden; resume only on the player's request.
  useEffect(() => {
    if (screen !== "play") return;
    const hide = () => { if (document.hidden) setPaused(true); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    return () => { document.removeEventListener("visibilitychange", hide); window.removeEventListener("blur", hide); };
  }, [screen]);
  useEffect(() => {
    if (screen !== "play") return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "p" || e.key === "P" || e.key === "פ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen]);
  useEffect(() => {
    if (screen === "play") setMessage(paused ? "המשחק מושהה" : "");
  }, [paused, screen]);

  function toggleSound() {
    const on = !sound;
    setSound(on);
    setSoundEnabled(on);
    saveSoundOn(store, on);
    if (on) playSfx("tap");
  }

  const Play = def.Play;
  const nextLevel = result?.won && level + 1 < def.levels.length ? level + 1 : null;

  return (
    <section
      className={"arcade" + (reduced ? " is-reduced" : "")}
      dir="rtl"
      data-arcade={def.slug}
      data-screen={screen}
      aria-label={"משחק: " + def.title}
      style={{ "--arcade-a": def.theme[0], "--arcade-b": def.theme[1] } as React.CSSProperties}
    >
      <header className="arcade-hud">
        <span className="arcade-chip arcade-score" aria-label={"ניקוד " + run.score}>
          <b data-testid="arcade-score">{run.score}</b> נק׳
        </span>
        {screen === "play" && run.combo >= 2 && (
          <span className="arcade-chip arcade-combo" key={run.combo}>רצף {run.combo}{multiplier(run.combo) > 1 ? " ×" + multiplier(run.combo) : ""}</span>
        )}
        {screen !== "title" && (
          <span className="arcade-chip" aria-label={"התקדמות " + run.round + " מתוך " + rounds}>
            {def.roundLabel ?? "סבב"} {Math.min(run.round + (screen === "play" ? 1 : 0), rounds)}/{rounds}
          </span>
        )}
        {def.lives > 0 && screen !== "title" && <Hearts lives={run.lives} max={def.lives} />}
        {seconds && screen === "play" && (
          <Clock seconds={seconds} running={!paused} attempt={attempt} leftRef={leftRef} onEnd={() => finish(false, "נגמר הזמן. נסו שוב!")} />
        )}
        <span className="arcade-tools">
          {screen === "play" && (
            <button type="button" className="arcade-icon" onClick={() => setPaused((p) => !p)} aria-label={paused ? "המשך משחק" : "השהיית משחק"}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M8 5v14l11-7Z" fill="currentColor" /> : <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" />}</svg>
            </button>
          )}
          <button type="button" className="arcade-icon" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "השתקת צלילים" : "הפעלת צלילים"}>
            <SoundIcon on={sound} />
          </button>
        </span>
      </header>

      {screen === "title" && (
        <div className="arcade-panel">
          <h2 className="arcade-title">{def.title}</h2>
          <p className="arcade-how">{def.howTo}</p>
          <p className="arcade-controls">{def.controls}</p>
          <fieldset className="arcade-levels">
            <legend>בחרו רמה</legend>
            {def.levels.map((l, i) => (
              <label key={l.name} className={i === level ? "is-chosen" : ""}>
                <input type="radio" name={def.slug + "-level"} checked={i === level} onChange={() => setLevel(i)} />
                <strong>{l.name}</strong>
                <small>{l.hint}</small>
                {bests[i] > 0 && <em>שיא: {bests[i]}</em>}
              </label>
            ))}
          </fieldset>
          <button type="button" className="arcade-start" onClick={() => start(level)} data-testid="arcade-start">
            התחילו לשחק
          </button>
        </div>
      )}

      {screen === "play" && (
        <div
          ref={stage}
          tabIndex={-1}
          className={"arcade-stage" + (flash ? " is-" + flash : "")}
          aria-label={def.title + ": " + def.levels[level].name}
        >
          <Play key={attempt} api={api} />
          {popups.map((p) => (
            <span key={p.id} className={"arcade-pop" + (p.bad ? " is-bad" : "")} style={{ left: p.x + "%", top: p.y + "%" }} aria-hidden="true">
              {p.text}
            </span>
          ))}
          {paused && (
            <div className="arcade-pause" role="dialog" aria-modal="true" aria-label="המשחק מושהה">
              <strong>מושהה</strong>
              <button type="button" className="arcade-start" onClick={() => { setPaused(false); stage.current?.focus({ preventScroll: true }); }} autoFocus>
                המשך
              </button>
              <button type="button" className="arcade-ghost" onClick={() => { overRef.current = true; setScreen("title"); }}>
                יציאה לבחירת רמה
              </button>
            </div>
          )}
        </div>
      )}

      {screen === "over" && result && (
        <div className={"arcade-panel arcade-over" + (result.won ? " is-won" : "")}>
          {result.won && !reduced && (
            <div className="arcade-confetti" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: (i * 37) % 100 + "%", animationDelay: (i % 6) * 0.12 + "s" }} />)}
            </div>
          )}
          <h2 className="arcade-title">{result.won ? "כל הכבוד!" : "כמעט!"}</h2>
          {result.reason && <p className="arcade-how">{result.reason}</p>}
          <div className="arcade-stars" aria-label={result.stars + " כוכבים מתוך 3"}>
            {[0, 1, 2].map((i) => <Star key={i} i={i} on={i < result.stars} />)}
          </div>
          <p className="arcade-final">
            ניקוד: <b data-testid="arcade-final">{result.score}</b>
            {result.bonus > 0 && <small> (כולל בונוס זמן {result.bonus})</small>}
          </p>
          <p className="arcade-best">{result.newBest ? "שיא חדש!" : "השיא שלכם: " + result.best}</p>
          <div className="arcade-actions">
            {nextLevel !== null && (
              <button type="button" className="arcade-start" onClick={() => start(nextLevel)}>
                לרמה הבאה: {def.levels[nextLevel].name}
              </button>
            )}
            <button ref={again} type="button" className={nextLevel !== null ? "arcade-ghost" : "arcade-start"} onClick={() => start(level)}>
              שחקו שוב
            </button>
            <button type="button" className="arcade-ghost" onClick={() => setScreen("title")}>
              בחירת רמה
            </button>
          </div>
        </div>
      )}
      <p className="arcade-sr" role="status" aria-live="polite" aria-atomic="true">{message}</p>
    </section>
  );
}

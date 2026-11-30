"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const MELODIES = 4;
const MELODY_LENGTH: Record<Difficulty, number> = { easy: 3, medium: 4, hard: 5 };
const NOTE_GAP = 650;
const LEAD_IN = 600;

/* ---------- the stars of the game ---------- */

type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { name: "דובי", emoji: "🐻" },
  { name: "קיפי", emoji: "🦔" },
  { name: "ארנבי", emoji: "🐰" },
  { name: "נמרי", emoji: "🐯" },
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

/* ---------- the band ---------- */

type Instrument = "drum" | "piano" | "guitar" | "bell";

const INSTRUMENTS: { id: Instrument; emoji: string; name: string }[] = [
  { id: "drum", emoji: "🥁", name: "תוף" },
  { id: "piano", emoji: "🎹", name: "פסנתר" },
  { id: "guitar", emoji: "🎸", name: "גיטרה" },
  { id: "bell", emoji: "🔔", name: "פעמון" },
];

/** 8 pads: the drum + a C-major pentatonic scale. `member` = index in INSTRUMENTS / the band. */
const PADS: { member: number; freq: number; colour: string; edge: string }[] = [
  { member: 0, freq: 0, colour: "#ff8a3d", edge: "#c2410c" },
  { member: 1, freq: 261.63, colour: "#ff5fa2", edge: "#b01560" },
  { member: 1, freq: 293.66, colour: "#f43f8e", edge: "#b01560" },
  { member: 1, freq: 329.63, colour: "#9b66fb", edge: "#4f1ba8" },
  { member: 2, freq: 392.0, colour: "#35b8ff", edge: "#0b64ad" },
  { member: 2, freq: 440.0, colour: "#1a9af0", edge: "#0b64ad" },
  { member: 3, freq: 523.25, colour: "#2fcf6f", edge: "#0e7a39" },
  { member: 3, freq: 587.33, colour: "#ffc531", edge: "#c97a00" },
];

function buildMelodies(difficulty: Difficulty): number[][] {
  const length = MELODY_LENGTH[difficulty];
  return Array.from({ length: MELODIES }, () => {
    const melody: number[] = [];
    while (melody.length < length) {
      const pad = Math.floor(Math.random() * PADS.length);
      if (pad !== melody[melody.length - 1]) melody.push(pad);
    }
    return melody;
  });
}

/* ---------- tiny Web Audio synth ---------- */

function createAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function playSound(ctx: AudioContext, instrument: Instrument, freq: number) {
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.connect(ctx.destination);

  if (instrument === "drum") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.18);
    out.gain.setValueAtTime(0.7, t);
    out.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(out);
    osc.start(t);
    osc.stop(t + 0.3);

    const length = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.25, t);
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(t);
    return;
  }

  const length = instrument === "bell" ? 1.1 : instrument === "piano" ? 0.6 : 0.5;
  const peak = instrument === "guitar" ? 0.16 : 0.3;
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(peak, t + 0.015);
  out.gain.exponentialRampToValueAtTime(0.001, t + length);

  const osc = ctx.createOscillator();
  osc.type = instrument === "piano" ? "triangle" : instrument === "guitar" ? "sawtooth" : "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (instrument === "guitar") {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, t);
    osc.connect(filter);
    filter.connect(out);
  } else {
    osc.connect(out);
  }
  osc.start(t);
  osc.stop(t + length + 0.05);

  if (instrument === "bell") {
    // a soft high partial makes the sine ring like a bell
    const partial = ctx.createOscillator();
    const partialGain = ctx.createGain();
    partial.type = "sine";
    partial.frequency.setValueAtTime(freq * 2.76, t);
    partialGain.gain.setValueAtTime(0.08, t);
    partialGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    partial.connect(partialGain);
    partialGain.connect(ctx.destination);
    partial.start(t);
    partial.stop(t + 0.55);
  }
}

type Mode = "free" | "follow";
type Turn = "listen" | "play" | "cheer";

export default function MusicMakerGame({ difficulty, onFinish, sound: shellSound }: GameProps) {
  const { classmates } = useClass();
  const [band] = useState<Star[]>(() => fillCast(pickClassmates(classmates, 4, { includeMe: true }), 4));
  const [melodies] = useState<number[][]>(() => buildMelodies(difficulty));

  const [soundOn, setSoundOn] = useState(false);
  const [mode, setMode] = useState<Mode>("free");
  const [melodyIndex, setMelodyIndex] = useState(0);
  const [turn, setTurn] = useState<Turn>("listen");
  const [step, setStep] = useState(0);
  const [solved, setSolved] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [lit, setLit] = useState<{ pad: number; n: number } | null>(null);
  const [bounce, setBounce] = useState<number[]>(() => [0, 0, 0, 0]);

  const audioRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(false);
  const flashCount = useRef(0);
  const playToken = useRef(0);
  const solvedRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();
  /** The game stays completely silent until its own sound switch is on. */
  const sound = (name: Parameters<GameProps["sound"]>[0]) => {
    if (soundOnRef.current) shellSound(name);
  };

  // one AudioContext for the whole round, closed when the game goes away
  useEffect(() => {
    return () => {
      playToken.current += 1;
      const ctx = audioRef.current;
      audioRef.current = null;
      if (ctx && ctx.state !== "closed") void ctx.close().catch(() => undefined);
    };
  }, []);

  /** Only ever called from a tap handler, so browsers allow the audio to start. */
  const wakeAudio = () => {
    if (!audioRef.current) audioRef.current = createAudio();
    const ctx = audioRef.current;
    if (ctx && ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  };

  const flash = (pad: number) => {
    const n = ++flashCount.current;
    const member = PADS[pad].member;
    setLit({ pad, n });
    setBounce((b) => b.map((count, i) => (i === member ? count + 1 : count)));
    later(() => setLit((current) => (current && current.n === n ? null : current)), 380);
    const ctx = audioRef.current;
    if (soundOnRef.current && ctx && ctx.state !== "closed") {
      try {
        playSound(ctx, INSTRUMENTS[member].id, PADS[pad].freq);
      } catch {
        // sound is a bonus — the pads keep working without it
      }
    }
  };

  const playMelody = (index: number) => {
    const token = ++playToken.current;
    const melody = melodies[index];
    setTurn("listen");
    setStep(0);
    melody.forEach((pad, i) => {
      later(() => {
        if (token === playToken.current) flash(pad);
      }, LEAD_IN + i * NOTE_GAP);
    });
    later(() => {
      if (token === playToken.current) setTurn("play");
    }, LEAD_IN + melody.length * NOTE_GAP - 150);
  };

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    playToken.current += 1;
    sound("win");
    onFinish({ score: Math.min(MELODIES, Math.max(1, solvedRef.current)), maxScore: MELODIES });
  };

  const toggleSound = () => {
    const next = !soundOn;
    soundOnRef.current = next;
    setSoundOn(next);
    if (next) wakeAudio();
  };

  const startBand = () => {
    if (finished.current) return;
    sound("pop");
    setMode("follow");
    setMelodyIndex(0);
    playMelody(0);
  };

  const tapPad = (pad: number) => {
    if (finished.current) return;
    if (mode === "follow" && turn !== "play") return;
    if (soundOnRef.current) wakeAudio();
    flash(pad);
    if (mode === "free") return;

    setAttempted(true);
    const melody = melodies[melodyIndex];
    if (pad !== melody[step]) {
      // no fuss — the band simply plays the tune again
      playMelody(melodyIndex);
      return;
    }
    if (step + 1 < melody.length) {
      setStep(step + 1);
      return;
    }

    solvedRef.current += 1;
    setSolved(solvedRef.current);
    setStep(melody.length);
    setTurn("cheer");
    sound("good");
    if (melodyIndex === MELODIES - 1) {
      later(finish, 1300);
    } else {
      const next = melodyIndex + 1;
      later(() => {
        if (finished.current) return;
        setMelodyIndex(next);
        playMelody(next);
      }, 1300);
    }
  };

  const leaderIndex = melodyIndex % band.length;
  const leader = band[leaderIndex];
  const melodyLength = melodies[melodyIndex].length;
  const status =
    mode === "free"
      ? "מנגנים חופשי! 🎶"
      : turn === "listen"
        ? `מקשיבים ל${leader.name}… 👂`
        : turn === "play"
          ? "עכשיו אנחנו! 🎵"
          : "כל הכבוד! איזו להקה! ⭐";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* in-game sound switch (off until the child or a parent turns it on) */}
      <div className="flex w-full items-center justify-between gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={toggleSound}
          className={`flex h-14 items-center gap-2 rounded-2xl border-2 px-3 font-display text-base font-bold transition-colors ${
            soundOn ? "border-leaf bg-leaf/20 text-grape-900" : "border-grape-200 bg-white/80 text-grape-600"
          }`}
        >
          <span className="text-xl leading-none">{soundOn ? "🔊" : "🔇"}</span>
          צלילים במשחק
          <span className={`relative h-6 w-11 rounded-full transition-colors ${soundOn ? "bg-leaf" : "bg-grape-200"}`} dir="ltr">
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${soundOn ? "left-[22px]" : "left-0.5"}`} />
          </span>
        </button>
        {mode === "follow" && (
          <div className="flex items-center gap-1" dir="ltr" aria-label={`מנגינה ${melodyIndex + 1} מתוך ${MELODIES}`}>
            {Array.from({ length: MELODIES }, (_, i) => (
              <span
                key={i}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm leading-none transition-all ${
                  i < solved ? "bg-sun shadow-pop" : i === melodyIndex ? "bg-white ring-4 ring-grape-400" : "bg-grape-100"
                }`}
              >
                {i < solved ? "🎵" : ""}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* the band */}
      <div className="grid w-full grid-cols-4 gap-1.5">
        {band.map((star, i) => {
          const leading = mode === "follow" && i === leaderIndex;
          return (
            <div
              key={star.key}
              className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition-all ${
                leading ? "bg-white shadow-pop ring-4 ring-sun" : "bg-white/60"
              }`}
            >
              <motion.div
                key={bounce[i]}
                animate={bounce[i] > 0 ? { y: [0, -14, 0], rotate: [0, i % 2 === 0 ? -8 : 8, 0] } : undefined}
                transition={{ duration: 0.32 }}
                className="relative"
              >
                <Face star={star} size={50} />
                {bounce[i] > 0 && (
                  <motion.span
                    className="pointer-events-none absolute -top-2 left-1/2 text-xl leading-none"
                    initial={{ opacity: 1, y: 0, x: "-50%" }}
                    animate={{ opacity: 0, y: -26, x: "-50%" }}
                    transition={{ duration: 0.7 }}
                    aria-hidden
                  >
                    🎵
                  </motion.span>
                )}
              </motion.div>
              <span className="max-w-full truncate text-xs font-bold text-grape-800">{star.name}</span>
              <span className="flex items-center gap-0.5 text-[11px] font-semibold text-grape-600">
                <span className="text-base leading-none">{INSTRUMENTS[i].emoji}</span>
                {INSTRUMENTS[i].name}
              </span>
            </div>
          );
        })}
      </div>

      {/* status + progress inside the current melody */}
      <div className="flex min-h-[52px] flex-col items-center justify-center gap-1">
        <p className="font-display text-xl font-semibold text-grape-700" aria-live="polite">
          {status}
        </p>
        {mode === "follow" && (
          <div className="flex items-center gap-1.5" dir="ltr" aria-hidden>
            {Array.from({ length: melodyLength }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full transition-colors ${i < step ? "bg-leaf" : "bg-grape-200"}`} />
            ))}
          </div>
        )}
      </div>

      {/* the pads */}
      <div className="grid w-full grid-cols-4 gap-2" dir="ltr">
        {PADS.map((pad, i) => {
          const on = lit?.pad === i;
          const waiting = mode === "follow" && turn !== "play";
          return (
            <button
              key={i}
              type="button"
              aria-label={`${INSTRUMENTS[pad.member].name} ${i}`}
              aria-disabled={waiting}
              onClick={() => tapPad(i)}
              className={`flex h-[70px] items-center justify-center rounded-2xl text-3xl leading-none transition-all duration-100 ${
                on ? "scale-105 brightness-125 ring-4 ring-white" : waiting ? "opacity-70" : "active:translate-y-1"
              }`}
              style={{
                background: pad.colour,
                boxShadow: on ? `0 0 0 0 ${pad.edge}, 0 0 22px 4px ${pad.colour}` : `0 5px 0 0 ${pad.edge}`,
              }}
            >
              <span className={on ? "animate-pop" : ""}>{on ? "🎵" : INSTRUMENTS[pad.member].emoji}</span>
            </button>
          );
        })}
      </div>

      {/* actions */}
      {mode === "free" ? (
        <button type="button" onClick={startBand} className="btn3d btn-candy h-16 w-full text-xl">
          מנגנים עם הלהקה 🎶
        </button>
      ) : (
        <div className="grid w-full grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={turn !== "play"}
            onClick={() => {
              sound("tap");
              playMelody(melodyIndex);
            }}
            className="btn3d btn-sky h-16 px-2 text-lg"
          >
            🔁 עוד פעם
          </button>
          <button type="button" disabled={!attempted} onClick={finish} className="btn3d btn-leaf h-16 px-2 text-lg">
            סיימתי לנגן 🎵
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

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
function fillCast(kids: Classmate[], n: number, offset = 0): Star[] {
  const stars: Star[] = kids.slice(0, n).map((k) => ({ key: k.id, name: k.name, kid: k, emoji: "" }));
  for (let i = 0; stars.length < n; i++) {
    const f = FRIENDS[(i + offset) % FRIENDS.length];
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

/* ---------- the cake ---------- */

const FLAVOURS = [
  { name: "שוקולד", emoji: "🍫", color: "#7b4a2d", shade: "#5d3620" },
  { name: "וניל", emoji: "🍦", color: "#ffe3a3", shade: "#f2c56b" },
  { name: "תות", emoji: "🍓", color: "#ff9cc0", shade: "#f76aa0" },
  { name: "לימון", emoji: "🍋", color: "#ffe14d", shade: "#f0c419" },
];

const FROSTINGS = [
  { name: "לבן", color: "#ffffff" },
  { name: "ורוד", color: "#ff8cc0" },
  { name: "תכלת", color: "#8ed8ff" },
  { name: "סגול", color: "#b995ff" },
  { name: "ירוק", color: "#8cf0b0" },
];

const TOPPINGS = [
  { emoji: "🍓", name: "תות" },
  { emoji: "🍬", name: "סוכריה" },
  { emoji: "✨", name: "נצנצים" },
  { emoji: "💖", name: "לב" },
  { emoji: "⭐", name: "כוכב" },
];

/** Free slots (in % of the cake box) used when a topping button is tapped. */
const SLOTS: [number, number][] = [
  [50, 36], [28, 38], [72, 38], [39, 52], [61, 52], [18, 56],
  [82, 56], [50, 66], [30, 72], [70, 72], [16, 78], [84, 78],
];
const MAX_TOPPINGS = 24;
const MIN_TOPPINGS = 3;

const STEPS = [
  { emoji: "🎂", label: "עוגה" },
  { emoji: "🍦", label: "קרם" },
  { emoji: "🍓", label: "קישוט" },
  { emoji: "🕯️", label: "נרות" },
];

type Topping = { id: number; emoji: string; x: number; y: number };
type Phase = "build" | "sing" | "blow" | "yay";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function CakeMakerGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates } = useClass();
  const [cast] = useState(() => {
    const others = classmates.filter((k) => !k.isMe);
    const birthdayKid = pickClassmates(others, 1)[0] ?? classmates[0] ?? null;
    const guests = pickClassmates(
      classmates.filter((k) => k.id !== birthdayKid?.id),
      4,
      { includeMe: true },
    );
    const birthday: Star = birthdayKid
      ? { key: birthdayKid.id, name: birthdayKid.name, kid: birthdayKid, emoji: "" }
      : { key: "friend-b", name: "חבר", emoji: "🦁", kid: null };
    return { birthday, guests: fillCast(guests, 4) };
  });

  const maxCandles = difficulty === "easy" ? 5 : 7;
  const [step, setStep] = useState(0);
  const [flavour, setFlavour] = useState<number | null>(null);
  const [frosting, setFrosting] = useState<number | null>(null);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [brush, setBrush] = useState(0);
  const [candles, setCandles] = useState(0);
  const [phase, setPhase] = useState<Phase>("build");
  const nextId = useRef(1);
  const finished = useRef(false);
  const later = useTimers();

  const building = phase === "build";
  const ready = flavour !== null && frosting !== null && toppings.length >= MIN_TOPPINGS;

  const addTopping = (emoji: string, x: number, y: number) => {
    if (!building || toppings.length >= MAX_TOPPINGS) return;
    sound("pop");
    const id = nextId.current++;
    setToppings((t) => [...t, { id, emoji, x, y }]);
  };

  const addAtSlot = (index: number) => {
    setBrush(index);
    const [x, y] = SLOTS[toppings.length % SLOTS.length];
    const lap = Math.floor(toppings.length / SLOTS.length);
    addTopping(TOPPINGS[index].emoji, x + lap * 5, y - lap * 5);
  };

  const tapCake = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!building || step !== 2) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 12, 88);
    const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 32, 82);
    addTopping(TOPPINGS[brush].emoji, x, y);
  };

  const undo = () => {
    if (!building || toppings.length === 0) return;
    sound("tap");
    setToppings((t) => t.slice(0, -1));
  };

  const finish = () => {
    if (!ready || finished.current) return;
    finished.current = true;
    if (candles === 0) setCandles(Math.min(3, maxCandles));
    sound("good");
    setPhase("sing");
    later(() => {
      sound("pop");
      setPhase("blow");
    }, 2800);
    later(() => setPhase("yay"), 3700);
    later(() => {
      sound("win");
      onFinish({ score: 1, maxScore: 1 });
    }, 5400);
  };

  const cakeColor = flavour === null ? "#f3ecff" : FLAVOURS[flavour].color;
  const cakeShade = flavour === null ? "#d6c2ff" : FLAVOURS[flavour].shade;
  const frostColor = frosting === null ? null : FROSTINGS[frosting].color;
  const flamesOn = phase !== "yay";

  const hint = !building
    ? ""
    : flavour === null
      ? "בוחרים עוגה"
      : frosting === null
        ? "בוחרים קרם"
        : toppings.length < MIN_TOPPINGS
          ? "מוסיפים קישוטים"
          : "איזה יופי! אפשר להוסיף עוד";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 select-none">
      {/* who is the cake for */}
      <div className="flex items-center justify-center gap-3">
        <div className={`relative ${phase === "yay" ? "animate-grape" : ""}`}>
          <span className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 -rotate-12 text-2xl leading-none">🥳</span>
          <Face star={cast.birthday} size={56} />
          {phase === "blow" && <span className="absolute -bottom-1 -left-5 animate-pop text-2xl leading-none">💨</span>}
        </div>
        <p className="font-display text-xl font-bold text-grape-800">מכינים עוגה ל{cast.birthday.name}! 🎂</p>
      </div>

      {/* the cake */}
      <div
        dir="ltr"
        onPointerDown={tapCake}
        aria-label="העוגה"
        className={`relative h-[190px] w-64 touch-manipulation ${building && step === 2 ? "cursor-pointer" : ""} ${
          phase === "sing" ? "animate-float" : ""
        }`}
      >
        {/* candles */}
        <div className="absolute inset-x-0 top-0 flex h-[52px] items-end justify-center gap-2.5">
          {Array.from({ length: candles }, (_, i) => (
            <div key={i} className="animate-pop flex flex-col items-center">
              <span
                className={`text-base leading-none transition-opacity duration-500 ${flamesOn ? "animate-wiggle opacity-100" : "opacity-0"}`}
              >
                🔥
              </span>
              <span
                className="block h-7 w-2 rounded-t-sm"
                style={{ background: "repeating-linear-gradient(135deg, #ff5fa2 0 5px, #ffffff 5px 10px)" }}
              />
            </div>
          ))}
        </div>
        {/* plate */}
        <div className="absolute inset-x-0 bottom-0 h-5 rounded-[50%] bg-white shadow-pop" />
        {/* body */}
        <div
          className={`absolute inset-x-4 bottom-2.5 top-[52px] overflow-hidden rounded-t-[28px] rounded-b-2xl border-4 transition-colors duration-300 ${
            flavour === null ? "border-dashed" : ""
          }`}
          style={{ background: cakeColor, borderColor: cakeShade }}
        >
          {/* middle cream line */}
          <div className="absolute inset-x-0 top-[62%] h-2 opacity-70" style={{ background: frostColor ?? cakeShade }} />
          {/* frosting with drips */}
          {frostColor && (
            <div className="animate-pop absolute inset-x-0 top-0">
              <div className="h-9" style={{ background: frostColor }} />
              <div className="flex justify-around">
                {[20, 30, 16, 34, 22, 28, 18].map((h, i) => (
                  <span key={i} className="block w-7 rounded-b-full" style={{ height: h, background: frostColor }} />
                ))}
              </div>
            </div>
          )}
        </div>
        {/* toppings */}
        {toppings.map((t) => (
          <span
            key={t.id}
            className="animate-pop pointer-events-none absolute -ml-3.5 -mt-3.5 flex h-7 w-7 items-center justify-center text-2xl leading-none"
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
          >
            {t.emoji}
          </span>
        ))}
      </div>

      {building ? (
        <>
          <p className="min-h-6 font-display text-base font-semibold text-grape-700" aria-live="polite">
            {hint}
          </p>

          {/* steps */}
          <div className="grid w-full grid-cols-4 gap-1.5">
            {STEPS.map((s, i) => {
              const done =
                i === 0 ? flavour !== null : i === 1 ? frosting !== null : i === 2 ? toppings.length >= MIN_TOPPINGS : candles > 0;
              return (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={step === i}
                  onClick={() => {
                    sound("tap");
                    setStep(i);
                  }}
                  className={`flex h-14 flex-col items-center justify-center rounded-2xl border-2 font-display text-sm font-bold transition-all ${
                    step === i ? "border-grape-500 bg-white text-grape-800 shadow-pop" : "border-transparent bg-white/60 text-grape-600"
                  }`}
                >
                  <span className="text-xl leading-none">{done ? "✅" : s.emoji}</span>
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* options of the current step */}
          <div className="card3d flex min-h-[84px] w-full items-center justify-center gap-2 p-2.5">
            {step === 0 &&
              FLAVOURS.map((f, i) => (
                <button
                  key={f.name}
                  type="button"
                  aria-label={f.name}
                  aria-pressed={flavour === i}
                  onClick={() => {
                    sound("tap");
                    setFlavour(i);
                    if (frosting === null) setStep(1);
                  }}
                  className={`flex h-16 flex-1 flex-col items-center justify-center rounded-2xl border-4 text-xs font-bold transition-transform active:scale-95 ${
                    flavour === i ? "scale-105 border-grape-500" : "border-white"
                  }`}
                  style={{ background: f.color, color: i === 0 ? "#fff" : "#4a2c00" }}
                >
                  <span className="text-2xl leading-none">{f.emoji}</span>
                  {f.name}
                </button>
              ))}

            {step === 1 &&
              FROSTINGS.map((f, i) => (
                <button
                  key={f.name}
                  type="button"
                  aria-label={`קרם ${f.name}`}
                  aria-pressed={frosting === i}
                  onClick={() => {
                    sound("tap");
                    setFrosting(i);
                    if (toppings.length === 0) setStep(2);
                  }}
                  className={`h-14 w-14 shrink-0 rounded-full border-4 shadow-pop transition-transform active:scale-95 ${
                    frosting === i ? "scale-110 border-grape-500" : "border-grape-200"
                  }`}
                  style={{ background: f.color }}
                />
              ))}

            {step === 2 && (
              <>
                {TOPPINGS.map((t, i) => (
                  <button
                    key={t.emoji}
                    type="button"
                    aria-label={t.name}
                    onClick={() => addAtSlot(i)}
                    className={`flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl border-4 bg-white text-3xl leading-none transition-transform active:scale-90 ${
                      brush === i ? "border-grape-500" : "border-grape-100"
                    }`}
                  >
                    {t.emoji}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="ביטול הקישוט האחרון"
                  disabled={toppings.length === 0}
                  onClick={undo}
                  className="flex h-14 w-12 shrink-0 items-center justify-center rounded-2xl bg-grape-100 text-2xl leading-none disabled:opacity-40"
                >
                  ↩️
                </button>
              </>
            )}

            {step === 3 && (
              <div className="flex w-full flex-col items-center gap-1.5">
                <p className="font-display text-base font-bold text-grape-800">כמה נרות?</p>
                <div className="flex w-full justify-center gap-1.5" dir="ltr">
                  {Array.from({ length: maxCandles }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={candles === n}
                      onClick={() => {
                        sound("tap");
                        setCandles(n);
                      }}
                      className={`h-14 min-w-0 max-w-14 flex-1 rounded-2xl border-4 font-display text-2xl font-bold transition-transform active:scale-90 ${
                        candles === n ? "border-grape-500 bg-sun text-grape-900" : "border-grape-100 bg-white text-grape-700"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button type="button" disabled={!ready} onClick={finish} className="btn3d btn-candy h-16 w-full text-2xl">
            העוגה מוכנה! 🎉
          </button>
        </>
      ) : (
        /* the party */
        <div className="flex w-full flex-col items-center gap-3 pt-1">
          <div className="card3d animate-pop px-5 py-3 text-center font-display text-2xl font-bold text-candy" aria-live="polite">
            {phase === "yay" ? `מזל טוב, ${cast.birthday.name}! 🎉` : "🎶 יום הולדת שמח 🎶"}
          </div>
          <div className="flex w-full items-end justify-center gap-2">
            {cast.guests.map((g, i) => (
              <div
                key={g.key}
                className={`flex w-[72px] flex-col items-center gap-1 ${phase === "yay" ? "animate-grape" : "animate-float"}`}
                style={{ animationDelay: `${i * 0.18}s` }}
              >
                <span className="text-xl leading-none">{phase === "yay" ? "👏" : "🎵"}</span>
                <Face star={g} size={56} />
                <span className="chip max-w-full truncate text-xs">{g.name}</span>
              </div>
            ))}
          </div>
          <p className="font-display text-lg font-semibold text-grape-700">
            {phase === "sing" ? "כולם שרים ביחד" : phase === "blow" ? "נושפים על הנרות… 💨" : "איזו עוגה יפה!"}
          </p>
        </div>
      )}
    </div>
  );
}

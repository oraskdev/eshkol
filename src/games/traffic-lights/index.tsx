"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const ROUNDS = 8;

/** A character of the game: a real classmate, or a friendly animal when the class list is empty. */
type Star = { key: string; name: string; kid: Classmate | null; emoji: string };

const FRIENDS = [
  { emoji: "🦊", name: "שועלי" },
  { emoji: "🐻", name: "דובי" },
  { emoji: "🐰", name: "ארנבי" },
  { emoji: "🐼", name: "פנדי" },
  { emoji: "🦁", name: "אריה" },
  { emoji: "🐸", name: "צפרדי" },
  { emoji: "🐱", name: "חתולי" },
  { emoji: "🐶", name: "כלבלבי" },
];

type Light = "red" | "green";
type Choice = "wait" | "cross";
type Round = { light: Light; car: boolean; star: Star; carEmoji: string };
type DotState = "todo" | "star" | "done";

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
    if (pool.length > 0) {
      const kid = pool[i % pool.length];
      return { key: `${kid.id}-${i}`, name: kid.name, kid, emoji: "" };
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

function buildRounds(difficulty: Difficulty, classmates: Classmate[]): Round[] {
  const stars = pickStars(classmates, ROUNDS);
  const cars = ["🚗", "🚙", "🚕", "🚌"];
  const plan: { light: Light; car: boolean }[] =
    difficulty === "easy"
      ? [
          ...Array.from({ length: 4 }, () => ({ light: "red" as Light, car: false })),
          ...Array.from({ length: 4 }, () => ({ light: "green" as Light, car: false })),
        ]
      : [
          { light: "red", car: true },
          { light: "red", car: false },
          { light: "red", car: Math.random() < 0.5 },
          { light: "green", car: true },
          { light: "green", car: true },
          { light: "green", car: false },
          { light: "green", car: false },
          { light: "green", car: false },
        ];
  return shuffle(plan).map((p, i) => ({ ...p, star: stars[i], carEmoji: cars[i % cars.length] }));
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

export default function TrafficLightsGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [rounds] = useState<Round[]>(() => buildRounds(difficulty, classmates));
  const [index, setIndex] = useState(0);
  const [resolving, setResolving] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [looked, setLooked] = useState(false);
  const [lightNow, setLightNow] = useState<Light | null>(null);
  const [carGone, setCarGone] = useState(false);
  const [crossed, setCrossed] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: ROUNDS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const later = useTimers();

  const round = rounds[index];
  const star = round.star;
  const showCars = difficulty !== "easy";
  const mustLook = difficulty === "hard";
  const light = lightNow ?? round.light;
  const carVisible = showCars && round.car && (!mustLook || looked || resolving);
  const correct: Choice = round.light === "green" && !round.car ? "cross" : "wait";
  const thanks = `${star.name}: תודה${me ? `, ${me.name}` : ""}! 💛`;

  const miss = (text: string, el: HTMLElement) => {
    sound("bad");
    shake(el);
    setMistakes((m) => m + 1);
    setNote(text);
  };

  const succeed = (choice: Choice) => {
    const firstTry = mistakes === 0;
    if (firstTry) scoreRef.current += 1;
    sound("good");
    setResolving(true);
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));

    let end: number;
    if (choice === "cross") {
      setNote("יופי! חוצים בבטחה 🚶");
      later(() => setCrossed(true), 150);
      later(() => setNote(thanks), 1200);
      end = 2300;
    } else {
      setNote("נכון! מחכים בסבלנות ✋");
      const base = round.car && showCars ? 1700 : 800;
      if (round.car && showCars) later(() => setCarGone(true), 600);
      later(() => {
        setLightNow("green");
        setNote("עכשיו ירוק והכביש פנוי!");
        sound("pop");
      }, base);
      later(() => setCrossed(true), base + 600);
      later(() => setNote(thanks), base + 1600);
      end = base + 2700;
    }

    if (index === ROUNDS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: ROUNDS });
      }, end);
    } else {
      later(() => {
        setIndex(index + 1);
        setResolving(false);
        setMistakes(0);
        setLooked(false);
        setLightNow(null);
        setCarGone(false);
        setCrossed(false);
        setNote(null);
      }, end);
    }
  };

  const choose = (choice: Choice, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (resolving || finished.current) return;
    const el = e.currentTarget;

    if (choice === "cross") {
      if (round.light === "red") return miss("רגע! עוד אדום — מחכים ✋", el);
      if (mustLook && !looked) return miss("רגע! קודם מביטים לצדדים 👀", el);
      if (round.car) return miss("רגע! מכונית בדרך — מחכים ✋", el);
      return succeed("cross");
    }

    if (correct === "wait") return succeed("wait");
    if (mustLook && !looked) {
      // not a mistake — just a friendly tip to check the road first
      sound("tap");
      setNote("ירוק! מביטים לצדדים 👀");
      return;
    }
    miss("ירוק והכביש פנוי — אפשר לחצות 🚶", el);
  };

  const look = () => {
    if (resolving || finished.current) return;
    sound("tap");
    setLooked(true);
    setNote(round.car ? "רואים מכונית בדרך! 🚗" : "הכביש פנוי! ✅");
  };

  const prompt = note ?? `${star.name} רוצה לחצות. מה עושים?`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress dots */}
      <div className="flex items-center justify-center gap-1.5" dir="ltr" aria-label={`סיבוב ${index + 1} מתוך ${ROUNDS}`}>
        {dots.map((state, i) => (
          <span
            key={i}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition-all duration-300 ${
              state === "star"
                ? "bg-sun shadow-pop"
                : state === "done"
                  ? "bg-leaf shadow-pop"
                  : i === index
                    ? "scale-110 bg-white ring-4 ring-grape-400"
                    : "bg-grape-100"
            }`}
          >
            {state === "star" ? "⭐" : state === "done" ? "✓" : ""}
          </span>
        ))}
      </div>

      {/* street scene (always laid out left-to-right) */}
      <div
        key={index}
        dir="ltr"
        className="animate-pop relative h-[230px] w-full overflow-hidden rounded-3xl border-4 border-white shadow-pop"
        style={{ background: "linear-gradient(180deg, #b9ecc6, #8fdca6)" }}
      >
        {/* sidewalks */}
        <div className="absolute inset-y-0 left-0 w-[27%] bg-[#e8dccb]" />
        <div className="absolute inset-y-0 right-0 w-[27%] bg-[#e8dccb]" />
        {/* road */}
        <div className="absolute inset-y-0 left-[27%] w-[46%] bg-[#5d6275]">
          <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2" style={{ background: "repeating-linear-gradient(180deg, #ffe08a 0 14px, transparent 14px 26px)" }} />
          {/* zebra crossing */}
          <div className="absolute inset-x-0 top-[52%] h-[36%]" style={{ background: "repeating-linear-gradient(90deg, #fff 0 9%, #5d6275 9% 18%)" }} />
          {/* car */}
          {carVisible && (
            <span
              className="absolute left-[10%] text-5xl leading-none"
              style={{
                top: carGone ? "125%" : "2%",
                transform: "rotate(-90deg)",
                transition: carGone ? "top 1000ms ease-in" : "none",
              }}
            >
              <span className={carGone ? "inline-block" : "inline-block animate-wiggle"}>{round.carEmoji}</span>
            </span>
          )}
          {mustLook && !looked && !resolving && round.light === "green" && (
            <span className="animate-float absolute left-[14%] top-[4%] text-4xl leading-none opacity-80">❓</span>
          )}
        </div>

        {/* pedestrian light on the far side */}
        <div className="absolute left-[6%] top-2 flex flex-col items-center">
          <div className="flex flex-col gap-1 rounded-xl bg-ink p-1.5 shadow-pop">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition-all duration-300 ${light === "red" ? "bg-[#ff3b3b]" : "bg-[#5a2a2a] opacity-40"}`}
              style={light === "red" ? { boxShadow: "0 0 14px 4px rgba(255,59,59,0.8)" } : undefined}
            >
              🧍
            </span>
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition-all duration-300 ${light === "green" ? "bg-[#2fe07a]" : "bg-[#1f4a31] opacity-40"}`}
              style={light === "green" ? { boxShadow: "0 0 14px 4px rgba(47,224,122,0.8)" } : undefined}
            >
              🚶
            </span>
          </div>
          <div className="h-3 w-1.5 bg-ink" />
          <span dir="rtl" className={`chip !px-2 !py-0 ${light === "red" ? "text-[#d62828]" : "text-[#0e7a39]"}`}>
            {light === "red" ? "אדום" : "ירוק"}
          </span>
        </div>

        {/* the classmate at the crossing */}
        <div
          className="absolute top-[46%] flex w-[24%] flex-col items-center"
          style={{ left: crossed ? "2%" : "75%", transition: "left 950ms ease-in-out" }}
        >
          <div className={crossed ? "animate-grape" : resolving ? "" : "animate-float"}>
            <StarFace star={star} size={58} />
          </div>
          <span dir="rtl" className="chip mt-0.5 max-w-full truncate !px-2 !py-0 text-grape-800">
            {star.name}
          </span>
        </div>
      </div>

      <p className="flex min-h-14 items-center text-center font-display text-xl font-semibold leading-tight text-grape-700" aria-live="polite">
        {prompt}
      </p>

      {mustLook && (
        <button type="button" onClick={look} disabled={resolving || looked} className={`btn3d btn-sun h-14 w-full text-xl ${!looked && !resolving && round.light === "green" ? "animate-pop" : ""}`}>
          מביטים לצדדים 👀
        </button>
      )}

      <div className="grid w-full grid-cols-2 gap-3">
        <button type="button" disabled={resolving} onClick={(e) => choose("wait", e)} className="btn3d btn-candy h-20 text-2xl font-bold">
          מחכים ✋
        </button>
        <button type="button" disabled={resolving} onClick={(e) => choose("cross", e)} className="btn3d btn-leaf h-20 text-2xl font-bold">
          חוצים 🚶
        </button>
      </div>
    </div>
  );
}

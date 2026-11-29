"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Difficulty, GameProps } from "@/lib/games/types";
import { KidFace, pickClassmates, useClass, type Classmate } from "@/games/class-context";

const CUSTOMERS = 6;
const SHELF_SIZE = 8;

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
      className="flex shrink-0 items-center justify-center rounded-full border-2 border-white bg-grape-100 leading-none"
      style={{ width: size, height: size, fontSize: size * 0.58 }}
    >
      {star.emoji}
    </span>
  );
}

/* ---------- orders ---------- */

const SWEETS = ["🍬", "🍭", "🍫", "🍩", "🧁", "🍪"];

type Order =
  | { kind: "count"; sweet: string; want: number }
  | { kind: "sum"; s1: string; s2: string; a: number; b: number; answer: number; options: number[] }
  | { kind: "change"; s1: string; s2: string; a: number; b: number; pay: number; answer: number; options: number[] };

type DotState = "todo" | "star" | "done";

const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeOptions(answer: number): number[] {
  const near = shuffle([answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 0));
  return shuffle([answer, near[0], near[1]]);
}

function makeOrder(difficulty: Difficulty, previous: number): Order {
  const [s1, s2] = shuffle(SWEETS);
  if (difficulty === "easy") {
    let want = randInt(1, 5);
    if (want === previous) want = (want % 5) + 1;
    return { kind: "count", sweet: s1, want };
  }
  if (difficulty === "medium") {
    const a = randInt(1, 5);
    const b = randInt(1, 5);
    return { kind: "sum", s1, s2, a, b, answer: a + b, options: makeOptions(a + b) };
  }
  const a = randInt(1, 3);
  const b = randInt(1, 3);
  const total = a + b;
  // the coin always covers the price and leaves some change
  const pay = total < 5 && Math.random() < 0.5 ? 5 : 10;
  return { kind: "change", s1, s2, a, b, pay, answer: pay - total, options: makeOptions(pay - total) };
}

function buildOrders(difficulty: Difficulty): Order[] {
  const orders: Order[] = [];
  let previous = -1;
  for (let i = 0; i < CUSTOMERS; i++) {
    const order = makeOrder(difficulty, previous);
    previous = order.kind === "count" ? order.want : order.answer;
    orders.push(order);
  }
  return orders;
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

function shake(el: HTMLElement | null) {
  if (!el || typeof el.animate !== "function") return;
  el.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(-4deg)" },
      { transform: "rotate(4deg)" },
      { transform: "rotate(-2deg)" },
      { transform: "rotate(0)" },
    ],
    { duration: 340, easing: "ease-in-out" },
  );
}

const BUTTON_COLOURS = ["btn-sun", "btn-sky", "btn-candy"];

function Ltr({ children }: { children: React.ReactNode }) {
  return (
    <span dir="ltr" className="inline-block font-display font-bold">
      {children}
    </span>
  );
}

export default function CandyShopGame({ difficulty, onFinish, sound }: GameProps) {
  const { classmates, me } = useClass();
  const [customers] = useState<Star[]>(() =>
    fillCast(
      pickClassmates(
        classmates.filter((k) => !k.isMe),
        CUSTOMERS,
      ),
      CUSTOMERS,
    ),
  );
  const [orders] = useState<Order[]>(() => buildOrders(difficulty));
  const [index, setIndex] = useState(0);
  const [bag, setBag] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  const [served, setServed] = useState(false);
  const [dots, setDots] = useState<DotState[]>(() => Array.from({ length: CUSTOMERS }, () => "todo" as DotState));
  const scoreRef = useRef(0);
  const finished = useRef(false);
  const bagRef = useRef<HTMLButtonElement>(null);
  const later = useTimers();

  const order = orders[index];
  const customer = customers[index];
  const thanks = me ? `תודה, ${me.name}! 💜` : "תודה רבה! 💜";

  const serve = () => {
    const firstTry = !missed;
    if (firstTry) scoreRef.current += 1;
    sound("good");
    setServed(true);
    setDots((d) => d.map((s, i) => (i === index ? (firstTry ? "star" : "done") : s)));

    if (index === CUSTOMERS - 1) {
      finished.current = true;
      later(() => {
        sound("win");
        onFinish({ score: scoreRef.current, maxScore: CUSTOMERS });
      }, 1500);
    } else {
      later(() => {
        setIndex(index + 1);
        setBag([]);
        setWrong([]);
        setMissed(false);
        setServed(false);
      }, 1500);
    }
  };

  const takeFromShelf = (slot: number) => {
    if (served || finished.current || bag.includes(slot)) return;
    sound("pop");
    setBag((b) => [...b, slot]);
  };

  const putBack = () => {
    if (served || finished.current || bag.length === 0) return;
    sound("tap");
    setBag((b) => b.slice(0, -1));
  };

  const handOver = () => {
    if (served || finished.current || order.kind !== "count" || bag.length === 0) return;
    if (bag.length === order.want) {
      serve();
      return;
    }
    sound("bad");
    shake(bagRef.current);
    setMissed(true);
  };

  const choose = (value: number, el: HTMLElement) => {
    if (served || finished.current || order.kind === "count" || wrong.includes(value)) return;
    if (value === order.answer) {
      serve();
      return;
    }
    sound("bad");
    shake(el);
    setMissed(true);
    setWrong((w) => [...w, value]);
  };

  const message = served
    ? "כל הכבוד! ⭐"
    : missed
      ? order.kind === "count"
        ? "כמעט! נספור שוב 💪"
        : "כמעט! נסו שוב 💪"
      : order.kind === "count"
        ? "שמים סוכריות בשקית"
        : order.kind === "sum"
          ? "כמה ביחד?"
          : "כמה עודף מחזירים?";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 select-none">
      {/* progress */}
      <div className="flex items-center justify-center gap-1.5" dir="ltr" aria-label={`קונה ${index + 1} מתוך ${CUSTOMERS}`}>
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

      {/* the customer */}
      <div key={index} className="animate-pop flex w-full items-center gap-2.5">
        <div className={`flex w-[76px] shrink-0 flex-col items-center gap-1 ${served ? "animate-grape" : "animate-float"}`}>
          <Face star={customer} size={64} />
          <span className="chip max-w-full truncate text-xs">{customer.name}</span>
        </div>
        <div className="card3d relative min-h-[84px] flex-1 px-3 py-2.5 text-center font-display text-lg font-semibold leading-snug text-grape-800">
          {served ? (
            <span className="inline-block animate-pop text-2xl text-candy">{thanks}</span>
          ) : order.kind === "count" ? (
            <>
              {customer.name} רוצה{" "}
              {order.want === 1 ? (
                "סוכריה אחת"
              ) : (
                <>
                  <Ltr>
                    <span className="text-3xl text-candy">{order.want}</span>
                  </Ltr>{" "}
                  סוכריות
                </>
              )}{" "}
              <span className="text-2xl">{order.sweet}</span>
            </>
          ) : order.kind === "sum" ? (
            <>
              {customer.name} רוצה
              <span className="mt-1 flex items-center justify-center gap-1.5 text-2xl font-bold">
                <span dir="ltr">
                  {order.a} {order.s1}
                </span>
                <span className="text-lg text-grape-500">ו-</span>
                <span dir="ltr">
                  {order.b} {order.s2}
                </span>
              </span>
            </>
          ) : (
            <>
              {customer.name} קונה
              <span dir="ltr" className="mt-0.5 flex items-center justify-center gap-2 text-xl font-bold">
                <span>
                  {order.s1} {order.a} ₪
                </span>
                <span className="text-grape-500">+</span>
                <span>
                  {order.s2} {order.b} ₪
                </span>
              </span>
              <span className="mt-0.5 block text-base">
                ומשלמים במטבע של{" "}
                <span dir="ltr" className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-sun px-1.5 font-bold text-grape-900 shadow-pop">
                  {order.pay} ₪
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      <p className="min-h-7 font-display text-xl font-semibold text-grape-700" aria-live="polite">
        {message}
      </p>

      {order.kind === "count" ? (
        <>
          {/* shelf */}
          <div className="w-full rounded-3xl border-b-8 border-tangerine bg-white/80 p-2 shadow-pop">
            <div className="grid grid-cols-4 gap-1.5" dir="ltr">
              {Array.from({ length: SHELF_SIZE }, (_, slot) => {
                const taken = bag.includes(slot);
                return (
                  <button
                    key={`${index}-${slot}`}
                    type="button"
                    aria-label="סוכריה"
                    disabled={taken || served}
                    onClick={() => takeFromShelf(slot)}
                    className={`flex h-14 items-center justify-center rounded-2xl bg-grape-50 text-4xl leading-none transition-all active:scale-90 ${
                      taken ? "opacity-0" : ""
                    }`}
                  >
                    {order.sweet}
                  </button>
                );
              })}
            </div>
          </div>

          {/* bag + hand over */}
          <div className="flex w-full items-stretch gap-2.5">
            <button
              ref={bagRef}
              type="button"
              onClick={putBack}
              aria-label={`בשקית ${bag.length} סוכריות. לחיצה מחזירה אחת`}
              className="flex min-h-[72px] flex-1 flex-wrap items-center justify-center gap-0.5 rounded-b-3xl rounded-t-lg border-4 border-dashed border-candy bg-white/90 px-2 py-1.5"
            >
              {bag.length === 0 ? (
                <span className="text-3xl opacity-50">🛍️</span>
              ) : (
                bag.map((slot) => (
                  <span key={slot} className="animate-pop text-3xl leading-none">
                    {order.sweet}
                  </span>
                ))
              )}
            </button>
            <button type="button" disabled={bag.length === 0 || served} onClick={handOver} className="btn3d btn-leaf min-h-[72px] w-36 px-2 text-lg leading-tight">
              הנה, בבקשה!
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="card3d w-full px-3 py-3 text-center">
            <div dir="ltr" className="font-display text-4xl font-bold tracking-wide text-grape-800">
              {order.kind === "sum" ? (
                <>
                  {order.a} + {order.b}
                </>
              ) : (
                <>
                  {order.pay} − {order.a + order.b}
                </>
              )}{" "}
              = <span className={served ? "inline-block animate-pop text-leaf" : "text-candy"}>{served ? order.answer : "?"}</span>
              {order.kind === "change" && <span className="text-2xl"> ₪</span>}
            </div>
            {order.kind === "change" && (
              <p className="mt-1 text-sm font-semibold text-grape-600">
                המחיר ביחד:{" "}
                <Ltr>
                  {order.a} + {order.b} = {order.a + order.b} ₪
                </Ltr>
              </p>
            )}
          </div>

          <div className="grid w-full grid-cols-3 gap-3" dir="ltr">
            {order.options.map((value, i) => {
              const isWrong = wrong.includes(value);
              const isRight = served && value === order.answer;
              return (
                <button
                  key={`${index}-${value}`}
                  type="button"
                  disabled={isWrong || (served && !isRight)}
                  onClick={(e) => choose(value, e.currentTarget)}
                  className={`btn3d ${isRight ? "btn-leaf" : BUTTON_COLOURS[i]} h-20 px-0 text-4xl font-bold`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

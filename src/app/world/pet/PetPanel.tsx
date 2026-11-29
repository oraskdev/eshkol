"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EggArt, PetArt } from "@/components/pet/PetArt";
import { PET_ACCESSORIES, STAGE_HE, moodOf, stageFor, xpForNextLevel, type PetAction } from "@/lib/pet";
import { buyAccessoryAction, hatchPetAction, petActionAction, toggleAccessoryAction } from "../actions";
import { useSound } from "@/components/ui/sound";
import { celebrate } from "@/components/ui/confetti";

type PetView = { type: string; typeNameHe: string; name: string | null; hatched: boolean; level: number; xp: number; hunger: number; happiness: number; energy: number; cleanliness: number; accessories: string[]; equipped: string[] };

const ACTIONS: { key: PetAction; label: string; emoji: string; cls: string; stat: keyof PetView }[] = [
  { key: "feed", label: "להאכיל", emoji: "🍎", cls: "btn-candy", stat: "hunger" },
  { key: "play", label: "לשחק", emoji: "⚽", cls: "btn-sky", stat: "happiness" },
  { key: "clean", label: "לנקות", emoji: "🫧", cls: "btn-leaf", stat: "cleanliness" },
  { key: "sleep", label: "לישון", emoji: "🌙", cls: "", stat: "energy" },
];
const BARS: { key: "hunger" | "happiness" | "energy" | "cleanliness"; label: string; emoji: string; color: string }[] = [
  { key: "hunger", label: "שובע", emoji: "🍎", color: "#ff5fa2" },
  { key: "happiness", label: "שמחה", emoji: "😄", color: "#35b8ff" },
  { key: "cleanliness", label: "ניקיון", emoji: "🫧", color: "#2fcf6f" },
  { key: "energy", label: "מרץ", emoji: "⚡", color: "#9b66fb" },
];

export function PetPanel({ pet, coins, preview }: { pet: PetView; coins: number; preview: boolean }) {
  const router = useRouter();
  const { play } = useSound();
  const [pending, start] = useTransition();
  const [taps, setTaps] = useState(0);
  const [name, setName] = useState("");
  const [bubble, setBubble] = useState<string | null>(null);
  const [anim, setAnim] = useState<PetAction | null>(null);

  if (!pet.hatched) {
    const cracking = taps >= 3;
    return (
      <div className="card3d flex flex-col items-center gap-3 p-6 text-center">
        <h1 className="text-3xl font-bold text-grape-800">🥚 ביצת המסתורין שלך</h1>
        {!cracking ? (
          <>
            <p className="text-lg text-ink/75">מי מתחבא בפנים? לוחצים על הביצה {3 - taps} פעמים!</p>
            <button onClick={() => { setTaps((t) => t + 1); play("pop"); }} className="animate-wiggle transition-transform active:scale-90" aria-label="לחיצה על הביצה">
              <EggArt size={220} />
            </button>
          </>
        ) : (
          <>
            <div className="animate-pop"><PetArt type={pet.type} size={220} /></div>
            <p className="font-display text-2xl font-semibold text-grape-700">וואו! בקע {pet.typeNameHe}!</p>
            <form
              className="flex w-full max-w-xs flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                start(async () => {
                  const ok = await hatchPetAction(name);
                  if (ok) { celebrate(); play("win"); }
                  router.refresh();
                });
              }}
            >
              <label className="label" htmlFor="petname">איך נקרא לו?</label>
              <input id="petname" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} required className="field text-center" placeholder="שם לחיה" />
              <button className="btn3d btn-sun" disabled={pending || preview || !name.trim()}>{preview ? "תצוגה מקדימה" : "זה השם! 💛"}</button>
            </form>
          </>
        )}
      </div>
    );
  }

  const stage = stageFor(pet.level);
  const mood = moodOf(pet);
  const need = xpForNextLevel(pet.level);
  const act = (a: PetAction) =>
    start(async () => {
      setAnim(a);
      play("good");
      const res = await petActionAction(a);
      if (res?.leveledUp) { celebrate(); setBubble("עליתי רמה! 🎉"); }
      else setBubble({ feed: "יאמי! טעים 😋", play: "איזה כיף! 🤸", clean: "אני נוצץ ✨", sleep: "לילה טוב… 😴" }[a]);
      router.refresh();
      setTimeout(() => { setAnim(null); setBubble(null); }, 1800);
    });

  return (
    <div className="flex flex-col gap-4">
      <section className="card3d relative flex flex-col items-center overflow-hidden p-5 text-center">
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-emerald-200 to-transparent" />
        <h1 className="relative text-3xl font-bold text-grape-800">{pet.name}</h1>
        <p className="relative text-ink/70">{pet.typeNameHe} · {STAGE_HE[stage]} · רמה {pet.level}</p>
        <div className="relative h-56">
          {bubble && <p className="animate-pop absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 font-display text-lg font-semibold shadow-pop">{bubble}</p>}
          <div className={anim === "play" ? "animate-grape" : anim ? "animate-wiggle" : "animate-float"}>
            <PetArt type={pet.type} stage={stage} equipped={pet.equipped} size={220} sleeping={anim === "sleep"} />
          </div>
        </div>
        <p className="relative chip bg-grape-100">{mood.emoji} {mood.textHe}</p>
        <div className="relative mt-3 w-full max-w-xs">
          <div className="flex justify-between text-xs font-bold text-grape-700"><span>רמה {pet.level}</span><span>{pet.xp}/{need} ✨</span></div>
          <div className="h-3 overflow-hidden rounded-full bg-grape-100"><div className="h-full rounded-full bg-gradient-to-l from-sun to-tangerine transition-all" style={{ width: `${Math.min(100, (pet.xp / need) * 100)}%` }} /></div>
        </div>
      </section>

      <section className="card3d grid grid-cols-2 gap-x-4 gap-y-2 p-4">
        {BARS.map((b) => (
          <div key={b.key}>
            <div className="flex justify-between text-sm font-bold"><span>{b.emoji} {b.label}</span><span>{pet[b.key]}%</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-grape-100"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${pet[b.key]}%`, background: b.color }} /></div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-4 gap-2">
        {ACTIONS.map((a) => (
          <button key={a.key} onClick={() => act(a.key)} disabled={pending || preview} className={`btn3d ${a.cls} flex-col gap-0! px-1! py-2.5!`}>
            <span className="text-3xl">{a.emoji}</span>
            <span className="text-sm">{a.label}</span>
          </button>
        ))}
      </section>

      <section className="card3d p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold text-grape-800">🛍️ חנות האביזרים</h2>
          <span className="chip bg-sun/40">🪙 {coins}</span>
        </div>
        <ul className="grid grid-cols-3 gap-2">
          {PET_ACCESSORIES.map((it) => {
            const owned = pet.accessories.includes(it.key);
            const on = pet.equipped.includes(it.key);
            return (
              <li key={it.key}>
                <button
                  disabled={pending || preview || (!owned && coins < it.price)}
                  onClick={() => start(async () => {
                    if (owned) await toggleAccessoryAction(it.key);
                    else if ((await buyAccessoryAction(it.key)) === "ok") { play("win"); celebrate(); }
                    router.refresh();
                  })}
                  className={`flex w-full flex-col items-center rounded-2xl border-2 p-2 transition-transform active:scale-95 disabled:opacity-50 ${on ? "border-leaf bg-emerald-50" : "border-grape-100 bg-white"}`}
                >
                  <span className="text-3xl">{it.emoji}</span>
                  <span className="text-sm font-bold">{it.nameHe}</span>
                  <span className="text-xs font-semibold text-ink/70">{owned ? (on ? "✅ לובש" : "ללבוש") : `🪙 ${it.price}`}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-center text-xs text-ink/55">מטבעות מרוויחים במשחקים ובמשימות — לא קונים בכסף אמיתי.</p>
      </section>
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useCountdown, useKeys } from "../engine/hooks";
import { chainRun, chainSeconds, decoyWhy, type ChainRound, type Critter } from "@/lib/games/world";
import "./new-games.css";
import "./fix-food-chain-builder.css";

const ROUNDS = 8;

export function CritterIcon({ kind }: { kind: Critter }) {
  const p: Record<Critter, React.ReactNode> = {
    plant: (<g><path d="M32 56V30" stroke="#1a7a3a" strokeWidth="4" /><path d="M32 36C18 36 12 24 14 14c12 0 18 8 18 22ZM32 30c0-12 8-20 18-20 2 10-6 20-18 20Z" fill="#2fbf5f" stroke="#1a7a3a" strokeWidth="2" /></g>),
    seed: (<g>{[[22, 30], [36, 24], [30, 40], [44, 38], [18, 44]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6" ry="9" fill="#d9a441" stroke="#8b5a2b" strokeWidth="1.5" transform={`rotate(${i * 30} ${x} ${y})`} />)}</g>),
    flower: (<g><path d="M32 58V34" stroke="#1a7a3a" strokeWidth="4" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="32" cy="14" rx="7" ry="10" fill="#ff5fa2" transform={`rotate(${a} 32 24)`} />)}<circle cx="32" cy="24" r="6" fill="#ffc531" /></g>),
    algae: (<g fill="none" stroke="#2fbf5f" strokeWidth="5" strokeLinecap="round"><path d="M20 58q-8-14 0-24t0-24" /><path d="M34 58q8-14 0-24t0-24" /><path d="M46 58q-6-10 0-20" /></g>),
    insect: (<g><ellipse cx="32" cy="36" rx="16" ry="9" fill="#7cc242" stroke="#231942" strokeWidth="2" /><circle cx="50" cy="32" r="6" fill="#7cc242" stroke="#231942" strokeWidth="2" /><path d="M22 44l-6 10M32 45v10M42 44l6 10M52 27l6-10" stroke="#231942" strokeWidth="2" /></g>),
    spider: (<g><circle cx="32" cy="34" r="10" fill="#231942" /><circle cx="32" cy="22" r="6" fill="#231942" />{[-1, 1].flatMap((s) => [24, 30, 36, 42].map((y, i) => <path key={s + "" + y} d={`M32 ${y}q${s * 14} ${-8 + i * 4} ${s * 22} ${4 + i * 4}`} stroke="#231942" strokeWidth="2" fill="none" />))}</g>),
    snail: (<g><path d="M8 50h44q6 0 6-6" stroke="#8b5a2b" strokeWidth="6" strokeLinecap="round" fill="none" /><circle cx="30" cy="34" r="16" fill="#d9a441" stroke="#8b5a2b" strokeWidth="2" /><path d="M30 34m-8 0a8 8 0 1 0 8-8" stroke="#8b5a2b" strokeWidth="2" fill="none" /><path d="M54 44V30M58 44V32" stroke="#8b5a2b" strokeWidth="2" /></g>),
    crab: (<g><ellipse cx="32" cy="38" rx="16" ry="10" fill="#ff8a3d" stroke="#231942" strokeWidth="2" /><path d="M16 34 8 22M48 34l8-12M18 44l-8 8M46 44l8 8" stroke="#231942" strokeWidth="2" /><circle cx="8" cy="20" r="4" fill="#ff8a3d" /><circle cx="56" cy="20" r="4" fill="#ff8a3d" /></g>),
    frog: (<g><ellipse cx="32" cy="40" rx="20" ry="14" fill="#2fbf5f" stroke="#1a7a3a" strokeWidth="2" /><circle cx="22" cy="24" r="7" fill="#2fbf5f" stroke="#1a7a3a" strokeWidth="2" /><circle cx="42" cy="24" r="7" fill="#2fbf5f" stroke="#1a7a3a" strokeWidth="2" /><circle cx="22" cy="24" r="3" fill="#231942" /><circle cx="42" cy="24" r="3" fill="#231942" /><path d="M22 44q10 6 20 0" stroke="#1a7a3a" strokeWidth="2" fill="none" /></g>),
    reptile: (<g><path d="M6 40q10-8 22-4l14 2q12 0 16-6 0 8-10 12-8 3-20 1L14 44Z" fill="#9fbf3f" stroke="#4a6b1a" strokeWidth="2" /><path d="M22 42l-4 10M38 43l4 9M22 36l-4-8M38 37l4-8" stroke="#4a6b1a" strokeWidth="3" /></g>),
    snake: (<g><path d="M8 48q10-16 20 0t20 0 10-14" stroke="#c48a00" strokeWidth="8" fill="none" strokeLinecap="round" /><circle cx="58" cy="32" r="5" fill="#c48a00" /><path d="M62 32h4" stroke="#e53935" strokeWidth="1.5" /></g>),
    fish: (<g><ellipse cx="28" cy="32" rx="18" ry="11" fill="#35b8ff" stroke="#1d6fa5" strokeWidth="2" /><path d="m44 32 14-10v20Z" fill="#35b8ff" stroke="#1d6fa5" strokeWidth="2" /><circle cx="18" cy="29" r="2.5" fill="#231942" /></g>),
    bird: (<g><ellipse cx="30" cy="36" rx="16" ry="11" fill="#ffc531" stroke="#231942" strokeWidth="2" /><circle cx="44" cy="25" r="8" fill="#ffc531" stroke="#231942" strokeWidth="2" /><path d="m51 25 8 2-8 3Z" fill="#ff8a3d" /><circle cx="46" cy="23" r="1.8" fill="#231942" /><path d="M16 32q10-10 20 2" fill="#d99a00" /></g>),
    raptor: (<g><path d="M4 28q14-10 28 2 14-12 28-2-12 0-20 10l-8 14-8-14Q16 28 4 28Z" fill="#8b5a2b" stroke="#4a2f14" strokeWidth="2" /><circle cx="32" cy="28" r="6" fill="#fff" stroke="#4a2f14" strokeWidth="1.5" /><path d="M32 32l-2 4h4Z" fill="#ffc531" /></g>),
    mammal: (<g><ellipse cx="30" cy="38" rx="18" ry="12" fill="#b89a7a" stroke="#5b3b1a" strokeWidth="2" /><circle cx="48" cy="28" r="9" fill="#b89a7a" stroke="#5b3b1a" strokeWidth="2" /><ellipse cx="46" cy="16" rx="3" ry="7" fill="#b89a7a" stroke="#5b3b1a" strokeWidth="1.5" /><circle cx="51" cy="27" r="1.8" fill="#231942" /><path d="M18 48v8M40 48v8" stroke="#5b3b1a" strokeWidth="3" /></g>),
    predator: (<g><circle cx="32" cy="32" r="18" fill="#ff8a3d" stroke="#8b3a00" strokeWidth="2" /><path d="M16 20 12 6l12 8M48 20l4-14-12 8" fill="#ff8a3d" stroke="#8b3a00" strokeWidth="2" /><circle cx="25" cy="30" r="2.5" fill="#231942" /><circle cx="39" cy="30" r="2.5" fill="#231942" /><path d="M28 38h8l-4 4Z" fill="#231942" /><path d="M24 44q8 4 16 0" stroke="#231942" strokeWidth="1.5" fill="none" /></g>),
  };
  return <svg viewBox="0 0 64 64" aria-hidden="true">{p[kind]}</svg>;
}

function Play({ api }: PlayProps) {
  // The chains of a run are all different; a chain that ran out of time adds one more.
  const [run] = useState<ChainRound[]>(() => chainRun(api.level, Math.random, ROUNDS + 4));
  const [step, setStep] = useState(0);
  const r = run[step % run.length];
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const secs = chainSeconds(api.level);
  const n = r.links.length;
  /** A card is a link of the chain, or (index n) the creature that does not belong. */
  const cardOf = (link: number) => (link < n ? r.links[link] : r.decoy!);

  function next() {
    setStep((k) => k + 1);
    setPlaced(0);
    setWrong(null);
    lock.current = false;
    setKey((k) => k + 1);
  }
  const order = () => r.links.map(([name]) => name).join(" ← ");
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setPlaced(n);
    api.miss("הזמן עבר. השרשרת: " + order());
    later(next, 3200);
  }, key);

  function tap(link: number) {
    if (api.paused || lock.current || link < placed) return;
    if (link === placed) {
      const p = placed + 1;
      setPlaced(p);
      setWrong(null);
      // The popup opens next to the tower slot that was just filled.
      api.hit(5, { x: 80, y: 84 - ((link + 0.5) / n) * 62 });
      if (p === n) {
        lock.current = true;
        api.hit(10 + Math.round(left), { x: 30, y: 30 });
        api.announce("שרשרת מזון שלמה: " + order());
        later(() => { api.roundDone(); next(); }, api.reducedMotion ? 1200 : 2600);
      }
    } else {
      setWrong(link);
      api.miss(
        link === n ? decoyWhy(r)
          : placed === 0 ? "השרשרת מתחילה בצמח, שמייצר מזון מאור השמש."
          : "לא " + r.links[link][0] + ". מי ניזון מ" + r.links[placed - 1][0] + "?",
      );
      later(() => setWrong((w) => (w === link ? null : w)), 700);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < r.cards.length) { e.preventDefault(); tap(r.cards[i]); }
  }, !api.paused);

  return (
    <div className="fc">
      <p className="ag-prompt">{placed === 0 ? "במה מתחילה שרשרת המזון?" : "מי ניזון מ" + r.links[placed - 1][0] + "?"}</p>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="fc-body" key={key}>
        <ol className="fc-tower" aria-label="מגדל האנרגיה, מלמטה למעלה" style={{ gridTemplateRows: `repeat(${n}, 1fr)` }}>
          {r.links.map(([name, kind], i) => (
            <li key={i} className={"fc-slot" + (i < placed ? " is-on" : "")} style={{ gridRow: n - i }}>
              {i < placed ? (<><CritterIcon kind={kind} /><span>{name}</span></>) : <span className="fc-empty">{i + 1}</span>}
              {i > 0 && <i className="fc-arrow" aria-hidden="true">▲</i>}
            </li>
          ))}
        </ol>
        <div className="fc-cards" role="group" aria-label="יצורים">
          {r.cards.map((link, i) => {
            const [name, kind] = cardOf(link);
            const used = link < placed;
            return (
              <button key={link} type="button" className={"fc-card" + (used ? " is-used" : "") + (wrong === link ? " is-wrong" : "")} onClick={() => tap(link)} disabled={used} aria-label={name + " (מקש " + (i + 1) + ")"}>
                <CritterIcon kind={kind} />
                <span>{name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="fc-help">החץ מראה לאן עוברת האנרגיה: מהנאכל אל מי שאוכל אותו.</p>
    </div>
  );
}

export default defineGame({
  slug: "food-chain-builder",
  title: "מגדל שרשרת המזון",
  howTo: "בנו את מגדל האנרגיה מלמטה למעלה: קודם הצמח שמייצר מזון, אחר כך מי שאוכל אותו, וכך עד הטורף שבראש השרשרת. מהרמה הבינונית מסתתר בין הכרטיסים יצור אחד שלא שייך לשרשרת.",
  controls: "הקישו על היצורים לפי הסדר. במקלדת: מקשי המספרים לפי סדר הכרטיסים.",
  levels: [
    { name: "קל", hint: "שרשראות של שלוש חוליות" },
    { name: "בינוני", hint: "ארבע חוליות, ויצור אחד שלא שייך" },
    { name: "מאתגר", hint: "חמש חוליות, ויצור אחד שלא שייך" },
  ],
  lives: 3,
  rounds: () => ROUNDS,
  roundLabel: "שרשרת",
  theme: ["#2fbf5f", "#8b5a2b"],
  Play,
});

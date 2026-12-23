"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { SALE_ITEMS, saleKey, saleQuestion, saleWhy, type Sale } from "@/lib/games/algebra";
import "./new-games.css";
import "./fix-percent-sale-dash.css";

/** Pictures by product name; the names and the price range of each product live in SALE_ITEMS. */
const PICS: [string, React.ReactNode][] = [
  ["אופניים", <g key="b"><circle cx="16" cy="40" r="11" fill="none" stroke="#231942" strokeWidth="3" /><circle cx="48" cy="40" r="11" fill="none" stroke="#231942" strokeWidth="3" /><path d="M16 40 28 22h16l4 18M28 22l6 18h14M24 18h8" stroke="#e53935" strokeWidth="3" fill="none" /></g>],
  ["נעלי ספורט", <g key="s"><path d="M6 36q2-14 14-14l8 6q14 4 26 4 6 0 6 8v6H6Z" fill="#35b8ff" stroke="#231942" strokeWidth="2.5" /><path d="M6 44h54" stroke="#fff" strokeWidth="3" /></g>],
  ["כדורגל", <g key="f"><circle cx="32" cy="32" r="22" fill="#fff" stroke="#231942" strokeWidth="2.5" /><path d="m32 22 9 7-3 10h-12l-3-10Z" fill="#231942" /></g>],
  ["אוזניות", <g key="h"><path d="M12 38V30a20 20 0 0 1 40 0v8" fill="none" stroke="#7c3aed" strokeWidth="4" /><rect x="8" y="34" width="12" height="18" rx="5" fill="#7c3aed" /><rect x="44" y="34" width="12" height="18" rx="5" fill="#7c3aed" /></g>],
  ["ספר", <g key="k"><rect x="14" y="10" width="36" height="44" rx="3" fill="#2fbf5f" stroke="#231942" strokeWidth="2.5" /><path d="M20 20h24M20 28h18" stroke="#fff" strokeWidth="3" /></g>],
  ["מחשב נייד", <g key="l"><rect x="12" y="14" width="40" height="26" rx="3" fill="#5b5275" /><rect x="16" y="18" width="32" height="18" fill="#cfe9ff" /><path d="M6 44h52l-4 6H10Z" fill="#9a95b5" /></g>],
  ["תיק גב", <g key="t"><rect x="14" y="14" width="36" height="40" rx="10" fill="#ff8a3d" stroke="#231942" strokeWidth="2.5" /><rect x="22" y="34" width="20" height="12" rx="3" fill="#ffc531" /><path d="M24 14q8-10 16 0" stroke="#231942" strokeWidth="2.5" fill="none" /></g>],
];

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [s, setS] = useState<Sale>(() => saleQuestion(api.level, Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const [bags, setBags] = useState(0);
  const [key, setKey] = useState(0);

  function next() {
    used.current.add(saleKey(s));
    setS(saleQuestion(api.level, Math.random, saleKey(s), used.current, s.item));
    setPicked(null);
    setKey((k) => k + 1);
  }
  function choose(i: number) {
    if (api.paused || picked !== null || i >= s.choices.length) return;
    setPicked(i);
    const v = s.choices[i];
    if (v === s.answer) {
      setBags((b) => b + 1);
      api.hit(15, { x: 50, y: 45 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 300 : 700);
    } else {
      api.miss(saleWhy(s));
      later(() => { setPicked(null); next(); }, 2800);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < 3) { e.preventDefault(); choose(i); }
  }, !api.paused);

  const name = SALE_ITEMS[s.item].name;
  const pic = PICS.find(([n]) => n === name)?.[1];
  return (
    <div className="ps">
      <p className="ag-prompt">{s.ask === "pay" ? "כמה משלמים אחרי ההנחה?" : "כמה שקלים חוסכים בהנחה?"}</p>
      <div className="ps-shop">
        <div className="ps-product" key={key}>
          <svg viewBox="0 0 64 64" aria-hidden="true">{pic}</svg>
          <span className="ps-name">{name}</span>
          <span className="ps-old" aria-label={"מחיר מלא " + s.price + " שקלים"}><small>מחיר מלא</small> <b>{s.price.toLocaleString("en-US")} ₪</b></span>
          <span className="ps-stamp" aria-label={"הנחה של " + s.pct + " אחוז"}><span dir="ltr">−{s.pct}%</span></span>
        </div>
        <div className="ps-bag" aria-label={"קניות שהושלמו: " + bags}>
          <svg viewBox="0 0 50 50" aria-hidden="true"><path d="M8 16h34l-3 30H11Z" fill="#ffc531" stroke="#231942" strokeWidth="2" /><path d="M17 16q0-10 8-10t8 10" fill="none" stroke="#231942" strokeWidth="2" /></svg>
          <b>{bags}</b>
        </div>
      </div>
      <div className="ag-choices ps-choices">
        {s.choices.map((v, i) => (
          <button key={key + "-" + i} type="button" className={"ag-choice" + (picked === i ? (v === s.answer ? " is-right" : " is-wrong") : "") + (picked !== null && picked !== i && v === s.answer ? " is-right" : "")} onClick={() => choose(i)} aria-label={v + " שקלים (מקש " + (i + 1) + ")"}>
            {v.toLocaleString("en-US")} ₪
          </button>
        ))}
      </div>
      <p className="ps-help">{api.level === 0 ? "50% זה חצי · 25% זה רבע · 10% זה עשירית" : "10% זה עשירית מהמחיר · 5% זה חצי מ־10%"}</p>
    </div>
  );
}

export default defineGame({
  slug: "percent-sale-dash",
  title: "מבצע האחוזים",
  howTo: "יש מבצע בחנות! חשבו מהר כמה עולה כל מוצר אחרי ההנחה, או כמה חוסכים, לפני שהמבצע נגמר.",
  controls: "הקישו על המחיר הנכון. במקלדת: 1, 2 או 3.",
  levels: [
    { name: "קל", hint: "50%, 25% ו־10%" },
    { name: "בינוני", hint: "כל העשרות, מ־10% עד 90%" },
    { name: "מאתגר", hint: "קפיצות של 5%, משלמים או חוסכים" },
  ],
  lives: 3,
  rounds: () => 12,
  seconds: (level) => [120, 120, 150][level] ?? 120,
  roundLabel: "קנייה",
  theme: ["#ff5fa2", "#7c3aed"],
  Play,
});

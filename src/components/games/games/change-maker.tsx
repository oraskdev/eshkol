"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { changeRound, type Till } from "@/lib/games/number-puzzles";
import { Coin } from "./puzzle-art";
import { isButtonKey, isUndoKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-change-maker.css";

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [till, setTill] = useState<Till>(() => changeRound(api.level, Math.random, used.current));
  const [tray, setTray] = useState<{ v: number; id: number }[]>([]);
  const [bounce, setBounce] = useState<number | null>(null);
  const [nextId, setNextId] = useState(1);
  // True while a full tray that came up short is shown before it empties: no coin goes in meanwhile.
  const [emptying, setEmptying] = useState(false);
  const flow = useBoards(api);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const total = tray.reduce((s, c) => s + c.v, 0);

  function newTill() {
    setTill(changeRound(api.level, Math.random, used.current));
    setTray([]);
  }

  function add(v: number) {
    if (api.paused || flow.busy || emptying) return;
    const next = [...tray, { v, id: nextId }];
    setNextId((n) => n + 1);
    const sum = total + v;
    if (sum > till.amount) {
      setBounce(v);
      later(() => setBounce(null), 450);
      // The expression is wrapped in direction marks so that it reads left to right inside the Hebrew sentence.
      api.miss(till.paid
        ? "זה כבר " + sum + " ₪. העודף הוא \u2066" + till.paid + " − " + till.price + " = " + till.amount + "\u2069 ₪."
        : "זה כבר " + sum + " ₪, יותר מ־" + till.amount + " ₪. חסרים רק " + (till.amount - total) + " ₪.");
      return;
    }
    api.sfx("pop");
    setTray(next);
    if (sum === till.amount) {
      const perfect = next.length === till.least;
      flow.solve(perfect ? 30 : 15, perfect ? "בדיוק ובמעט מטבעות!" : "שילמתם בדיוק! אפשר גם ב־" + till.least + " מטבעות", { x: 50, y: 60 }, newTill);
    } else if (next.length >= till.limit) {
      // The tray is full and the sum is still short: small coins took the places of big ones.
      setEmptying(true);
      api.miss("נגמרו המקומות ועדיין חסרים " + (till.amount - sum) + " ₪. התחילו במטבעות הגדולים.");
      later(() => { setTray([]); setEmptying(false); }, 900);
    }
  }

  function removeAt(id: number) {
    if (flow.busy || emptying) return;
    setTray(tray.filter((c) => c.id !== id));
    api.sfx("tap");
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= till.pieces.length) { e.preventDefault(); add(till.pieces[k - 1]); }
    else if (isUndoKey(e) && tray.length) { e.preventDefault(); removeAt(tray[tray.length - 1].id); }
  }, !api.paused);

  const ask = till.paid
    ? <>המחיר <b>{till.price} ₪</b>. הלקוח שילם בשטר של <b>{till.paid} ₪</b>. תנו עודף</>
    : <>שלמו <b>{till.amount} ₪</b> בדיוק</>;

  return (
    <div className="cm">
      <p className="ag-prompt pk-prompt">{ask}{till.exact ? <> ב־<b>{till.least}</b> מטבעות ושטרות</> : <>, בעד <b>{till.limit}</b> מטבעות</>}</p>
      <div className="cm-counter">
        <svg viewBox="0 0 120 70" className="cm-shop" aria-hidden="true">
          <rect x="6" y="30" width="108" height="36" rx="6" fill="#ff8a3d" />
          <path d="M0 30 12 6h96l12 24Z" fill="#ffc531" /><path d="M24 6 18 30M48 6l-3 24M72 6l3 24M96 6l6 24" stroke="#ff8a3d" strokeWidth="5" />
          <rect x="40" y="38" width="40" height="22" rx="4" fill="#fff" /><text x="60" y="54" textAnchor="middle" fontSize="14" fontWeight="900" fill="#3a157a">{till.paid ? "?" : till.amount + "?"}</text>
        </svg>
        <div className={"cm-tray" + (emptying ? " is-short" : "")} role="list" aria-label={"במגש " + total + " שקלים, " + till.limit + " מקומות"}>
          {Array.from({ length: till.limit }, (_, i) => {
            const c = tray[i];
            return c ? (
              <button key={c.id} type="button" role="listitem" className={"cm-piece" + (c.v >= 20 ? " is-note" : "")} onClick={() => removeAt(c.id)} aria-label={"להוציא " + c.v + " ₪ מהמגש"}><Coin value={c.v} /></button>
            ) : <span key={"e" + i} role="listitem" className="cm-empty" aria-label="מקום ריק" />;
          })}
        </div>
        <p className={"cm-total" + (total === till.amount ? " is-ok" : "")}>במגש: <b>{total} ₪</b>{!till.paid && total > 0 && total < till.amount && <> · חסרים <b>{till.amount - total} ₪</b></>}</p>
      </div>
      <div className="cm-bank" role="group" aria-label="קופה">
        {till.pieces.map((v, i) => (
          <button key={v} type="button" className={"cm-coin" + (v >= 20 ? " is-note" : "") + (bounce === v ? " is-bad" : "")} onClick={() => add(v)} aria-label={(v >= 20 ? "שטר של " : "מטבע של ") + v + " ₪ (מקש " + (i + 1) + ")"}>
            <Coin value={v} />
          </button>
        ))}
      </div>
      <WinBurst show={flow.busy} text={till.paid ? "עודף מדויק!" : "שולם!"} />
    </div>
  );
}

export default defineGame({
  slug: "change-maker",
  title: "הקופה המדויקת",
  howTo: "בקופה יש מטבעות של 1, 2, 5 ו־10 שקלים, ומהשלב הבינוני גם שטרות של 20. הכניסו למגש בדיוק את הסכום. במגש יש מעט מקומות, אז בוחרים מטבעות גדולים. בשלבים הבאים משלמים בכמה שפחות מטבעות ושטרות.",
  controls: "הקישו על מטבע כדי להוסיף אותו למגש ועל מטבע במגש כדי להחזיר אותו. במקלדת: 1–5 להוספה, Z להחזרה.",
  levels: [
    { name: "קל", hint: "תשלום עד 20 ₪, מקום אחד מיותר במגש" },
    { name: "בינוני", hint: "עד 49 ₪ בכמה שפחות מטבעות" },
    { name: "מאתגר", hint: "מחשבים עודף משטר" },
  ],
  lives: 3,
  rounds: () => 6,
  seconds: (l) => [120, 150, 180][l],
  roundLabel: "לקוח",
  theme: ["#ff8a3d", "#2fcf6f"],
  Play,
});

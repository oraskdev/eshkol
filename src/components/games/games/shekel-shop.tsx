"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { useCountdown, useKeys } from "../engine/hooks";
import { TRAY_COLUMNS, moneyCaption, moneyFor, shekels, shopPrice, shopSeconds, trayPlaces, trayState, type Money } from "@/lib/games/measures";
import "./new-games.css";
import "./fix-shekel-shop.css";

const GOODS = [
  ["תפוחים", "#e53935"], ["לחם", "#d99a00"], ["גבינה", "#ffc531"], ["פרחים", "#ff5fa2"], ["ענבים", "#7c3aed"], ["אבטיח", "#2fbf5f"], ["תמרים", "#8b5a2b"], ["מלפפונים", "#1a7a3a"],
] as const;

export function MoneyPiece({ m }: { m: Money }) {
  if (m.note) {
    const fill = m.value === 2000 ? "#e8706a" : m.value === 5000 ? "#4fbf6f" : m.value === 10000 ? "#ff9f43" : "#3d8bfd";
    return (
      <svg viewBox="0 0 90 50" aria-hidden="true">
        <rect x="2" y="4" width="86" height="42" rx="5" fill={fill} stroke="#231942" strokeWidth="2" />
        <circle cx="66" cy="25" r="12" fill="#fff" opacity=".35" />
        <text x="28" y="33" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">{m.value / 100}</text>
      </svg>
    );
  }
  const gold = m.value <= 50;
  const r = m.value === 10 ? 17 : m.value === 50 ? 21 : m.value === 100 ? 18 : m.value === 200 ? 22 : 24;
  const fill = gold ? "#d9a441" : "#c9ced6";
  return (
    <svg viewBox="0 0 54 54" aria-hidden="true">
      {m.value === 500 ? (
        <polygon points={Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return (27 + r * Math.cos(a)).toFixed(1) + "," + (27 + r * Math.sin(a)).toFixed(1); }).join(" ")} fill={fill} stroke="#5b5275" strokeWidth="2" />
      ) : (
        <circle cx="27" cy="27" r={r} fill={m.value === 1000 ? "#c9ced6" : fill} stroke="#5b5275" strokeWidth="2" />
      )}
      {m.value === 1000 && <circle cx="27" cy="27" r="15" fill="#e2b13c" />}
      {/* Agorot coins say so on the coin, so 10 agorot is never read as 10 shekels. */}
      <text x="27" y={gold ? 28 : 32} textAnchor="middle" fontSize={m.value === 50 ? 15 : gold ? 13 : 15} fontWeight="900" fill="#231942">{m.value === 10 ? "10" : m.value === 50 ? "½" : m.value / 100}</text>
      {gold && <text x="27" y={m.value === 10 ? 37 : 39} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#231942">{m.value === 10 ? "אג׳" : "שקל"}</text>}
    </svg>
  );
}

function Play({ api }: PlayProps) {
  const till = moneyFor(api.level);
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [price, setPrice] = useState(() => shopPrice(api.level, Math.random));
  const [good, setGood] = useState(() => Math.floor(Math.random() * GOODS.length));
  const [tray, setTray] = useState<Money[]>([]);
  const [key, setKey] = useState(0);
  const [mood, setMood] = useState<"wait" | "happy" | "sad">("wait");
  const [praise, setPraise] = useState("");
  const lock = useRef(false);
  const total = tray.reduce((s, m) => s + m.value, 0);
  const secs = shopSeconds(api.level);
  // The tray has two places more than the fewest pieces: a pile of the smallest coin does not fit.
  const places = trayPlaces(price, till.map((x) => x.value));
  const cols = TRAY_COLUMNS[Math.min(api.level, 2)];
  const big = till.some((m) => m.note) ? "מטבעות ושטרות גדולים יותר" : "מטבעות גדולים יותר";

  function next() {
    used.current.add(String(price));
    setPrice(shopPrice(api.level, Math.random, price, used.current));
    setGood((g) => (g + 1 + Math.floor(Math.random() * (GOODS.length - 1))) % GOODS.length);
    setTray([]);
    setPraise("");
    setMood("wait");
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setMood("sad");
    const why = "הקונה הלך. היה צריך לשלם " + shekels(price) + (total ? ", ושמתם " + shekels(total) : "");
    api.miss(why);
    // The next buyer waits until the explanation has left the screen: it covers the price.
    later(next, toastMs(why) + 300);
  }, key);

  // After a mistake the tray empties; taps in between are ignored, so one slip is one mistake.
  function spill(why: string) {
    lock.current = true;
    api.miss(why);
    later(() => { setTray([]); lock.current = false; }, 900);
  }
  function add(m: Money) {
    if (api.paused || lock.current || tray.length >= places) return;
    api.sfx("tap");
    const t = [...tray, m];
    const sum = t.reduce((s, x) => s + x.value, 0);
    const state = trayState(t.map((x) => x.value), price, places);
    setTray(t);
    if (state === "paid") {
      lock.current = true;
      setMood("happy");
      const thrifty = t.length === places - 2;
      api.hit(10 + Math.round(left / 2) + (thrifty ? 5 : 0), { x: 50, y: 35 });
      // Said on the tray, not in a banner: a banner would hide the next buyer's price.
      setPraise(thrifty ? "מדויק וחסכוני!" : "תשלום מדויק!");
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 500 : 1200);
    } else if (state === "over") {
      spill("שמתם " + shekels(sum) + ", יותר מ־" + shekels(price) + ". המגש התרוקן, נסו שוב");
    } else if (state === "full") {
      spill("המגש מלא ועדיין חסרים " + shekels(price - sum) + ". נסו " + big);
    }
  }
  function undo() {
    if (!lock.current) setTray((t) => t.slice(0, -1));
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < till.length) { e.preventDefault(); add(till[i]); }
    if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); undo(); }
  }, !api.paused);

  const [name, color] = GOODS[good];
  return (
    <div className="ss">
      <div className="ss-stall" key={key}>
        <svg className={"ss-buyer is-" + mood} viewBox="0 0 70 80" aria-hidden="true">
          <circle cx="35" cy="26" r="18" fill="#ffd9b8" stroke="#8b5a2b" strokeWidth="2" />
          <path d="M17 22q18-22 36 0" fill="#5b3b1a" />
          <circle cx="28" cy="26" r="2.5" fill="#231942" /><circle cx="42" cy="26" r="2.5" fill="#231942" />
          <path d={mood === "sad" ? "M28 37q7-5 14 0" : "M28 34q7 6 14 0"} stroke="#231942" strokeWidth="2.5" fill="none" />
          <path d="M12 80q0-30 23-30t23 30Z" fill="#35b8ff" />
        </svg>
        <div className="ss-tag">
          <span className="ss-good"><i style={{ background: color }} />{name}</span>
          <b data-testid="shop-price">{shekels(price)}</b>
        </div>
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className={"ss-tray" + (total > price ? " is-over" : "") + (total < price && tray.length >= places ? " is-full" : "")} aria-label={"על המגש " + shekels(total) + " מתוך " + shekels(price) + ", " + tray.length + " מתוך " + places + " מקומות"}>
        <span className="ss-sum" aria-live="polite">{praise ? <strong className="ss-praise">{praise}</strong> : <>שמתם <b dir="ltr">{shekels(total)}</b></>}</span>
        <span className="ss-room" data-testid="shop-places">מקומות <b dir="ltr">{tray.length}/{places}</b></span>
        <button type="button" className="ss-undo" onClick={undo} disabled={!tray.length} aria-label="הוציאו את האחרון (Backspace)">↶</button>
        <div className="ss-pile" style={{ gridTemplateColumns: "repeat(" + cols + ", 1fr)" }}>
          {Array.from({ length: places }, (_, i) => (
            <span key={i} className={"ss-slot" + (tray[i] ? " is-on" + (tray[i].note ? " is-note" : "") : "")}>{tray[i] && <MoneyPiece m={tray[i]} />}</span>
          ))}
        </div>
      </div>
      <div className="ss-till" role="group" aria-label="קופה">
        {till.map((m, i) => (
          <button key={m.value} type="button" className={"ss-money" + (m.note ? " is-note" : "")} onClick={() => add(m)} aria-label={moneyCaption(m) + " (מקש " + (i + 1) + ")"}>
            <MoneyPiece m={m} />
            <small className="ss-cap">{moneyCaption(m)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "shekel-shop",
  title: "הדוכן בשוק",
  howTo: "קונים מגיעים לדוכן. שלמו בדיוק את המחיר במטבעות ובשטרות של ישראל, לפני שהקונה מתעייף. על המגש יש מעט מקומות, אז בחרו מטבעות גדולים. תשלום במספר המטבעות הקטן ביותר מקבל בונוס.",
  controls: "הקישו על מטבע או שטר. במקלדת: מקשי המספרים לפי הסדר, ו־Backspace מוציא את האחרון.",
  levels: [
    { name: "קל", hint: "מטבעות של 1, 2, 5 ו־10 שקלים, עד 19 ₪" },
    { name: "בינוני", hint: "גם שטרות של 20 ו־50, עד 99 ₪" },
    { name: "מאתגר", hint: "מחירים עם אגורות: 10 אגורות וחצי שקל" },
  ],
  lives: 3,
  rounds: () => 8,
  roundLabel: "קונה",
  theme: ["#2fbf5f", "#ffc531"],
  Play,
});

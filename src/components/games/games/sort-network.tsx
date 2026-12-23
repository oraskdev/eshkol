"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { carsHome, isSorted, sortBudget, sortPar, sortPoints, sortRound, swapCars } from "@/lib/games/code-puzzles";
import { unseen } from "@/lib/games/grids";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";
import "./fix-sort-network.css";

const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531", "#e53935"];
/** Share of the track kept for the engine, in percent. */
const ENGINE = 10;
/** Trains of this attempt that were sorted with more swaps than needed. The shell only counts hearts, so the star rating reads this. */
const slow = { trains: 0 };

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => sortRound(api.level, Math.random), (c) => c.join(), used.current);
  const [start, setStart] = useState(deal);
  const [cars, setCars] = useState(start);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  // The cursor is a keyboard aid. On a phone a highlighted car reads as "tap here", so it stays hidden until a key is used.
  const [keys, setKeys] = useState(false);
  const [bad, setBad] = useState<number[]>([]);
  const [swaps, setSwaps] = useState(0);
  const flow = useBoards(api);
  const badTimer = useRef<number | undefined>(undefined);
  useEffect(() => { slow.trains = 0; return () => window.clearTimeout(badTimer.current); }, []);
  const n = cars.length;
  const slot = (100 - ENGINE) / n;
  const par = sortPar(start);
  const budget = sortBudget(par);
  const home = carsHome(cars);

  function shake(places: number[]) {
    setBad(places);
    window.clearTimeout(badTimer.current);
    badTimer.current = window.setTimeout(() => setBad([]), 450);
  }

  function swap(i: number, j: number) {
    setSel(null);
    const r = swapCars(cars, i, j);
    if (r.idle) {
      shake([i, j]);
      api.miss(cars[i] + " ו־" + cars[j] + " כבר עומדים במקום הסופי שלהם. מחליפים רק קרון שעוד לא במקומו.");
      return;
    }
    const moves = swaps + 1;
    if (isSorted(r.cars)) {
      setCars(r.cars);
      setSwaps(moves);
      api.sfx("whoosh");
      if (moves > par) slow.trains++;
      flow.solve(sortPoints(moves, par), moves <= par ? "הרכבת מסודרת בהכי מעט החלפות!" : "הרכבת מסודרת, אבל אפשר היה ב־" + par + " החלפות.", { x: 50, y: 30 }, () => {
        const next = deal();
        setStart(next);
        setCars(next);
        setSwaps(0);
        setCursor(0);
      });
    } else if (moves + sortPar(r.cars) > budget) {
      // Too many wasted swaps: the train can no longer be sorted inside the budget, so it goes back now.
      shake([i, j]);
      setCars(start);
      setSwaps(0);
      api.miss("אי אפשר עוד לסיים ב־" + budget + " החלפות, אז הרכבת חזרה להתחלה. בכל החלפה הביאו קרון למקום הסופי שלו.");
    } else {
      setCars(r.cars);
      setSwaps(moves);
      api.sfx("whoosh");
      if (r.wasted) api.announce("ההחלפה הזאת לא קירבה את הסדר, ועכשיו צריך החלפה נוספת. נשארו " + (budget - moves) + " החלפות.");
    }
  }

  function tapCar(i: number) {
    if (api.paused || flow.busy || i < 0 || i >= n) return;
    setCursor(i);
    if (sel === null) { setSel(i); api.sfx("tap"); return; }
    if (sel === i) { setSel(null); return; }
    swap(sel, i);
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    // The train runs right to left: the left arrow moves along the train, away from the engine.
    if (e.key === "ArrowLeft") { e.preventDefault(); setKeys(true); setCursor((c) => Math.min(n - 1, c + 1)); }
    else if (e.key === "ArrowRight") { e.preventDefault(); setKeys(true); setCursor((c) => Math.max(0, c - 1)); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); setKeys(true); tapCar(cursor); }
    else if (e.key === "Escape") setSel(null);
  }, !api.paused);

  return (
    <div className="sn">
      <p className="ag-prompt pk-prompt">סדרו מהקטן לגדול, החל מהקטר</p>
      <div className="pk-bar">
        <span className={"pk-moves" + (swaps + sortPar(cars) > par ? " is-over" : "")}>החלפות <span dir="ltr"><b>{swaps}</b>/{budget}</span><small> · אפשר ב־{par}</small></span>
        <span className="pk-moves">במקום <span dir="ltr"><b>{home.filter(Boolean).length}</b>/{n}</span></span>
      </div>
      <div className={"sn-track" + (flow.busy ? " is-go" : "")}>
        <div className="sn-train" role="group" aria-label="הרכבת: בחרו שני קרונות כדי להחליף ביניהם">
          <span className="sn-engine" aria-hidden="true">
            <svg viewBox="0 0 60 50"><rect x="4" y="14" width="40" height="26" rx="5" fill="#3a157a" /><rect x="30" y="4" width="20" height="36" rx="4" fill="#4f1ba8" /><rect x="34" y="9" width="12" height="10" rx="2" fill="#cfe9ff" /><rect x="10" y="4" width="8" height="12" fill="#231942" /><circle cx="14" cy="43" r="6" fill="#231942" /><circle cx="38" cy="43" r="6" fill="#231942" /><path d="M2 36h8" stroke="#ffc531" strokeWidth="3" /></svg>
          </span>
          {cars.map((v, i) => (
            <button
              key={v}
              type="button"
              className={"sn-car" + (sel === i ? " is-sel" : "") + (home[i] ? " is-home" : "") + (keys && cursor === i ? " is-cursor" : "") + (bad.includes(i) ? " is-bad" : "")}
              style={{ right: ENGINE + i * slot + "%", inlineSize: slot - 1 + "%", "--car": HUES[v % HUES.length] } as React.CSSProperties}
              onClick={() => tapCar(i)}
              aria-pressed={sel === i}
              aria-label={"קרון " + v + ", מקום " + (i + 1) + " מהקטר" + (home[i] ? ", כבר במקומו" : "")}
            >
              <b>{v}</b>
              {home[i] && <i className="sn-ok" aria-hidden="true">✓</i>}
            </button>
          ))}
        </div>
      </div>
      <p className={"pk-hint" + (sel !== null ? " is-pick" : "")}>
        {sel !== null ? "עכשיו הקישו על הקרון שיתחלף עם " + cars[sel] + "." : "הקישו על שני קרונות, גם רחוקים זה מזה, כדי להחליף ביניהם. קרון עם ✓ כבר עומד במקומו."}
      </p>
      <WinBurst show={flow.busy} text="צ׳ו־צ׳ו!" />
    </div>
  );
}

export default defineGame({
  slug: "sort-network",
  title: "סדרנים בתחנה",
  howTo: "קרונות ממוספרים התערבבו. בכל מהלך מחליפים שני קרונות כלשהם, גם רחוקים זה מזה, עד שהרכבת מסודרת מהמספר הקטן לגדול. תכננו מראש: לכל רכבת יש מספר החלפות מוגבל, והחלפה שלא מקרבת את הסדר מבזבזת מהלך ומורידה כוכב. החלפה של שני קרונות שכבר עומדים במקומם עולה לב, וגם רכבת שנגמרו לה ההחלפות.",
  controls: "הקישו על קרון אחד ואז על קרון שני כדי להחליף ביניהם. במקלדת: חצים למעבר בין הקרונות, רווח לבחירת הקרון הראשון ושוב רווח על הקרון השני.",
  levels: [
    { name: "קל", hint: "ארבעה קרונות, מספרים עד 9, שתיים או שלוש החלפות" },
    { name: "בינוני", hint: "חמישה קרונות, מספרים עד 20, שלוש או ארבע החלפות" },
    { name: "מאתגר", hint: "שישה קרונות עם מספרים דו־ספרתיים, ארבע או חמש החלפות" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [90, 120, 180][l],
  // A train sorted with a wasted swap counts like a slip: three stars only for three trains at par and no lost heart.
  stars: ({ won, mistakes }) => (!won ? 0 : mistakes + slow.trains === 0 ? 3 : mistakes + slow.trains <= 2 ? 2 : 1),
  roundLabel: "רכבת",
  theme: ["#3a157a", "#35b8ff"],
  Play,
});

"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { inversions, isSorted, sortRound } from "@/lib/games/code-puzzles";
import { isButtonKey, useBoards, WinBurst } from "./puzzle-kit";

const HUES = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531", "#e53935"];

function Play({ api }: PlayProps) {
  const [cars, setCars] = useState(() => sortRound(api.level, Math.random));
  const [start, setStart] = useState(cars);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const flow = useBoards(api);
  const n = cars.length;
  const slot = 84 / n;
  const left = inversions(cars);

  function swap(i: number) {
    if (api.paused || flow.busy || i < 0 || i >= n - 1) return;
    setCursor(i);
    setSel(null);
    if (cars[i] < cars[i + 1]) {
      setBad(i);
      window.setTimeout(() => setBad(null), 450);
      api.miss(cars[i] + " כבר לפני " + cars[i + 1] + ". מחליפים רק זוג שכנים בסדר הפוך");
      return;
    }
    const next = cars.slice();
    [next[i], next[i + 1]] = [next[i + 1], next[i]];
    api.sfx("whoosh");
    setCars(next);
    setSwaps((s) => s + 1);
    api.announce("החלפתם את " + cars[i] + " ו־" + cars[i + 1]);
    if (isSorted(next)) {
      flow.solve(20 + inversions(start) * 6, "הרכבת מסודרת ויוצאת לדרך!", { x: 50, y: 40 }, () => {
        const r = sortRound(api.level, Math.random);
        setCars(r);
        setStart(r);
        setSwaps(0);
      });
    }
  }

  function tapCar(i: number) {
    if (api.paused || flow.busy) return;
    if (sel === null) { setSel(i); api.sfx("tap"); return; }
    if (sel === i) { setSel(null); return; }
    if (Math.abs(sel - i) !== 1) { setSel(i); api.announce("בחרו קרון שכן"); return; }
    swap(Math.min(sel, i));
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    // The train runs right to left: the left arrow moves along the train, away from the engine.
    if (e.key === "ArrowLeft") { e.preventDefault(); setCursor((c) => Math.min(n - 2, c + 1)); }
    else if (e.key === "ArrowRight") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); swap(cursor); }
  }, !api.paused);

  return (
    <div className="sn">
      <p className="ag-prompt pk-prompt">סדרו את הקרונות מהקטן לגדול, החל מהקטר</p>
      <div className="pk-bar">
        <span className="pk-moves">החלפות <b>{swaps}</b></span>
        <span className="pk-moves">זוגות הפוכים <b>{left}</b></span>
      </div>
      <div className={"sn-track" + (flow.busy ? " is-go" : "")}>
        <div className="sn-train">
          <span className="sn-engine" aria-hidden="true">
            <svg viewBox="0 0 60 50"><rect x="4" y="14" width="40" height="26" rx="5" fill="#3a157a" /><rect x="30" y="4" width="20" height="36" rx="4" fill="#4f1ba8" /><rect x="34" y="9" width="12" height="10" rx="2" fill="#cfe9ff" /><rect x="10" y="4" width="8" height="12" fill="#231942" /><circle cx="14" cy="43" r="6" fill="#231942" /><circle cx="38" cy="43" r="6" fill="#231942" /><path d="M2 36h8" stroke="#ffc531" strokeWidth="3" /></svg>
          </span>
          {cars.map((v, i) => (
            <button
              key={v}
              type="button"
              className={"sn-car" + (sel === i ? " is-sel" : "") + (bad === i || bad === i - 1 ? " is-bad" : "")}
              style={{ right: 15 + i * slot + "%", inlineSize: slot - 1 + "%", "--car": HUES[v % HUES.length] } as React.CSSProperties}
              onClick={() => tapCar(i)}
              aria-label={"קרון " + v + ", מקום " + (i + 1) + " מהקטר"}
            >
              <b>{v}</b>
            </button>
          ))}
        </div>
        <div className="sn-swaps" role="group" aria-label="החלפת קרונות שכנים">
          {cars.slice(0, -1).map((v, i) => (
            <button
              key={i}
              type="button"
              className={"sn-swap" + (i === cursor ? " is-cursor" : "") + (bad === i ? " is-bad" : "")}
              style={{ right: 15 + (i + 1) * slot - 0.5 + "%", inlineSize: slot * 0.9 + "%" }}
              onClick={() => swap(i)}
              aria-label={"להחליף בין " + v + " ל־" + cars[i + 1]}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h11l-3-3M17 16H6l3 3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          ))}
        </div>
      </div>
      <p className="pk-hint">הקישו על החץ שבין שני קרונות, או על שני קרונות שכנים, כדי להחליף ביניהם. מותר להחליף רק זוג שנמצא בסדר הפוך.</p>
      <WinBurst show={flow.busy} text="צ׳ו־צ׳ו!" />
    </div>
  );
}

export default defineGame({
  slug: "sort-network",
  title: "סדרנים בתחנה",
  howTo: "קרונות ממוספרים התערבבו. החליפו כל פעם שני קרונות שכנים שנמצאים בסדר הפוך, עד שהרכבת מסודרת מהמספר הקטן לגדול. כל החלפה מתקנת זוג הפוך אחד.",
  controls: "הקישו על החץ שבין קרונות שכנים או על שני קרונות. במקלדת: חצים לבחירת זוג ורווח להחלפה.",
  levels: [
    { name: "קל", hint: "ארבעה קרונות, מספרים עד 9" },
    { name: "בינוני", hint: "שישה קרונות, מספרים עד 20" },
    { name: "מאתגר", hint: "שבעה קרונות עם מספרים דו־ספרתיים" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [90, 120, 150][l],
  roundLabel: "רכבת",
  theme: ["#3a157a", "#35b8ff"],
  Play,
});

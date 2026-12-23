"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { mapClash, mapDone, mapRound, mapStuck, type MapBoard } from "@/lib/games/boards";
import { unseen } from "@/lib/games/grids";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-color-map.css";

const PAINT = [
  { name: "אדום", fill: "#ff6b6b" },
  { name: "צהוב", fill: "#ffd23f" },
  { name: "כחול", fill: "#4dabf7" },
];
const LETTERS = "אבגדהוזחטיכלמנ";

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const deal = () => unseen(() => mapRound(api.level, Math.random), (b) => b.cells.join(""), used.current);
  const [m, setM] = useState<MapBoard>(deal);
  const flashTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(flashTimer.current), []);
  const h = useHistory<number[]>(() => Array(m.regions).fill(-1));
  const flow = useBoards(api);
  const [brush, setBrush] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [flash, setFlash] = useState<number[]>([]);
  const paint = h.now;

  const { border, anchors, order } = useMemo(() => {
    const d: string[] = [];
    for (let i = 0; i < m.w * m.h; i++) {
      const x = i % m.w, y = Math.floor(i / m.w);
      if (x === m.w - 1 || m.cells[i + 1] !== m.cells[i]) d.push(`M${x + 1} ${y}v1`);
      if (y === m.h - 1 || m.cells[i + m.w] !== m.cells[i]) d.push(`M${x} ${y + 1}h1`);
      if (x === 0) d.push(`M0 ${y}v1`);
      if (y === 0) d.push(`M${x} 0h1`);
    }
    const anchors = Array.from({ length: m.regions }, (_, r) => {
      const own = m.cells.flatMap((c, i) => (c === r ? [i] : []));
      const cx = own.reduce((s, i) => s + (i % m.w) + 0.5, 0) / own.length;
      const cy = own.reduce((s, i) => s + Math.floor(i / m.w) + 0.5, 0) / own.length;
      const best = own.reduce((a, i) => (Math.hypot((i % m.w) + 0.5 - cx, Math.floor(i / m.w) + 0.5 - cy) < Math.hypot((a % m.w) + 0.5 - cx, Math.floor(a / m.w) + 0.5 - cy) ? i : a), own[0]);
      return { x: (best % m.w) + 0.5, y: Math.floor(best / m.w) + 0.5 };
    });
    const order = anchors.map((_, r) => r).sort((a, b) => anchors[a].y - anchors[b].y || anchors[a].x - anchors[b].x);
    return { border: d.join(""), anchors, order };
  }, [m]);

  function fill(region: number) {
    if (api.paused || flow.busy) return;
    setCursor(region);
    if (paint[region] === brush) {
      api.sfx("tap");
      h.push(paint.map((c, r) => (r === region ? -1 : c)));
      return;
    }
    const clash = mapClash(m.edges, paint, region, brush);
    if (clash.length) {
      setFlash([region, ...clash]);
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlash([]), 700);
      // One heart for a colour a neighbour already has. When no colour is free the way out is a neighbour, not this region.
      api.miss(mapStuck(m, paint, region)
        ? "השכנים של אזור " + LETTERS[region] + " כבר צבועים בכל שלושת הצבעים. שנו קודם צבע של שכן."
        : "אזור " + LETTERS[region] + " נוגע באזור " + LETTERS[clash[0]] + " שכבר צבוע ב" + PAINT[brush].name + ". צריך לו צבע אחר.");
      return;
    }
    api.sfx("pop");
    const next = paint.map((c, r) => (r === region ? brush : c));
    h.push(next);
    if (mapDone(m, next)) {
      flow.solve(30 + m.regions * 6, "המפה צבועה!", { x: 50, y: 45 }, () => {
        const nm = deal();
        setM(nm);
        h.load(Array(nm.regions).fill(-1));
        setCursor(0);
      });
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= 3) { e.preventDefault(); setBrush(k - 1); api.announce("צבע: " + PAINT[k - 1].name); return; }
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const at = order.indexOf(cursor);
      const next = order[(at + (d === "left" || d === "down" ? 1 : order.length - 1)) % order.length];
      setCursor(next);
      (document.querySelector(`[data-region="${next}"]`) as HTMLElement | null)?.focus();
    } else if (isUndoKey(e)) { e.preventDefault(); h.undo(); }
  }, !api.paused);

  const left = paint.filter((c) => c < 0).length;
  return (
    <div className="cmap">
      <p className="ag-prompt pk-prompt">צבעו את המפה בשלושה צבעים. שכנים לא באותו צבע!</p>
      <PuzzleBar moves={h.moves} onUndo={h.undo} onRestart={h.restart} canUndo={h.moves > 0 && !flow.busy}>
        <span className="pk-moves">נשארו <b>{left}</b> אזורים</span>
      </PuzzleBar>
      <div className={"cmap-field" + (flow.busy ? " is-solved" : "")} dir="ltr" style={{ aspectRatio: m.w + " / " + m.h }}>
        <svg viewBox={`-0.1 -0.1 ${m.w + 0.2} ${m.h + 0.2}`} aria-hidden="true">
          {m.cells.map((r, i) => (
            <rect
              key={i}
              x={i % m.w}
              y={Math.floor(i / m.w)}
              width="1.02"
              height="1.02"
              className={"cmap-cell" + (flash.includes(r) ? " is-flash" : "")}
              fill={paint[r] >= 0 ? PAINT[paint[r]].fill : "#f2eee6"}
              onClick={() => fill(r)}
            />
          ))}
          <path d={border} stroke="#3b2f5c" strokeWidth="0.09" strokeLinecap="round" fill="none" pointerEvents="none" />
        </svg>
        {anchors.map((a, r) => (
          <button
            key={r}
            type="button"
            data-region={r}
            tabIndex={r === cursor ? 0 : -1}
            className={"cmap-tag" + (flash.includes(r) ? " is-flash" : "")}
            style={{ left: (a.x / m.w) * 100 + "%", top: (a.y / m.h) * 100 + "%" }}
            onClick={() => fill(r)}
            aria-label={"אזור " + LETTERS[r] + (paint[r] >= 0 ? ", צבוע ב" + PAINT[paint[r]].name : ", לא צבוע")}
          >
            {LETTERS[r]}
          </button>
        ))}
      </div>
      <div className="cmap-palette" role="radiogroup" aria-label="בחירת צבע">
        {PAINT.map((p, i) => (
          <button key={p.name} type="button" role="radio" aria-checked={brush === i} className={"cmap-brush" + (brush === i ? " is-on" : "")} style={{ "--paint": p.fill } as React.CSSProperties} onClick={() => setBrush(i)} aria-label={p.name + " (מקש " + (i + 1) + ")"}>
            <i aria-hidden="true" />{p.name}
          </button>
        ))}
      </div>
      <WinBurst show={flow.busy} text="מפה צבעונית!" />
    </div>
  );
}

export default defineGame({
  slug: "color-map",
  title: "צביעת המפה",
  howTo: "צבעו כל אזור במפה באחד משלושה צבעים. שני אזורים עם גבול משותף חייבים לקבל צבעים שונים. נגיעה רק בפינה אינה גבול. ניסיון לצבוע אזור בצבע של שכן שלו עולה לב, ויש שלושה לבבות. ביטול ומחיקה אינם עולים דבר.",
  controls: "בחרו צבע והקישו על אזור. הקשה נוספת באותו צבע מוחקת. במקלדת: 1–3 לצבע, חצים לבחירת אזור, Enter לצביעה, Z לביטול.",
  levels: [
    { name: "קל", hint: "שישה אזורים" },
    { name: "בינוני", hint: "שמונה אזורים" },
    { name: "מאתגר", hint: "11 אזורים" },
  ],
  lives: 3,
  rounds: () => 3,
  seconds: (l) => [120, 150, 180][l],
  roundLabel: "מפה",
  theme: ["#2fcf6f", "#35b8ff"],
  Play,
});

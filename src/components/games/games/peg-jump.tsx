"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { pegKey, pegLegal, pegRound, type PegBoard } from "@/lib/games/boards";
import { unseen } from "@/lib/games/grids";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";
import "./fix-peg-jump.css";

/** ids[hole] is the id of the peg in that hole, or -1. Ids let pegs slide instead of jumping out of place. */
type Ids = number[];

const COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

/** A starting position this run has not had yet (a row and its mirror image count as the same one). */
function fresh(level: number, used: Set<string>) {
  const r = unseen(() => pegRound(level, Math.random), (g) => pegKey(g.board, g.pegs), used);
  let id = 0;
  return { board: r.board, ids: r.pegs.map((p) => (p ? id++ : -1)) };
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const [init] = useState(() => fresh(api.level, used.current));
  const [b, setBoard] = useState<PegBoard>(init.board);
  const h = useHistory<Ids>(() => init.ids);
  const flow = useBoards(api);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [gone, setGone] = useState<{ id: number; hole: number } | null>(null);
  const [nope, setNope] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const [stuckWarned, setStuckWarned] = useState(false);
  const ids = h.now;
  const pegs = ids.map((i) => i >= 0);
  const left = pegs.filter(Boolean).length;
  const legal = pegLegal(b, pegs);
  const targets = sel === null ? [] : legal.filter(([f]) => f === sel);
  const stuck = left > 1 && legal.length === 0;

  useEffect(() => {
    if (stuck && !stuckWarned && !flow.busy) {
      setStuckWarned(true);
      api.miss("נתקעתם: נשארו " + left + " יתדות ואין אף קפיצה. בטלו מהלך ונסו דרך אחרת.");
    }
    if (!stuck && stuckWarned) setStuckWarned(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stuck]);

  function tap(hole: number) {
    if (api.paused || flow.busy) return;
    setCursor(hole);
    if (sel !== null) {
      const jump = targets.find(([, , t]) => t === hole);
      if (jump) {
        const [f, o, t] = jump;
        const next = ids.slice();
        next[t] = ids[f];
        next[f] = -1;
        next[o] = -1;
        setGone({ id: ids[o], hole: o });
        later(() => setGone(null), 380);
        setSel(null);
        api.sfx("pop");
        h.push(next);
        if (left - 1 === 1) {
          // Undo is part of solving, as the instructions say, so it does not change the points.
          flow.solve(110, "נשארה יתד אחת!", { x: 50, y: 50 }, () => {
            const g = fresh(api.level, used.current);
            setBoard(g.board);
            h.load(g.ids);
          });
        }
        return;
      }
      if (hole === sel) { setSel(null); return; }
    }
    if (pegs[hole]) {
      if (!legal.some(([f]) => f === hole)) { api.sfx("bad"); api.announce("ליתד הזאת אין קפיצה עכשיו: צריך יתד שכנה וחור ריק מיד אחריה"); setSel(hole); return; }
      api.sfx("tap");
      setSel(hole);
    } else if (sel !== null) {
      // A slip of the finger, not a decision: it is explained and shaken, but only getting stuck costs a heart.
      setNope(hole);
      later(() => setNope(null), 400);
      api.sfx("bad");
      api.announce("אי אפשר לקפוץ לשם. יתד קופצת מעל יתד שכנה אל החור הריק שמיד אחריה");
    }
  }

  function undo() {
    if (flow.busy || h.moves === 0) return;
    setSel(null);
    h.undo();
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const d = keyDir(e);
    if (d) {
      e.preventDefault();
      const here = b.holes[cursor];
      const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d];
      let best = cursor, score = Infinity;
      b.holes.forEach((p, i) => {
        const vx = p.x - here.x, vy = p.y - here.y;
        const along = vx * dx + vy * dy;
        if (along <= 1) return;
        const s = along + Math.abs(vx * dy + vy * dx) * 2;
        if (s < score) { score = s; best = i; }
      });
      setCursor(best);
      (document.querySelector(`[data-hole="${best}"]`) as HTMLElement | null)?.focus();
    } else if (isUndoKey(e)) { e.preventDefault(); undo(); }
  }, !api.paused);

  const line = b.kind === "line";
  const pegList = ids.flatMap((id, hole) => (id >= 0 ? [{ id, hole }] : []));
  if (gone) pegList.push({ ...gone });

  return (
    <div className="pj">
      <p className="ag-prompt pk-prompt">קפצו עם יתד מעל שכנה אל חור ריק. השאירו יתד אחת בלבד!</p>
      <PuzzleBar moves={h.moves} onUndo={undo} onRestart={() => { setSel(null); h.restart(); }} canUndo={h.moves > 0 && !flow.busy}>
        <span className="pk-moves">נותרו <b>{left}</b> יתדות</span>
      </PuzzleBar>
      <div className={"pj-board is-" + b.kind + (flow.busy ? " is-solved" : "")} dir="ltr">
        {!line && <svg className="pj-tri" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 100 100H0Z" /></svg>}
        {b.holes.map((p, i) => {
          const target = targets.some(([, , t]) => t === i);
          return (
            <button
              key={i}
              type="button"
              data-hole={i}
              tabIndex={i === cursor ? 0 : -1}
              className={"pj-hole" + (target ? " is-target" : "") + (sel === i ? " is-sel" : "") + (nope === i ? " is-nope" : "")}
              style={{ left: p.x + "%", top: p.y + "%" }}
              onClick={() => tap(i)}
              aria-label={"חור " + (i + 1) + (pegs[i] ? ", יש בו יתד" : ", ריק") + (sel === i ? ", נבחר" : "") + (target ? ", אפשר לקפוץ לכאן" : "")}
            />
          );
        })}
        {pegList.map(({ id, hole }) => (
          <span
            key={id}
            className={"pj-peg" + (sel === hole && ids[hole] === id ? " is-sel" : "") + (gone?.id === id ? " is-gone" : "")}
            style={{ left: b.holes[hole].x + "%", top: b.holes[hole].y + "%", background: COLORS[id % COLORS.length] }}
            aria-hidden="true"
          />
        ))}
      </div>
      <p className={"pk-hint" + (stuck ? " is-warn" : "")}>{stuck ? "אין יותר קפיצות. בטלו מהלך או התחילו מחדש." : "הקישו על יתד ואז על חור ירוק. היתד שמעליה קפצתם יוצאת מהלוח."}</p>
      <WinBurst show={flow.busy} text="יתד אחת!" />
    </div>
  );
}

export default defineGame({
  slug: "peg-jump",
  title: "קפיצת יתדות",
  howTo: "יתד קופצת מעל יתד שכנה אל חור ריק שמעבר לה, והיתד שדילגו עליה יוצאת מהלוח. תכננו את הקפיצות כך שתישאר יתד אחת בלבד. מי שנתקע בלי אף קפיצה מאבד לב, ואז אפשר לבטל מהלכים ולנסות דרך אחרת. ביטול מהלך אינו מוריד נקודות.",
  controls: "הקישו על יתד ואז על חור ירוק. במקלדת: חצים ו־Enter, Z לביטול.",
  levels: [
    { name: "קל", hint: "ארבע יתדות, בשורה של שבעה חורים או במשולש קטן" },
    { name: "בינוני", hint: "משולש של עשרה חורים ושש יתדות" },
    { name: "מאתגר", hint: "משולש של 15 חורים ועשר יתדות" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#8b5a2b", "#ffc531"],
  Play,
});

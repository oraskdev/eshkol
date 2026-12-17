"use client";
import { useEffect, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { keyDir, useKeys } from "../engine/hooks";
import { pegLegal, pegRound, type PegBoard } from "@/lib/games/boards";
import { isButtonKey, isUndoKey, PuzzleBar, useBoards, useHistory, WinBurst } from "./puzzle-kit";

/** ids[hole] is the id of the peg in that hole, or -1. Ids let pegs slide instead of jumping out of place. */
type Ids = number[];

const COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

function fresh(level: number) {
  const r = pegRound(level, Math.random);
  let id = 0;
  return { board: r.board, ids: r.pegs.map((p) => (p ? id++ : -1)) };
}

function Play({ api }: PlayProps) {
  const [init] = useState(() => fresh(api.level));
  const [b, setBoard] = useState<PegBoard>(init.board);
  const h = useHistory<Ids>(() => init.ids);
  const flow = useBoards(api);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [gone, setGone] = useState<{ id: number; hole: number } | null>(null);
  const [undos, setUndos] = useState(0);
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
      api.miss("אין יותר קפיצות. בטלו מהלך ונסו דרך אחרת");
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
        window.setTimeout(() => setGone(null), 380);
        setSel(null);
        api.sfx("pop");
        h.push(next);
        if (left - 1 === 1) {
          flow.solve(Math.max(30, 100 + left * 5 - undos * 10), "נשארה יתד אחת!", { x: 50, y: 50 }, () => {
            const g = fresh(api.level);
            setBoard(g.board);
            h.load(g.ids);
            setUndos(0);
          });
        }
        return;
      }
      if (hole === sel) { setSel(null); return; }
    }
    if (pegs[hole]) {
      if (!legal.some(([f]) => f === hole)) { api.sfx("tap"); api.announce("ליתד הזאת אין קפיצה עכשיו"); setSel(hole); return; }
      api.sfx("tap");
      setSel(hole);
      api.announce("נבחרה יתד. הקישו על חור ירוק כדי לקפוץ");
    } else if (sel !== null) {
      api.miss("יתד קופצת רק מעל יתד שכנה אל חור ריק");
    }
  }

  function undo() {
    if (flow.busy || h.moves === 0) return;
    setSel(null);
    setUndos((u) => u + 1);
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
      <PuzzleBar moves={h.moves} onUndo={undo} onRestart={() => { setSel(null); h.restart(); }} canUndo={h.moves > 0}>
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
              className={"pj-hole" + (target ? " is-target" : "") + (sel === i ? " is-sel" : "")}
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
  howTo: "יתד קופצת מעל יתד שכנה אל חור ריק שמעבר לה, והיתד שדילגו עליה יוצאת מהלוח. תכננו את הקפיצות כך שתישאר יתד אחת בלבד.",
  controls: "הקישו על יתד ואז על חור ירוק. במקלדת: חצים ו־Enter, Z לביטול.",
  levels: [
    { name: "קל", hint: "שורה של שבעה חורים" },
    { name: "בינוני", hint: "משולש של עשרה חורים" },
    { name: "מאתגר", hint: "משולש של 15 חורים ועשר יתדות" },
  ],
  lives: 0,
  rounds: () => 3,
  roundLabel: "לוח",
  theme: ["#8b5a2b", "#ffc531"],
  Play,
});

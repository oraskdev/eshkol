"use client";
import { useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { machineRound, OPS, type OpId } from "@/lib/games/number-puzzles";
import { boardPoints, isButtonKey, isUndoKey, useBoards, useHistory, WinBurst } from "./puzzle-kit";

type Step = { value: number; ops: OpId[] };

function Gear({ turn, x, y, r, color }: { turn: number; x: number; y: number; r: number; color: string }) {
  const teeth = Array.from({ length: 8 }, (_, i) => <rect key={i} x={-r * 0.18} y={-r * 1.25} width={r * 0.36} height={r * 0.5} rx="2" transform={`rotate(${i * 45})`} fill={color} />);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="tmc-gear" style={{ transform: `rotate(${turn * 45}deg)` }}>
        {teeth}
        <circle r={r} fill={color} /><circle r={r * 0.35} fill="#fffdf6" />
      </g>
    </g>
  );
}

function Play({ api }: PlayProps) {
  const [m, setM] = useState(() => machineRound(api.level, Math.random));
  const h = useHistory<Step>(() => ({ value: m.start, ops: [] }));
  const flow = useBoards(api);
  const [shake, setShake] = useState(false);
  const s = h.now;
  const left = m.limit - s.ops.length;

  function run(id: OpId) {
    if (api.paused || flow.busy || left <= 0) return;
    const v = OPS[id].run(s.value);
    if (v === null) { api.announce(OPS[id].say + " לא אפשרי כש־" + s.value + " אי־זוגי או קטן מדי"); api.sfx("tap"); return; }
    api.sfx("pop");
    const next = { value: v, ops: [...s.ops, id] };
    h.push(next);
    api.announce(s.value + " " + OPS[id].say + " שווה " + v);
    if (v === m.target) {
      flow.solve(boardPoints(next.ops.length, m.par, 60) + (next.ops.length === m.par ? 20 : 0), "המכונה הגיעה ל־" + m.target + "!", { x: 50, y: 30 }, () => {
        const r = machineRound(api.level, Math.random);
        setM(r);
        h.load({ value: r.start, ops: [] });
      });
    } else if (next.ops.length >= m.limit) {
      setShake(true);
      api.miss("נגמרו הפעולות ב־" + v + ". המכונה מתחילה מחדש מ־" + m.start);
      window.setTimeout(() => { setShake(false); h.restart(); }, 900);
    }
  }

  useKeys((e) => {
    if (isButtonKey(e)) return;
    const k = Number(e.key);
    if (k >= 1 && k <= m.ops.length) { e.preventDefault(); run(m.ops[k - 1]); }
    else if (isUndoKey(e)) { e.preventDefault(); h.undo(); }
  }, !api.paused);

  return (
    <div className="tmc">
      <p className="ag-prompt pk-prompt">מ־<b>{m.start}</b> אל <b className="tmc-target">{m.target}</b> בעד {m.limit} פעולות</p>
      <div className={"tmc-machine" + (shake ? " is-jam" : "") + (flow.busy ? " is-win" : "")}>
        <svg viewBox="0 0 300 150" aria-hidden="true" direction="ltr">
          <rect x="20" y="20" width="260" height="110" rx="18" fill="#4f1ba8" />
          <rect x="34" y="34" width="150" height="82" rx="10" fill="#160a33" />
          <Gear turn={s.ops.length} x={222} y={56} r={18} color="#ffc531" />
          <Gear turn={-s.ops.length} x={250} y={96} r={13} color="#ff8a3d" />
          <rect x="196" y="104" width="34" height="18" rx="5" fill="#2fcf6f" />
          {Array.from({ length: m.limit }, (_, i) => (
            <circle key={i} cx={46 + i * 16} cy={140} r="5" fill={i < s.ops.length ? "#ff5fa2" : "#ebe0ff"} />
          ))}
        </svg>
        <output className="tmc-screen" key={s.value + ":" + s.ops.length} aria-live="off">{s.value}</output>
      </div>
      <ol className="tmc-tape" aria-label="פעולות שבוצעו">
        <li className="is-start">{m.start}</li>
        {s.ops.map((id, i) => <li key={i}>{OPS[id].label}</li>)}
      </ol>
      <div className="tmc-ops" role="group" aria-label="פעולות">
        {m.ops.map((id, i) => (
          <button key={id} type="button" className="ag-choice tmc-op" onClick={() => run(id)} disabled={left <= 0} aria-label={OPS[id].say + " (מקש " + (i + 1) + ")"}>
            <span dir="ltr">{OPS[id].label}</span>
          </button>
        ))}
      </div>
      <div className="pk-bar">
        <span className="pk-moves">נשארו <b>{left}</b> פעולות</span>
        <span className="pk-tools">
          <button type="button" className="pk-btn" onClick={h.undo} disabled={!h.moves || flow.busy} aria-label="ביטול הפעולה האחרונה (מקש Z)">ביטול</button>
        </span>
      </div>
      <WinBurst show={flow.busy} text={String(m.target) + "!"} />
    </div>
  );
}

export default defineGame({
  slug: "target-machine",
  title: "מכונת המספרים",
  howTo: "המכונה מתחילה במספר אחד. בחרו פעולות לפי הסדר, כמו כפל בשתיים או הוספת אחת, והגיעו בדיוק למספר היעד לפני שנגמרות הפעולות.",
  controls: "הקישו על פעולה, או לחצו על מקשי המספרים. Z מבטל את הפעולה האחרונה.",
  levels: [
    { name: "קל", hint: "שתי פעולות, יעד עד 30" },
    { name: "בינוני", hint: "שלוש פעולות, יעד עד 60" },
    { name: "מאתגר", hint: "ארבע פעולות כולל חילוק, בלי פעולות רזרבה" },
  ],
  lives: 3,
  rounds: () => 5,
  seconds: (l) => [150, 180, 210][l],
  roundLabel: "מכונה",
  theme: ["#4f1ba8", "#ff8a3d"],
  Play,
});

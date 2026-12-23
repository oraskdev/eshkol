"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys, useLoop } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { balloonRounds, balloonRule, balloonSpawn, LANES, type BalloonRound } from "@/lib/games/numbers";
import "./games.css";
import "./fix-balloon-count-pop.css";

const COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];
/** A balloon that floats away only costs a heart when it was the wanted one for at least this long. */
const FAIR_SECONDS = 4;

/** What comes now, said so that a mistake teaches the count. */
function rightNow(r: BalloonRound, popped: number) {
  const want = r.seq[popped];
  return popped === 0 ? "מתחילים ב־" + want : "אחרי " + r.seq[popped - 1] + " בא " + want;
}

function Play({ api }: PlayProps) {
  const [rounds] = useState(() => balloonRounds(api.level, Math.random));
  // Each lane has its own steady speed, so balloons in one lane never catch up with each other.
  const [speeds] = useState(() => LANES.map(() => [8, 10, 12][api.level] + Math.random() * 2));
  const [at, setAt] = useState({ round: 0, popped: 0 });
  const ref = useRef(at);
  const waited = useRef(0);
  const open = api.level === 0;
  const round = rounds[Math.min(at.round, rounds.length - 1)];
  const want = round.seq[at.popped];

  const move = (next: { round: number; popped: number }) => { ref.current = next; waited.current = 0; setAt(next); };
  useLoop((dt) => { waited.current += dt; }, !api.paused);

  const f = useFallers<{ n: number; lane: number; c: number }>({
    running: !api.paused,
    spawnEvery: api.level === 0 ? 0.9 : 0.75,
    max: LANES.length,
    spawn: (list) => {
      const r = rounds[ref.current.round];
      if (!r) return null;
      const s = balloonSpawn(r, ref.current.popped, list.filter((b) => !b.gone).map((b) => b.data), Math.random);
      return s && { x: LANES[s.lane], y: 108, vx: 0, vy: -speeds[s.lane], data: { ...s, c: Math.floor(Math.random() * COLORS.length) } };
    },
    onExit: (b) => {
      const r = rounds[ref.current.round];
      if (!r || b.data.n !== r.seq[ref.current.popped] || waited.current < FAIR_SECONDS) return;
      waited.current = 0;
      api.miss("הבלון " + b.data.n + " ברח! " + rightNow(r, ref.current.popped) + ". פוצצו אותו בזמן.");
    },
  });

  function pop(id: number, n: number, x: number, y: number) {
    if (api.paused) return;
    const { round: ri, popped } = ref.current;
    const r = rounds[ri];
    if (!r) return;
    if (n !== r.seq[popped]) {
      api.miss(rightNow(r, popped) + ", לא " + n + ".");
      return;
    }
    f.pop(id);
    api.sfx("pop");
    // The field starts under the question and the number line: keep the popup below them.
    api.hit(10, { x, y: Math.max(30, 17 + y * 0.83) });
    if (popped + 1 < r.seq.length) {
      move({ round: ri, popped: popped + 1 });
      return;
    }
    const next = rounds[ri + 1];
    move({ round: ri + 1, popped: 0 });
    f.clear();
    api.roundDone(next ? "יופי! עכשיו " + balloonRule(next) + ", " + rightNow(next, 0) : undefined);
  }
  useKeys((e) => {
    const lane = Number(e.key) - 1;
    const b = f.current.current.find((x) => !x.gone && x.data.lane === lane && x.y < 100);
    if (b) { e.preventDefault(); pop(b.id, b.data.n, b.x, b.y); }
  }, !api.paused);

  return (
    <div className="bp">
      <p className="ag-prompt">
        {open ? <>פוצצו את הבלון <b className="bp-want">{want}</b></>
          : at.popped === 0 ? <>{balloonRule(round)}. מתחילים ב־<b className="bp-want">{want}</b></>
          : <>{balloonRule(round)}. מה בא אחרי <b className="bp-want">{round.seq[at.popped - 1]}</b>?</>}
      </p>
      <ol className="bp-track" aria-label="התקדמות הספירה">
        {round.seq.map((n, i) => (
          <li key={i} className={i < at.popped ? "is-done" : i === at.popped ? "is-now" : ""}>
            {open || i < at.popped || (i === 0 && at.popped === 0) ? n : "?"}
          </li>
        ))}
      </ol>
      <div className="ag-field bp-sky">
        {f.items.map((b) => (
          <button
            key={b.id}
            type="button"
            className={"ag-faller bp-balloon" + (b.gone ? " is-gone" : "")}
            style={{ left: b.x + "%", top: b.y + "%" }}
            onClick={() => pop(b.id, b.data.n, b.x, b.y)}
            aria-label={"בלון " + b.data.n}
            tabIndex={-1}
          >
            <svg viewBox="0 0 50 70" aria-hidden="true">
              <path d="M25 52c-12 0-21-11-21-24S13 4 25 4s21 11 21 24-9 24-21 24Z" fill={COLORS[b.data.c]} />
              <path d="M22 52h6l-3 5Z" fill={COLORS[b.data.c]} />
              <path d="M25 57c-3 5 3 8 0 13" stroke="#5b5275" fill="none" />
              <ellipse cx="17" cy="18" rx="4" ry="7" fill="#fff" opacity=".45" />
              <text x="25" y="35" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" stroke="#231942" strokeWidth=".8">{b.data.n}</text>
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "balloon-count-pop",
  title: "בלוני הספירה",
  howTo: "בלונים עם מספרים עפים למעלה. פוצצו אותם לפי סדר הספירה. בכל סבב סופרים אחרת: מהתחלה אחרת, בקפיצות או לאחור. בלון לא נכון, או בלון נכון שברח, מורידים לב.",
  controls: "הקישו על הבלון. במקלדת: המקשים 1 עד 5 לפי המסלול של הבלון, משמאל לימין.",
  levels: [
    { name: "קל", hint: "סופרים 5 מספרים עד 10, כל פעם מהתחלה אחרת" },
    { name: "בינוני", hint: "עד 20, גם בקפיצות של 2, בלי לראות מה הבא" },
    { name: "מאתגר", hint: "ספירה לאחור מ־10 ומ־20, גם בקפיצות של 2" },
  ],
  lives: 3,
  rounds: () => 3,
  roundLabel: "ספירה",
  theme: ["#35b8ff", "#cfe9ff"],
  Play,
});

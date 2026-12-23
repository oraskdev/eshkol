"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { useKeys } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { bubbleX, englishRound, LONG_WORD, wordsFor, type WordRound } from "@/lib/games/language";
import { WordPicture } from "./word-art";
import "./new-games.css";
import "./fix-english-picture-words.css";

const TINTS = ["#ffd1e6", "#cfe9ff", "#d9f7e3", "#fff0c2"];

function Play({ api }: PlayProps) {
  // Words already asked in this run: none comes back before every word of the level had its turn.
  const used = useRef<string[]>([]);
  const [w, setW] = useState<WordRound>(() => { const first = englishRound(api.level, Math.random); used.current.push(first.en); return first; });
  const wRef = useRef(w);
  const wid = useRef(0);
  const spawned = useRef(new Set<string>());
  const field = useRef<HTMLDivElement>(null);
  // While an answer is being shown (right or wrong) the other bubbles cannot be popped.
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const speed = [9, 10, 11][api.level] + api.round * 0.4;

  // Each word rises in its own lane; one bubble per option.
  const f = useFallers<{ word: string; q: number }>({
    running: !api.paused,
    spawnEvery: 0.5,
    max: 4,
    spawn: () => {
      const cur = wRef.current;
      const left = cur.options.filter((o) => !spawned.current.has(o));
      if (!left.length || lock.current) return null;
      const lane = cur.options.indexOf(left[0]);
      const lanes = cur.options.length;
      spawned.current.add(left[0]);
      // Each bubble keeps to the middle of its lane (it is as wide as the lane), so none is cut by the edge or touches a neighbour.
      return { x: bubbleX(lane, lanes), y: 100 + Math.random() * 6, vx: 0, vy: -speed, data: { word: left[0], q: wid.current } };
    },
    onExit: (b) => {
      if (b.data.word === wRef.current.en && b.data.q === wid.current && !lock.current) {
        const why = "הבועה ברחה. " + wRef.current.he + " באנגלית: " + wRef.current.en + ".";
        api.miss(why);
        // The banner lies over the picture and the question: the next word and its bubbles wait until it is gone.
        lock.current = true;
        f.clear();
        timer.current = window.setTimeout(() => nextWord(true), toastMs(why) + 100);
      }
    },
  });

  /** Moves on. A word that was missed goes back into the pool and returns later, but not as the very next word. */
  function nextWord(missed = false) {
    const last = wRef.current.en;
    if (missed) used.current = used.current.filter((x) => x !== last);
    if (wordsFor(api.level).every((p) => used.current.includes(p.en) || p.en === last)) used.current = [];
    const n = englishRound(api.level, Math.random, [...used.current, last]);
    used.current.push(n.en);
    lock.current = false;
    wRef.current = n;
    wid.current += 1;
    spawned.current = new Set();
    setW(n);
    f.clear();
  }
  /** A point of the sea as a percentage of the whole stage, for the score popup. */
  function stageAt(x: number, y: number) {
    const sea = field.current?.getBoundingClientRect(), box = field.current?.closest(".arcade-stage")?.getBoundingClientRect();
    if (!sea || !box || !box.width || !box.height) return { x, y };
    return { x: ((sea.left + (x / 100) * sea.width - box.left) / box.width) * 100, y: Math.max(8, ((sea.top + (y / 100) * sea.height - box.top) / box.height) * 100 - 8) };
  }
  function pop(id: number, word: string, x: number, y: number) {
    if (api.paused || lock.current) return;
    f.pop(id);
    lock.current = true;
    // The other bubbles of this word go away at once: only the popped one stays for its burst.
    f.update((list) => list.filter((b) => b.id === id));
    const cur = wRef.current;
    if (word === cur.en) {
      api.sfx("pop");
      api.hit(10, stageAt(x, y));
      const fact = cur.en + " = " + cur.he;
      api.announce(fact);
      // The message sits over the picture and the question, so the next word waits until it is gone.
      timer.current = window.setTimeout(() => { api.roundDone(); nextWord(); }, toastMs(fact) + 100);
    } else {
      // The right word is told, so this picture is not scored now: it comes back later in the game.
      const why = word + " זה לא " + cur.he + ". " + cur.he + " באנגלית: " + cur.en + ".";
      api.miss(why);
      timer.current = window.setTimeout(() => nextWord(true), toastMs(why) + 100);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    const live = f.current.current.filter((b) => !b.gone && b.data.q === wid.current).sort((a, b) => a.x - b.x);
    if (i >= 0 && i < live.length) { e.preventDefault(); pop(live[i].id, live[i].data.word, live[i].x, live[i].y); }
  }, !api.paused);

  return (
    <div className="ew">
      <div className="ew-frame" key={wid.current}>
        <span className="ew-pic"><WordPicture word={w.en} /></span>
        <span className="ag-prompt ew-ask">{api.level === 0 ? <>איך אומרים <b>{w.he}</b> באנגלית?</> : "מה המילה באנגלית?"}</span>
      </div>
      <div ref={field} className="ag-field ew-sea" style={{ "--lanes": w.options.length } as React.CSSProperties}>
        {f.items.map((b) => (
          <button
            key={b.id}
            type="button"
            className={"ag-faller ew-bubble" + (b.data.word.length >= LONG_WORD ? " is-long" : "") + (b.gone ? " is-gone" : "")}
            style={{ left: b.x + "%", top: b.y + "%", background: TINTS[b.id % TINTS.length] }}
            onClick={() => pop(b.id, b.data.word, b.x, b.y)}
            lang="en"
            dir="ltr"
          >
            {b.data.word}
          </button>
        ))}
      </div>
    </div>
  );
}

export default defineGame({
  slug: "english-picture-words",
  title: "בועות המילים באנגלית",
  howTo: "בועות עם מילים באנגלית עולות מהמים. הסתכלו בתמונה ופוצצו את הבועה עם המילה הנכונה לפני שהיא בורחת למעלה.",
  controls: "הקישו על בועה. במקלדת: מקשי המספרים לפי סדר הבועות משמאל לימין.",
  levels: [
    { name: "קל", hint: "12 מילים ראשונות, עם רמז בעברית" },
    { name: "בינוני", hint: "בבית, בבית הספר ובאוכל" },
    { name: "מאתגר", hint: "מילים דומות כמו cat ו־cap" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "מילה",
  theme: ["#35b8ff", "#2fbf5f"],
  Play,
});

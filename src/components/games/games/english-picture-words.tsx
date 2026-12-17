"use client";
import { useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { useKeys } from "../engine/hooks";
import { useFallers } from "../engine/fallers";
import { englishRound, type WordRound } from "@/lib/games/language";
import { WordPicture } from "./word-art";
import "./new-games.css";

const TINTS = ["#ffd1e6", "#cfe9ff", "#d9f7e3", "#fff0c2"];

function Play({ api }: PlayProps) {
  const [w, setW] = useState<WordRound>(() => englishRound(api.level, Math.random));
  const wRef = useRef(w);
  const wid = useRef(0);
  const spawned = useRef(new Set<string>());
  const speed = [9, 10, 11][api.level] + api.round * 0.4;

  // Each word rises in its own lane; one bubble per option.
  const f = useFallers<{ word: string; q: number }>({
    running: !api.paused,
    spawnEvery: 0.5,
    max: 4,
    spawn: () => {
      const cur = wRef.current;
      const left = cur.options.filter((o) => !spawned.current.has(o));
      if (!left.length) return null;
      const lane = cur.options.indexOf(left[0]);
      const lanes = cur.options.length;
      spawned.current.add(left[0]);
      return { x: 100 / lanes * (lane + 0.5) + (Math.random() - 0.5) * 6, y: 100 + Math.random() * 6, vx: 0, vy: -speed, data: { word: left[0], q: wid.current } };
    },
    onExit: (b) => {
      if (b.data.word === wRef.current.en && b.data.q === wid.current) {
        api.miss("הבועה ברחה. " + wRef.current.he + " באנגלית: " + wRef.current.en);
        nextWord();
      }
    },
  });

  function nextWord() {
    const n = englishRound(api.level, Math.random, wRef.current.en);
    wRef.current = n;
    wid.current += 1;
    spawned.current = new Set();
    setW(n);
    f.clear();
  }
  function pop(id: number, word: string, x: number, y: number) {
    if (api.paused) return;
    f.pop(id);
    if (word === wRef.current.en) {
      api.sfx("pop");
      api.hit(10, { x, y });
      api.announce(wRef.current.en + " = " + wRef.current.he);
      window.setTimeout(() => { api.roundDone(); nextWord(); }, 220);
    } else api.miss(word + " היא לא " + wRef.current.he);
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
      <div className="ag-field ew-sea">
        {f.items.map((b) => (
          <button
            key={b.id}
            type="button"
            className={"ag-faller ew-bubble" + (b.gone ? " is-gone" : "")}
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
    { name: "קל", hint: "בעלי חיים וטבע, עם רמז בעברית" },
    { name: "בינוני", hint: "בבית, בבית הספר ובאוכל" },
    { name: "מאתגר", hint: "מילים דומות כמו cat ו־cap" },
  ],
  lives: 3,
  rounds: () => 12,
  roundLabel: "מילה",
  theme: ["#35b8ff", "#2fbf5f"],
  Play,
});

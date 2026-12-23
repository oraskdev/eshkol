"use client";
import { useEffect, useRef, useState } from "react";
import { defineGame, type PlayProps } from "../engine/types";
import { toastMs } from "../engine/GameShell";
import { useCountdown, useKeys } from "../engine/hooks";
import { estimateKey, estimateQuestion, estimateSeconds, type EstimateQuestion } from "@/lib/games/measures";
import "./new-games.css";
import "./fix-measure-estimate.css";

type Side = "left" | "right" | "equal";
const SIDE_TEXT: Record<Side, string> = { left: "השמאלי", right: "הימני", equal: "שניהם שווים" };

function Robot({ mood }: { mood: "think" | "yes" | "no" }) {
  return (
    <svg className={"me-robot is-" + mood} viewBox="0 0 80 90" aria-hidden="true">
      <path d="M40 4v10" stroke="#5b5275" strokeWidth="3" /><circle cx="40" cy="4" r="4" fill={mood === "no" ? "#ff5fa2" : "#ffc531"} />
      <rect x="12" y="14" width="56" height="40" rx="12" fill="#cfd8e6" stroke="#5b5275" strokeWidth="3" />
      <rect x="20" y="22" width="40" height="22" rx="6" fill="#231942" />
      {mood === "no" ? <path d="M27 28l6 6m0-6-6 6M47 28l6 6m0-6-6 6" stroke="#ff5fa2" strokeWidth="3" /> : <><circle cx="30" cy="32" r="4" fill="#35b8ff" /><circle cx="50" cy="32" r="4" fill="#35b8ff" /></>}
      {mood === "yes" && <path d="M30 39q10 6 20 0" stroke="#2fcf6f" strokeWidth="3" fill="none" />}
      <rect x="20" y="58" width="40" height="26" rx="8" fill="#9fb0c8" stroke="#5b5275" strokeWidth="3" />
      <path d="M26 64h28M26 70h28M26 76h28" stroke="#5b5275" strokeWidth="2" />
    </svg>
  );
}

/** "1,000 מ׳" as a number over its unit, so three answers fit side by side on a phone. */
function Measure({ text }: { text: string }) {
  const [n, ...unit] = text.split(" ");
  return <span className="me-measure"><b dir="ltr">{n}</b><small>{unit.join(" ")}</small></span>;
}

function Play({ api }: PlayProps) {
  const used = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const [q, setQ] = useState<EstimateQuestion>(() => estimateQuestion(api.level, Math.random));
  const [picked, setPicked] = useState<string | null>(null);
  const [mood, setMood] = useState<"think" | "yes" | "no">("think");
  const [key, setKey] = useState(0);
  const lock = useRef(false);
  const secs = estimateSeconds(api.level);
  const options: string[] = q.kind === "pick" ? q.choices : ["left", "equal", "right"];
  const answer = q.answer;

  function next() {
    used.current.add(estimateKey(q));
    setQ(estimateQuestion(api.level, Math.random, estimateKey(q), used.current));
    setPicked(null);
    setMood("think");
    lock.current = false;
    setKey((k) => k + 1);
  }
  const left = useCountdown(secs, !api.paused && !lock.current, () => {
    lock.current = true;
    setMood("no");
    setPicked(answer);
    api.miss("הזמן עבר. " + q.why);
    // The next question waits until the explanation has left the screen: it covers the question.
    later(next, toastMs("הזמן עבר. " + q.why) + 300);
  }, key);

  function choose(v: string) {
    if (api.paused || lock.current) return;
    lock.current = true;
    setPicked(v);
    if (v === answer) {
      setMood("yes");
      api.hit(10 + Math.round(left), { x: 50, y: 46 });
      later(() => { api.roundDone(); next(); }, api.reducedMotion ? 400 : 1000);
    } else {
      // The right answer lights up with its reason and the next question comes: a second guess is never rewarded.
      setMood("no");
      api.miss(q.why);
      later(next, toastMs(q.why) + 300);
    }
  }
  useKeys((e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < options.length) { e.preventDefault(); choose(options[i]); }
    if (q.kind === "compare" && e.key === "ArrowLeft") { e.preventDefault(); choose("left"); }
    if (q.kind === "compare" && e.key === "ArrowRight") { e.preventDefault(); choose("right"); }
    if (q.kind === "compare" && e.key === "=") { e.preventDefault(); choose("equal"); }
  }, !api.paused);

  const done = picked !== null;
  const tilt = q.kind === "compare" && done ? (q.answer === "left" ? -12 : q.answer === "right" ? 12 : 0) : 0;
  return (
    <div className="me">
      <div className="me-top">
        {q.kind === "compare" && <Robot mood={mood} />}
        <p className="ag-prompt me-q">{q.prompt}</p>
      </div>
      <div className="ag-bar" aria-hidden="true"><i style={{ inlineSize: (left / secs) * 100 + "%" }} /></div>
      <div className="me-mid">
        {/* The robot asks the estimating questions from the middle of the screen; in a comparison the scale stands there. */}
        {q.kind === "pick" && <Robot mood={mood} />}
        {q.kind === "compare" && (
          <div className="me-scale" dir="ltr" aria-hidden="true">
            <svg viewBox="-8 0 216 96">
              <path d="M100 30v52M80 86h40" stroke="#5b5275" strokeWidth="5" strokeLinecap="round" />
              <g className="me-beam" style={{ transform: `rotate(${tilt}deg)` }}>
                <rect x="14" y="26" width="172" height="7" rx="3" fill="#7c3aed" />
                <path d="M30 30 18 52h24ZM170 30l-12 22h24Z" fill="none" stroke="#5b5275" strokeWidth="2" />
                <rect x="6" y="50" width="48" height="8" rx="4" fill="#ffc531" />
                <rect x="146" y="50" width="48" height="8" rx="4" fill="#ffc531" />
                {/* The two measures hang under the pans, clear of the hanger lines; the beam tilts to the larger one only after the answer. */}
                <text className="me-pan" x="30" y="71" textAnchor="middle" direction="rtl">{q.left}</text>
                <text className="me-pan" x="170" y="71" textAnchor="middle" direction="rtl">{q.right}</text>
              </g>
              <circle cx="100" cy="30" r="6" fill="#ffc531" stroke="#231942" strokeWidth="2" />
            </svg>
          </div>
        )}
      </div>
      <div className={"ag-choices me-choices" + (q.kind === "compare" ? " is-compare" : "")} key={key} dir={q.kind === "compare" ? "ltr" : undefined}>
        {(q.kind === "compare" ? (["left", "equal", "right"] as Side[]) : options).map((v) => {
          const label = q.kind === "compare" ? (v === "left" ? q.left : v === "right" ? q.right : "שווים") : v;
          return (
            <button
              key={v}
              type="button"
              className={"ag-choice" + (done && v === answer ? " is-right" : picked === v ? " is-wrong" : "")}
              onClick={() => choose(v)}
              aria-label={q.kind === "compare" ? (v === "equal" ? "שניהם שווים (=)" : label + " (" + SIDE_TEXT[v as Side] + ")") : label + " (מקש " + (options.indexOf(v) + 1) + ")"}
            >
              {q.kind === "compare" && v !== "equal" ? <Measure text={label} /> : q.kind === "compare" ? <span className="me-measure" dir="rtl"><b>=</b><small>שווים</small></span> : /\d/.test(label) ? <Measure text={label} /> : <span dir="rtl">{label}</span>}
            </button>
          );
        })}
      </div>
      <p className="me-help">{api.level === 2 ? "1 מ׳ = 100 ס״מ · 1 ק״מ = 1,000 מ׳ · 1 ס״מ = 10 מ״מ · 1 ק״ג = 1,000 גרם" : "ס״מ = סנטימטר · מ׳ = מטר · ק״מ = קילומטר · ק״ג = קילוגרם"}</p>
    </div>
  );
}

export default defineGame({
  slug: "measure-estimate",
  title: "רובוט המדידות",
  howTo: "הרובוט שכח איך מודדים. עזרו לו לבחור את היחידה או המידה הסבירה, ובשלב המאתגר להשוות מידות ביחידות שונות.",
  controls: "הקישו על תשובה. במקלדת: מקשי המספרים, ובהשוואה גם חצים ו־=.",
  levels: [
    { name: "קל", hint: "ס״מ, מ׳ או ק״מ?" },
    { name: "בינוני", hint: "משקלים בגרם ובק״ג, ואורכים" },
    { name: "מאתגר", hint: "השוואה עם המרת יחידות" },
  ],
  lives: 3,
  rounds: () => 10,
  roundLabel: "שאלה",
  theme: ["#9fb0c8", "#35b8ff"],
  Play,
});

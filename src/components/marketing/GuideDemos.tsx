"use client";

import { useState } from "react";

const questions = [
  { ask: "לאן יצאה הכיתה?", options: ["ליער", "לנחל", "למוזיאון"], answer: "לנחל" },
  { ask: "מה עשו בתחנה הראשונה?", options: ["ציירו מפה", "שרו שיר", "חיפשו מפתח"], answer: "ציירו מפה" },
  { ask: "מה שמעו ליד הגשר?", options: ["צלצול פעמון", "משק כנפיים", "קרקור צפרדע"], answer: "קרקור צפרדע" },
  { ask: "איזה פרי אכלו בהפסקה?", options: ["תפוח", "אבטיח", "בננה"], answer: "אבטיח" },
  { ask: "מה הכותרת שנבחרה לאלבום?", options: ["יום על המים", "יומן היער", "סיפור בגשר"], answer: "יום על המים" },
];

export function GraduationQuiz() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const question = questions[round];
  const picked = answers[round];
  return <div className="guide-demo">
    <h3>נסו את חידון הסיום</h3>
    {question ? <>
      <p>שאלה {round + 1} מתוך {questions.length}</p>
      <fieldset><legend>{question.ask}</legend>
        <div className="guide-controls">{question.options.map((opt) => <button key={opt} type="button" aria-pressed={opt === picked} disabled={!!picked} onClick={() => setAnswers([...answers, opt])}>{opt}</button>)}</div>
      </fieldset>
      <div aria-live="polite">{picked && <p>{picked === question.answer ? "נכון!" : `התשובה בסיפור היא ״${question.answer}״.`}</p>}</div>
      {picked && <button type="button" className="market-button" onClick={() => setRound(round + 1)}>{round === questions.length - 1 ? "לתוצאות החידון" : "לשאלה הבאה"}</button>}
    </> : <div aria-live="polite"><p>סיימתם! עניתם נכון על {answers.filter((a, i) => a === questions[i].answer).length} מתוך {questions.length} שאלות.</p>
      <button type="button" className="market-button" onClick={() => { setAnswers([]); setRound(0); }}>לסיבוב נוסף</button></div>}
  </div>;
}

const cards = ["🧑‍🚀 נועם", "🧑‍🎨 טל", "🧑‍🎨 טל", "🧑‍🚀 נועם"];
export function MemoryDemo() {
  const [deck, setDeck] = useState(cards);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const finished = found.length === deck.length;
  function flip(index: number) {
    const pair = [...open, index];
    if (pair.length === 2 && deck[pair[0]] === deck[index]) {
      setFound([...found, ...pair]);
      setOpen([]);
    } else setOpen(pair);
  }
  function restart() {
    const next = [...cards];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setDeck(next); setFound([]); setOpen([]);
  }
  return <div className="guide-demo"><h3>התאימו שני זוגות של חברים</h3>
    <div className="memory-row">{deck.map((card, i) => {
      const visible = open.includes(i) || found.includes(i);
      return <button type="button" key={i} disabled={visible || open.length === 2} onClick={() => flip(i)} aria-label={visible ? card : `הפיכת קלף ${i + 1}`}>{visible ? card : "?"}</button>;
    })}</div>
    <p aria-live="polite">{finished ? "מצאתם את שני הזוגות!" : open.length === 2 ? "שני חברים שונים. זכרו את המיקום ונסו שוב." : `נמצאו ${found.length / 2} מתוך שני זוגות.`}</p>
    {open.length === 2 && <button className="market-button" onClick={() => setOpen([])}>כיסוי הקלפים</button>}
    {finished && <button className="market-button" onClick={restart}>ערבוב למשחק חדש</button>}
  </div>;
}

export function ShareIdea({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  async function copy() {
    try { await navigator.clipboard.writeText(text); setStatus("copied"); }
    catch { setStatus("manual"); }
  }
  return <div className="guide-share"><button type="button" onClick={copy}>העתקת הרעיון לקבוצת הוועד</button>
    <span role="status">{status === "copied" && "הטקסט והקישור הועתקו."}</span>
    {status === "manual" && <label>סמנו והעתיקו את ההודעה<textarea readOnly value={text} onFocus={(e) => e.target.select()} /></label>}
  </div>;
}

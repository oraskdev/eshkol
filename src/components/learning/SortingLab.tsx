"use client";

import Link from "next/link";
import { useState } from "react";
import { traceSort } from "@/lib/learning/sorting";

const examples = [
  { name: "מעורבב", cards: [4, 2, 5, 1, 3] },
  { name: "מסודר", cards: [1, 2, 3, 4, 5] },
  { name: "הפוך", cards: [5, 4, 3, 2, 1] },
];

export function SortingLab({ selection }: { selection: boolean }) {
  const [cards, setCards] = useState(examples[0].cards);
  const [picked, pick] = useState<number | null>(null);
  // Each entry represents one comparison. A skipped guess earns no credit.
  const [history, setHistory] = useState<(boolean | null)[]>([]);
  const step = history.length;
  const attempted = history.filter(x => x !== null).length;
  const correct = history.filter(Boolean).length;
  function start(order: number[]) {
    setCards(order);
    pick(null);
    setHistory([]);
  }
  function edit(index: number) {
    if (picked === null) { pick(index); return; }
    if (picked === index) { pick(null); return; }
    const order = cards.slice();
    [order[index], order[picked]] = [order[picked], order[index]];
    start(order);
  }

  const steps = traceSort(cards, selection);
  const previous = steps[step - 1];
  const current = previous?.values ?? cards;
  const next = steps[step];
  const other = traceSort(cards, !selection);
  const method = selection ? "בחירה" : "בועות";
  function advance(guess?: boolean) {
    pick(null);
    if (!next) { setHistory([]); return; }
    setHistory([...history, guess === undefined ? null : guess === Boolean(next.swapped)]);
  }
  const feedback = history.at(-1);
  return <section id="sorting-lab" className="resource-preview measure-lab sorting-lab" lang="he" dir="rtl">
    <h2>מיון {method} צעד אחר צעד</h2>
    <p>{selection ? "מחפשים את הקלף הקטן ביותר בחלק שעדיין לא מוין. רק בסוף הסבב מחליפים אותו עם הראשון בחלק הזה, אם צריך." :
      "בודקים שכנים משמאל לימין. אם השמאלי גדול יותר, מחליפים ביניהם. בכל מעבר מדלגים על הסוף שכבר מוין ועוצרים אם לא הייתה החלפה."}</p>
    <fieldset>
      <legend>סדר הקלפים בהתחלה</legend>
      {examples.map(({ name },i)=><label key={name}>
        <input type="radio" name="sort-cards" checked={cards.every((v,j)=>v===examples[i].cards[j])} onChange={()=>start(examples[i].cards)}/>
        {name}
      </label>)}
    </fieldset>
    <p>ליצירת שורה משלכם בחרו שני קלפים. הם יחליפו מקומות והתרגול יתחיל מחדש. לחיצה חוזרת על אותו קלף מבטלת את הבחירה.</p>
    <div className="sort-editor" role="group" aria-label="עריכת שורת ההתחלה" dir="ltr">
      {cards.map((v,i)=><button type="button" key={i} aria-pressed={picked===i}
        aria-label={"קלף "+v+", מקום "+(i+1)+" משמאל"} onClick={()=>edit(i)}>{v}</button>)}
    </div>
    <div className="sorting-board" role="status" aria-atomic="true">
      {picked!==null && <p>בחרתם בקלף {cards[picked]}. בחרו קלף שני בשורת ההתחלה.</p>}
      <div dir="ltr" className="sorting-cards">
        {current.map((v,i)=><span key={v} data-compare={next?.compared.includes(i)}>{v}</span>)}
      </div>
      <p>השוואות <strong>{step}</strong> · החלפות <strong>{previous?.swaps ?? 0}</strong></p>
      {feedback != null && previous && <p className="sort-reason">
        <strong>{feedback ? "צדקתם!" : "בדקו שוב את הכלל."}</strong>{" "}
        {selection ? previous.compared[1] < cards.length-1
          ? "הסריקה עדיין נמשכת. בשלב הזה רק מעדכנים את המועמד למינימום."
          : previous.swapped ? "הסריקה הסתיימה והמינימום נמצא במקום אחר." : "המינימום כבר נמצא בראש החלק שנותר."
          : previous.swapped ? "השכן השמאלי היה גדול מהימני ולכן החלפנו ביניהם." : "השכנים כבר בסדר עולה."}
      </p>}
      {previous && <p>{previous.swapped ?
        <>הקלפים במקומות {previous.swapped[0]+1} ו־{previous.swapped[1]+1} משמאל התחלפו.</> :
        "בהשוואה האחרונה לא הייתה החלפה."}
        {selection && <> הקלף הקטן ביותר שנמצא בסבב הוא {current[previous.minimum!]}.</>}
      </p>}
      {next ? <p><strong>סבב {next.pass}</strong> · משווים עכשיו את הקלפים המסומנים, {current[next.compared[0]]} ו־{current[next.compared[1]]}. האם תהיה החלפה בצעד הזה?</p> :
        <p><strong>הרשימה ממוינת.</strong> באותו סדר התחלתי, מיון {selection ? "בועות" : "בחירה"} מבצע {other.length} השוואות ו־{other.at(-1)?.swaps} החלפות.</p>}
      {attempted>0 && <p>תחזיות נכונות <strong>{correct} מתוך {attempted}</strong></p>}
    </div>
    {next && <div className="sorting-buttons sort-predict" role="group" aria-label="תחזית לצעד הבא">
      <button type="button" onClick={()=>advance(true)}>תהיה החלפה</button>
      <button type="button" onClick={()=>advance(false)}>בלי החלפה</button>
    </div>}
    <div className="sorting-buttons">
      <button type="button" disabled={!step} onClick={()=>{ pick(null); setHistory(history.slice(0,-1)); }}>חזרה</button>
      <button type="button" onClick={()=>advance()}>{next ? "ביצוע השוואה" : "מהתחלה"}</button>
    </div>
    <p>{selection ? "נסו להעביר את הקלף הקטן ביותר מקצה אחד לשני. מה משתנה במספר ההחלפות ומה קורה למספר ההשוואות?" :
      "נסו להציב את הקלף הקטן ביותר בקצה הימני. בכמה מעברים הוא יגיע למקומו?"}</p>
    <p><Link href={"/learn/"+(selection ? "bubble-sort-comparisons-count" : "selection-sort-swaps")+"#sorting-lab"}>
      {selection ? "להתנסות במיון בועות" : "להתנסות במיון בחירה"}
    </Link></p>
    <a href={"https://xlinux.nist.gov/dads/HTML/"+(selection ? "selectionSort" : "bubblesort")+".html"}>
      הגדרת מיון {method} במילון האלגוריתמים של NIST (באנגלית)
    </a>
  </section>;
}

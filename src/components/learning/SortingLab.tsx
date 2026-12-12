"use client";

import { useState } from "react";
import { traceSort } from "@/lib/learning/sorting";

const examples = [
  { name: "מעורבב", cards: [4, 2, 5, 1, 3] },
  { name: "מסודר", cards: [1, 2, 3, 4, 5] },
  { name: "הפוך", cards: [5, 4, 3, 2, 1] },
];

export function SortingLab({ selection }: { selection: boolean }) {
  const [choice, choose] = useState(0);
  const [step, move] = useState(0);
  const { cards } = examples[choice];
  const steps = traceSort(cards, selection);
  const previous = steps[step - 1];
  const current = previous?.values ?? cards;
  const next = steps[step];
  const other = traceSort(cards, !selection);
  const method = selection ? "בחירה" : "בועות";
  return <section className="resource-preview measure-lab sorting-lab" lang="he" dir="rtl">
    <h2>מיון {method} צעד אחר צעד</h2>
    <p>{selection ? "מחפשים את הקלף הקטן ביותר בחלק שעדיין לא מוין. רק בסוף הסבב מחליפים אותו עם הראשון בחלק הזה, אם צריך." :
      "בודקים שכנים משמאל לימין. אם השמאלי גדול יותר, מחליפים ביניהם. בכל מעבר מדלגים על הסוף שכבר מוין ועוצרים אם לא הייתה החלפה."}</p>
    <fieldset>
      <legend>סדר הקלפים בהתחלה</legend>
      {examples.map(({ name },i)=><label key={name}>
        <input type="radio" name="sort-cards" checked={choice===i} onChange={()=>{ choose(i); move(0); }}/>
        {name}
      </label>)}
    </fieldset>
    <div className="sorting-board" role="status" aria-atomic="true">
      <div dir="ltr" className="sorting-cards">
        {current.map((v,i)=><span key={v} data-compare={next?.compared.includes(i)}>{v}</span>)}
      </div>
      <p>השוואות <strong>{step}</strong> · החלפות <strong>{previous?.swaps ?? 0}</strong></p>
      {previous && <p>{previous.swapped ?
        <>הקלפים במקומות {previous.swapped[0]+1} ו־{previous.swapped[1]+1} משמאל התחלפו.</> :
        "בהשוואה האחרונה לא הייתה החלפה."}
        {selection && <> הקלף הקטן ביותר שנמצא בסבב הוא {current[previous.minimum!]}.</>}
      </p>}
      {next ? <p><strong>סבב {next.pass}</strong> · משווים עכשיו את הקלפים המסומנים, {current[next.compared[0]]} ו־{current[next.compared[1]]}. האם תהיה החלפה בצעד הזה?</p> :
        <p><strong>הרשימה ממוינת.</strong> באותו סדר התחלתי, מיון {selection ? "בועות" : "בחירה"} מבצע {other.length} השוואות ו־{other.at(-1)?.swaps} החלפות.</p>}
    </div>
    <div className="sorting-buttons">
      <button type="button" disabled={!step} onClick={()=>move(step-1)}>חזרה</button>
      <button type="button" onClick={()=>move(next ? step+1 : 0)}>{next ? "ביצוע השוואה" : "מהתחלה"}</button>
    </div>
    <a href={"https://xlinux.nist.gov/dads/HTML/"+(selection ? "selectionSort" : "bubblesort")+".html"}>
      הגדרת מיון {method} במילון האלגוריתמים של NIST (באנגלית)
    </a>
  </section>;
}

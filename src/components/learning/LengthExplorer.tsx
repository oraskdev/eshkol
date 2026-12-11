"use client";

import { useState } from "react";

export function LengthExplorer({ ruler }: { ruler: boolean }) {
  const [selection, setSelection] = useState(0);
  const choices = ruler ? [0, 3, 5] : [1, 2, 4];
  const unit = ruler ? 1 : choices[selection];
  const start = ruler ? choices[selection] : 0;
  const length = ruler ? 6 : 8;
  const end = start + length;
  const divisions = ruler ? 12 : length;
  const count = length / unit;
  const step = 312 / divisions;
  const result = ruler
    ? `הקצוות על הסימונים ${start} ו־${end}. בין הקצוות יש ${length} מרווחים של סנטימטר אחד.`
    : `אורך הסרט ${length} משבצות. צריך ${count} כרטיסים, כל אחד באורך ${unit === 1 ? "משבצת אחת" : unit + " משבצות"}.`;

  return (
    <section className="resource-preview length-explorer" dir="rtl" lang="he">
      <h2>{ruler ? "האם האורך משתנה כשהסרט זז?" : "אותו סרט, כרטיסים בגדלים שונים"}</h2>
      <p>{ruler ? "בחרו היכן מתחיל הסרט ונסו לנחש על איזה סימון יגיע הקצה השני." : "נסו לכסות את הסרט בשני כרטיסים בלבד. מה צריך להיות האורך של כל כרטיס?"}</p>
      <fieldset>
        <legend>{ruler ? "סימון ההתחלה בסנטימטרים" : "אורך כרטיס במשבצות"}</legend>
        {choices.map((n, i) => (
          <label key={n}>
            <input type="radio" name={ruler ? "start-mark" : "card-size"} checked={i === selection}
              onChange={() => setSelection(i)} value={n} />
            {n}
          </label>
        ))}
      </fieldset>
      <svg viewBox="0 0 348 126" aria-hidden="true" direction="ltr">
        <rect x={18 + start * step} y="9" width={length * step} height="27" fill="#12575c" rx="3" />
        {Array.from({ length: count }, (_, i) => (
          <rect key={i} x={18 + (start + i * unit) * step} y="41" width={step * unit}
            height="29" fill={i % 2 ? "#f9cb79" : "#fce9bd"} stroke="#573a13" strokeWidth="1.5" />
        ))}
        <path d="M18 81H330" stroke="#183651" strokeWidth="2" />
        {Array.from({ length: divisions + 1 }, (_, i) => (
          <g key={i} transform={`translate(${18 + step * i},0)`}>
            <line y1="76" y2="92" stroke="#183651" strokeWidth="2" />
            <text y="113" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#183651">{i}</text>
          </g>
        ))}
      </svg>
      <p role="status" aria-atomic="true">{result}</p>
      <details>
        <summary>איך בודקים?</summary>
        <p>{ruler ? `מחסרים את סימון ההתחלה מסימון הסיום. בדקו בספירה של הרווחים מתחת לסרט. הסימון הראשון הוא רק נקודת המוצא.` : "שני כרטיסים של ארבע משבצות מכסים את כל שמונה המשבצות. בחרו עכשיו בכרטיס של שתי משבצות. צריך פי שניים כרטיסים כדי להגיע לאותו קצה."}</p>
      </details>
      <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${ruler ? 20 : 16}`}>יעד הלמידה במדידת אורך (באנגלית)</a>
    </section>
  );
}

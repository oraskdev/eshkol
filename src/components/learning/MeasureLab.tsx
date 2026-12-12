"use client";

import { useState } from "react";

function Jug({ volume }: { volume: number }) {
  const height = volume * 0.4;
  return (
    <svg viewBox="0 0 320 246" aria-hidden="true" direction="ltr">
      <path d="M221 50 H247 Q272 50 272 75 V126 Q272 151 247 151 H221" fill="none" stroke="#285369" strokeWidth="8" />
      <path d="M61 11 H222 V228 H80 V34 Z" fill="#f5fbff" />
      <rect x="80" y={228 - height} width="142" height={height} fill="#82cfde" />
      <path d="M222 11 V228 H80 V34 L61 11 Z" fill="none" stroke="#163b50" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M80 ${228 - height} h142`} stroke="#075d74" strokeWidth="3" />
      {Array.from({ length: 21 }, (_, i) => (
        <g key={i} transform={`translate(80 ${228 - i * 10})`}>
          <path d={i % 4 ? "M0 0 h12" : "M0 0 h30"} stroke="#112b40" strokeWidth="2" />
          {i % 4 === 0 && <text x="-19" y="5" textAnchor="end" fontSize="16" fill="#112b40">{i * 25}</text>}
        </g>
      ))}
    </svg>
  );
}

function KitchenScale({ count, total }: { count: number; total: number }) {
  return (
    <svg viewBox="0 0 320 246" aria-hidden="true" direction="ltr">
      <path d="M37 146 H283 L301 217 Q301 230 288 230 H32 Q19 230 19 217 Z" fill="#164053" />
      <rect x="36" y="131" width="248" height="16" rx="7" fill="#527789" />
      <path d="M53 56 H267 L251 130 H69 Z" fill="#def1f6" stroke="#164053" strokeWidth="3" />
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={78 + 34 * i} y="94" width="28" height="32" rx="4" fill="#efb44e" stroke="#774613" strokeWidth="2" />
      ))}
      <rect x="81" y="164" width="158" height="49" rx="7" fill="#e6ffed" />
      <text x="160" y="198" textAnchor="middle" fontWeight="700" fontSize="28" fill="#163b32">{total} g</text>
    </svg>
  );
}

export function MeasureLab({ jug }: { jug: boolean }) {
  const [index, setIndex] = useState(jug ? 0 : 2);
  const count = [0, 1, 3, 5][index];
  const total = 120 + 45 * count;
  const volume = [125, 275, 425][index];
  const base = Math.floor(volume / 100) * 100;
  const steps = (volume - base) / 25;
  const labels = jug ? ["א", "ב", "ג"] : ["ריק", "1", "3", "5"];
  return (
    <section className="resource-preview measure-lab" lang="he" dir="rtl">
      <h2>{jug ? "כמה מים יש בכד?" : "מה המסה של קובייה אחת?"}</h2>
      <p>{jug
        ? "המספרים על הכד מציינים מיליליטרים. בחרו מפלס וספרו את המרווחים בין שני קווים ממוספרים סמוכים."
        : "שקלו את הכלי הריק ואחר כך בחרו כמה קוביות זהות להכניס. איך אפשר לגלות את המסה של קובייה אחת גם בלי לשקול אותה בנפרד?"}</p>
      <fieldset>
        <legend>{jug ? "מפלס המים" : "מספר הקוביות בכלי"}</legend>
        {labels.map((label, i) => (
          <label key={label}>
            <input type="radio" name={jug ? "water-level" : "cube-count"} checked={index === i}
              onChange={() => setIndex(i)} value={i} />
            {label}
          </label>
        ))}
      </fieldset>
      {jug ? <Jug volume={volume} /> : <KitchenScale count={count} total={total} />}
      <p role="status" aria-atomic="true">{jug
        ? `בין ${base} ל־${base + 100} יש ארבעה מרווחים שווים. המים מגיעים לקו ${steps === 1 ? "הראשון" : "השלישי"} מעל ${base}.`
        : `${count === 0 ? "כלי ריק" : count === 1 ? "כלי וקובייה אחת" : "כלי עם " + count + " קוביות"} · המאזניים מראים ${total} גרם.`}</p>
      <details key={index}>
        <summary>{jug ? "בדיקת הנפח" : count ? "בדיקת מסת הקובייה" : "למה שוקלים כלי ריק?"}</summary>
        <p>{jug
          ? `מחלקים 100 בארבעה מרווחים ומקבלים 25 מ״ל למרווח. מוסיפים ל־${base} עוד ${steps * 25} ומקבלים ${volume} מ״ל.`
          : count === 0
            ? "הכלי לבדו מוסיף 120 גרם לכל שקילה. רשמו את המספר ובחרו עכשיו שלוש קוביות."
            : `מחסרים את מסת הכלי, 120 גרם, מהקריאה ומקבלים ${total - 120} גרם. ${count === 1 ? "זו המסה של קובייה אחת." : "מחלקים ב־" + count + " ומקבלים 45 גרם לקובייה."}`}</p>
      </details>
      <a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=31">יעד הלמידה במדידה (באנגלית)</a>
    </section>
  );
}

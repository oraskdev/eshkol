"use client";

import { useState } from "react";

const nights = [[20, 10], [15, 45], [40, 35]];
const timers = [[3, 5], [4, 6], [5, 6]];

function Midnight({ before, after }: { before: number; after: number }) {
  const split = 300 * before / (before + after);
  const start = "23:" + (60 - before);
  const end = "00:" + after;
  return <>
    <svg viewBox="0 0 340 110" direction="ltr" aria-hidden="true">
      <rect x="20" y="45" width={split} height="22" rx="2" fill="#193c66" />
      <rect x={20 + split} y="45" width={300 - split} height="22" rx="2" fill="#087c70" />
      {[start, "00:00", end].map((label, i) => (
        <g key={label} transform={`translate(${[20, 20 + split, 320][i]} 0)`}>
          <path d="M0 38V74" stroke="#173044" strokeWidth="3" />
          <text y={i === 1 ? 95 : 29} textAnchor={i === 0 ? "start" : i === 1 ? "middle" : "end"}
            fontWeight="bold" fontSize="19" fill="#173044">{label}</text>
        </g>
      ))}
    </svg>
    <p role="status">מתחילים בשעה <bdi>{start}</bdi>, עוברים בחצות ומסיימים בשעה <bdi>{end}</bdi> למחרת.</p>
    <details>
      <summary>בדיקת משך הזמן</summary>
      <p>משלימים את השעה האחרונה של היום. מתוך 60 דקות כבר עברו {60 - before}, ולכן נותרו {before} דקות. אחרי חצות עברו עוד {after} דקות. בסך הכול עברו {before + after} דקות.</p>
    </details>
  </>;
}

function Hourglasses({ short, long }: { short: number; long: number }) {
  const events = (step: number) => Array.from({ length: Math.floor(30 / step) }, (_, i) => step * (i + 1));
  const first = events(short).find(t => t % long === 0)!;
  return <>
    <svg viewBox="0 0 340 119" direction="ltr" aria-hidden="true">
      {[short, long].map((step, i) => (
        <g key={step} transform={`translate(20 ${i === 0 ? 26 : 67})`}>
          <path d="M0 0H300" stroke="#8da6af" strokeWidth="2" />
          {events(step).map(t => i === 0
            ? <circle key={t} cx={10 * t} r="6" fill="#193c66" />
            : <rect key={t} x={10 * t - 6} y="-6" width="12" height="12" fill="#087c70" />)}
        </g>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${20 + 50 * i} 0)`}>
          <path d="M0 10V84" stroke="#193c66" strokeDasharray="2 4" opacity=".45" />
          <text y="106" textAnchor="middle" fill="#173044" fontSize="17">{i * 5}</text>
        </g>
      ))}
    </svg>
    <p role="status">דקות ההתרוקנות בחצי השעה הראשונה</p>
    <p>עיגולים · שעון של {short} דקות · <bdi dir="ltr">{events(short).join(", ")}</bdi></p>
    <p>ריבועים · שעון של {long} דקות · <bdi dir="ltr">{events(long).join(", ")}</bdi></p>
    <details>
      <summary>בדיקת המפגש הראשון</summary>
      <p>מחפשים את הדקה הראשונה שמופיעה בשתי הרשימות. בדקה {first} השעון הקצר השלים {first / short} מחזורים והארוך השלים {first / long}. שניהם התרוקנו יחד בפעם הראשונה.</p>
    </details>
  </>;
}

export function TimeIntervals({ night }: { night: boolean }) {
  const [index, setIndex] = useState(0);
  const choices = night ? nights : timers;
  const [a, b] = choices[index];
  return (
    <section className="resource-preview measure-lab" lang="he" dir="rtl">
      <h2>{night ? "כמה דקות עברו משני צדי חצות?" : "מתי שני השעונים מתרוקנים יחד?"}</h2>
      <p>{night
        ? "בחרו מסלול וחשבו בנפרד את הדקות עד חצות ואחריה. בכל הדוגמאות השעון פועל ברציפות ללא שינוי בשעה."
        : "מתחילים יחד והופכים כל שעון מיד כשהוא מתרוקן. חפשו עיגול וריבוע זה מעל זה. מתי זה קורה לראשונה?"}</p>
      <fieldset>
        <legend>{night ? "מסלול הלילה" : "משך כל שעון בדקות"}</legend>
        {choices.map(([x, y], i) => (
          <label key={i}>
            <input type="radio" name="interval" checked={i === index} onChange={() => setIndex(i)} />
            {night ? ["א", "ב", "ג"][i] : `${x} ו־${y}`}
          </label>
        ))}
      </fieldset>
      {night ? <Midnight key={index} before={a} after={b} /> : <Hourglasses key={index} short={a} long={b} />}
      <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${night ? 31 : 42}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
    </section>
  );
}

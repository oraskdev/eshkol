"use client";

import { useState } from "react";
import styles from "./FrequencyTable.module.css";

export function FrequencyTable({ independence }: { independence: boolean }) {
  const total = independence ? 50 : 40;
  const [both, setBoth] = useState(independence ? 9 : 12);
  const [selection, setSelection] = useState(0);
  const rows = independence ? ["כחול", "צבע אחר"] : ["רוכבים", "שאר הקבוצה"];
  const columns = independence ? ["עיגול", "בלי עיגול"] : ["עם כריך", "בלי כריך"];
  const values = [[both, 20 - both, 20], [15 - both, total - 35 + both, total - 20], [15, total - 15, total]];
  const base = independence ? 20 : [total, 20, 15][selection];
  const product = both * total;
  const options = ["כל המשתתפים", "רק רוכבים", "רק מי שהביאו כריך"];

  return <section className={styles.lab} id="two-way-lab" aria-labelledby="frequency-title">
    <h2 id="frequency-title">{independence ? "כמה עיגולים צריך להעביר?" : "אותו תא, שלוש שאלות"}</h2>
    {independence ? <>
      <p>שנו את מספר העיגולים על הכרטיסים הכחולים עד ששיעור העיגולים בכחולים יהיה זהה לשיעור בחפיסה כולה. סכומי השורות והעמודות נשארים קבועים.</p>
      <label htmlFor="marked-blue">כרטיסים כחולים עם עיגול · {both}</label>
      <input id="marked-blue" type="range" dir="ltr" min="0" max="15" value={both}
        onChange={event => setBoth(event.target.valueAsNumber)} />
    </> : <>
      <p>בחרו ממי מגרילים משתתף. מה הסיכוי שייבחר רוכב שהביא כריך?</p>
      <div role="group" aria-label="קבוצת הבחירה">
        {options.map((option, i) => <button key={option} type="button" aria-pressed={i === selection}
          onClick={() => setSelection(i)}>{option}</button>)}
      </div>
    </>}
    <table>
      <caption>{independence ? "חלוקת הכרטיסים בחפיסה" : "משתתפי החוג לפי אופן ההגעה והבאת כריך"}</caption>
      <thead><tr><td/>{[...columns, "סך הכול"].map(column =>
        <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{values.map((row, i) => <tr key={i}>
        <th scope="row">{rows[i] ?? "סך הכול"}</th>
        {row.map((v,j) => <td key={j} className={i === 0 && j === 0 ? styles.both :
          (independence || selection === 1 ? i === 0 : selection === 2 ? j === 0 : i < 2 && j < 2) ? styles.group : undefined}>{v}</td>)}
      </tr>)}</tbody>
    </table>
    <output aria-live="polite" aria-atomic="true">
      <strong>{independence ? "בכרטיסים הכחולים" : options[selection]} · <bdi dir="ltr">{both} / {base} = {100 * both / base}%</bdi></strong>
      {independence ? <>
        <span>בכל החפיסה יש עיגול על 15 מתוך 50 כרטיסים (30%).</span>
        <span>{product === 300 ? "השיעורים שווים. המאורעות בלתי תלויים." :
          product > 300 ? "השיעור בכחולים גבוה יותר. העבירו עיגול לכרטיס בצבע אחר." :
          "השיעור בכחולים נמוך יותר. העבירו עיגול לכרטיס כחול."}</span>
      </> : <span>{["בכל החוג יש 40 משתתפים. מתוכם 12 גם רכבו וגם הביאו כריך.",
        "נשארו 20 רוכבים בשורה הראשונה. מתוכם 12 הביאו כריך.",
        "נשארו 15 משתתפים בעמודה הראשונה. מתוכם 12 רכבו."][selection]}</span>}
    </output>
    <button type="button" onClick={() => { setBoth(independence ? 9 : 12); setSelection(0); }}>איפוס</button>
  </section>;
}

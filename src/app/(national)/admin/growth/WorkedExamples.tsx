"use client";

import { useState } from "react";
import { gapSearchKey, matchingGaps, coverageGroups } from "@/lib/growth/gap-search";
import type { ExampleSummary } from "@/lib/growth/worked-examples";
import styles from "./worked-examples.module.css";

const languages = { he: "עברית", ar: "ערבית", ru: "רוסית" };
const size = 8;

export function WorkedExamples({ summary }: { summary: ExampleSummary }) {
  const [term, setTerm] = useState("");
  const [lesson, setLesson] = useState("");
  const [language, setLanguage] = useState("");
  const [band, setBand] = useState("");
  const [coverage, setCoverage] = useState("missing");
  const [limit, setLimit] = useState(size);
  const rows = summary?.rows ?? [];
  const bands = [...new Set(rows.map(r => r.band))].sort((a,b) => a.localeCompare(b,"he"));
  const query = gapSearchKey(lesson);
  const filtered = rows.filter(r =>
    (!band || r.band === band) && (!language || r.lang === language) &&
    r.subject.toLowerCase().includes(term.trim().toLowerCase()));
  const groups = coverageGroups(filtered);
  const matches = matchingGaps(groups.find(g => g.key === coverage)!.rows, query);
  const missing = matches.reduce((n, row) => n + row.gaps.length, 0);
  return <section id="worked-examples" className={styles.report} aria-labelledby="examples-heading">
    <h3 id="examples-heading">דוגמאות פתורות בספריית השיעורים</h3>
    {!summary ? <p>נתוני הדוגמאות הפתורות אינם זמינים כעת.</p> : <>
      <p>ב־{summary.worked} מתוך {summary.total} שיעורים יש דוגמה עם שלבי פתרון ובדיקה עצמית. ב־{summary.missing} שיעורים חסר החלק הזה.</p>
      <p className="growth-muted">כל כתובת בקטלוג הנוכחי נספרת פעם אחת לפי קבוצת הגיל שפורסמה ושפת ההסבר. המספרים מתארים את התוכן ואינם מעידים על ביקוש או על הישגים.</p>
      <details>
        <summary>איתור שיעורים לבדיקה וייצוא נתונים</summary>
        <div className={styles.filters}>
          <label>חיפוש מקצוע<input type="search" value={term} onChange={e => {setTerm(e.target.value); setLimit(size);}}/></label>
          <label>שם או כתובת של שיעור ללא דוגמה
            <input type="search" dir="auto" value={lesson} onChange={e => {setLesson(e.target.value); setLimit(size);}}/>
          </label>
          <label>קבוצת גיל<select value={band} onChange={e => {setBand(e.target.value); setLimit(size);}}>
            <option value="">כל הגילים</option>
            {bands.map(b => <option key={b}>{b}</option>)}
          </select></label>
          <label>שפת ההסבר<select value={language} onChange={e => {setLanguage(e.target.value); setLimit(size);}}>
            <option value="">כל השפות</option>
            {Object.entries(languages).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select></label>
          <label>מצב הדוגמאות בקבוצה
            <select value={coverage} onChange={e => {setCoverage(e.target.value); setLimit(size);}}>
              {groups.map(g => <option key={g.key} value={g.key}>{g.label} ({g.rows.length})</option>)}
            </select>
          </label>
        </div>
        <p className="growth-muted">המספרים בבחירת המצב מציגים קבוצות לפי מקצוע, גיל ושפה, לפני חיפוש שיעור. החיפוש לפי שם או כתובת מוצא רק שיעורים שחסרה בהם דוגמה.</p>
        <p role="status">{query && coverage === "complete"
          ? "בקבוצות עם כיסוי מלא אין שיעורים ללא דוגמה. כדי לראות את הקבוצות יש לנקות את חיפוש השיעור."
          : query
          ? (matches.length
            ? `שיעורים תואמים ללא דוגמה: ${missing}. מספרי הכיסוי מתייחסים לקבוצה המלאה.`
            : "לא נמצאו שיעורים ללא דוגמה לפי החיפוש והמסננים.")
          : matches.length ? `נמצאו ${matches.length} קבוצות ובהן ${missing} שיעורים ללא דוגמה פתורה.` : "לא נמצאו קבוצות בסינון הזה. אפשר לשנות את הסינון."}</p>
        <ul className={styles.results}>
          {matches.slice(0,limit).map(r => <li key={r.sample}>
            <strong>{r.subject} · {r.band} · {languages[r.lang]}</strong>
            <span>עם דוגמה {r.worked} מתוך {r.total} · ללא דוגמה {r.missing}</span>
            {r.missing ? (
              <details key={query} className={styles.lessons} open={!!query}>
                <summary>
                  {query ? `התאמות לחיפוש (${r.gaps.length})` : r.missing === 1 ? "שיעור לבדיקה" : `כל השיעורים לבדיקה (${r.missing})`}
                  <span className={styles.context}> · {r.subject} · {r.band} · {languages[r.lang]}</span>
                </summary>
                <ol>
                  {r.gaps.map(({slug, title}) => (
                    <li key={slug}>
                      <a href={"/learn/" + slug}><bdi lang={r.lang}>{title}</bdi></a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : (
              <a href={"/learn/" + r.sample + "#worked-explanation"}
                aria-label={`דוגמה פתורה · ${r.subject} · ${r.band} · ${languages[r.lang]}`}>
                דוגמה פתורה
              </a>
            )}
          </li>)}
        </ul>
        {limit < matches.length && <button type="button" onClick={() => setLimit(limit + size)}>הצגת קבוצות נוספות</button>}
        <p><a href="/admin/growth/export?report=worked-examples">הורדת CSV של כל הקבוצות ללא סינון</a></p>
      </details>
    </>}
  </section>;
}

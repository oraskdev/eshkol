"use client";
import { useState } from "react";
import { grades } from "@/lib/learning/search";

export function WorksheetAgeSubject({
  bands, subjectsByBand, initialBand, initialSubject,
}: {
  bands: string[];
  subjectsByBand: Record<string, string[]>;
  initialBand: string;
  initialSubject: string;
}) {
  const [band, setBand] = useState(initialBand);
  const [subject, setSubject] = useState(initialSubject);
  const options = subjectsByBand[band] ?? [];
  const unsupported = !!subject && !options.includes(subject);
  return <>
    <label className="finder-band">
      גיל או כיתה
      <select name="band" value={band} onChange={(event) => {
        const next = event.target.value;
        setBand(next);
        if (!(subjectsByBand[next] ?? []).includes(subject)) setSubject("");
      }}>
        <option value="">כל הגילים</option>
        {bands.map((b) => <option key={b} value={b}>{grades.includes(b) ? "כיתה " + b : b}</option>)}
      </select>
    </label>
    <label className="finder-subject">
      מקצוע או נושא
      <select name="subject" value={subject} onChange={(event) => setSubject(event.target.value)}>
        <option value="">כל המקצועות</option>
        {unsupported && <option value={subject} disabled>{subject} — לא נמצא מיפוי מתאים</option>}
        {options.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <small role="status" className="worksheet-filter-hint">
        {band ? "מקצועות שיש להם תוכן או מקור לימודי מתאים לגיל שנבחר." : "בחרו גיל כדי לצמצם למקצועות המתאימים לו."}
      </small>
    </label>
  </>;
}

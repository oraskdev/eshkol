"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function WorksheetAgeSubject({
  bands, subjectsByBand, initialBand, initialSubject, labels = {},
}: {
  bands: string[];
  subjectsByBand: Record<string, string[]>;
  initialBand: string;
  initialSubject: string;
  /** Display names for band and subject values, in the reader's language (values stay Hebrew). */
  labels?: Record<string, string>;
}) {
  const t = useT();
  const [band, setBand] = useState(initialBand);
  const [subject, setSubject] = useState(initialSubject);
  const options = subjectsByBand[band] ?? [];
  const unsupported = !!subject && !options.includes(subject);
  const label = (v: string) => labels[v] ?? v;
  return <>
    <label className="finder-band">
      {t("גיל או כיתה")}
      <select name="band" value={band} onChange={(event) => {
        const next = event.target.value;
        setBand(next);
        if (!(subjectsByBand[next] ?? []).includes(subject)) setSubject("");
      }}>
        <option value="">{t("כל הגילים")}</option>
        {bands.map((b) => <option key={b} value={b}>{label(b)}</option>)}
      </select>
    </label>
    <label className="finder-subject">
      {t("מקצוע או נושא")}
      <select name="subject" value={subject} onChange={(event) => setSubject(event.target.value)}>
        <option value="">{t("כל המקצועות")}</option>
        {unsupported && <option value={subject} disabled>{subject} — {t("לא נמצא מיפוי מתאים")}</option>}
        {options.map((s) => <option key={s} value={s}>{label(s)}</option>)}
      </select>
      <small role="status" className="worksheet-filter-hint">
        {band ? t("מקצועות שיש להם תוכן או מקור לימודי מתאים לגיל שנבחר.") : t("בחרו גיל כדי לצמצם למקצועות המתאימים לו.")}
      </small>
    </label>
  </>;
}

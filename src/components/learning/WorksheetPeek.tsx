"use client";

import { useState } from "react";
import "./public-preview.css";

export function WorksheetPeek({ slug, title }: { slug: string; title: string }) {
  const [shown, setShown] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const src = "/api/learning/preview/ws-" + slug;
  return (
    <details className="worksheet-peek" name="worksheet-peek" onToggle={(event) => {
      if (event.currentTarget.open) setShown(true);
    }}>
      <summary>תצוגה מקדימה</summary>
      {shown && !error && <img key={attempt} loading="lazy" src={src} width="840" height="1188" alt={"הצצה לעמוד הראשון · " + title} onError={() => setError(true)} />}
      {shown && error && <div className="worksheet-preview-error"><span>התצוגה לא נטענה כרגע. ניתן לנסות שוב או לפתוח את דף העבודה.</span><button type="button" onClick={() => { setAttempt((n) => n + 1); setError(false); }}>טעינה מחדש</button></div>}
      <noscript><a href={src}>פתיחת תמונת העמוד הראשון</a></noscript>
    </details>
  );
}

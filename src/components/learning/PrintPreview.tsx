"use client";

import { useRef, useState } from "react";
import "./public-preview.css";

export function PrintPreview({ item, title }: { item: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [fitPage, setFitPage] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const src = "/api/learning/preview/" + encodeURIComponent(item);
  return (
    <figure className="print-preview">
      <figcaption>
        <span>תצוגה מקדימה <small>העמוד הראשון</small></span>
        <a href={src} onClick={(e) => {
          if (!dialog.current?.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          setFitPage(false);
          dialog.current.showModal();
        }}>הגדלה <span aria-hidden="true">⤢</span></a>
      </figcaption>
      <div className="print-preview-desk">
        {!error ? <img key={attempt} src={src} width="840" height="1188" alt={"העמוד הראשון של " + title + " עם סימן המים של KitaAlef"} onError={() => setError(true)} /> : <div className="worksheet-preview-error"><span>לא הצלחנו לטעון את התצוגה המקדימה. נסו שוב או המשיכו לעיין בדף.</span><button type="button" onClick={() => { setAttempt((n) => n + 1); setError(false); }}>טעינה מחדש</button></div>}
      </div>
      <dialog ref={dialog} className="print-preview-dialog" aria-label={"תצוגה מוגדלת של " + title}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="print-preview-toolbar"><strong>{title}</strong>
          <button type="button" aria-pressed={fitPage} onClick={() => setFitPage(!fitPage)}>{fitPage ? "גודל קריאה" : "התאמה לרוחב"}</button>
          <button type="button" onClick={() => dialog.current?.close()}>סגירה ✕</button>
        </div>
        <div className="print-preview-viewport" data-fit={fitPage} role="region" aria-label="עמוד התצוגה המקדימה, ניתן לגלול לאורך ולרוחב" tabIndex={0}>
          <img loading="lazy" src={src} width="840" height="1188" alt={"עמוד מוגדל · " + title} />
        </div>
      </dialog>
    </figure>
  );
}

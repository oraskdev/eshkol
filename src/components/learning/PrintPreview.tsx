"use client";

import { signal } from "@/lib/growth/client";
import { useRef, useState } from "react";
import "./public-preview.css";
import { PreviewImage } from "./PreviewImage";

export function PrintPreview({ item, title }: { item: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [fitPage, setFitPage] = useState(false);
  const src = "/api/learning/preview/" + encodeURIComponent(item);
  return (
    <figure className="print-preview">
      <figcaption>
        <span>תצוגה מקדימה <small>העמוד הראשון</small></span>
        <a href={src} onClick={(e) => {
          if (!dialog.current?.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          setFitPage(false);
          dialog.current.showModal();signal("preview-open");
        }}>הגדלה <span aria-hidden="true">⤢</span></a>
      </figcaption>
      <div className="print-preview-desk">
        <PreviewImage key={src} src={src} alt={"העמוד הראשון של " + title + " עם סימן המים של KitaAlef"} />
      </div>
      <dialog ref={dialog} className="print-preview-dialog" aria-label={"תצוגה מוגדלת של " + title}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="print-preview-toolbar"><strong>{title}</strong>
          <button type="button" aria-pressed={fitPage} onClick={() => setFitPage(!fitPage)}>{fitPage ? "גודל קריאה" : "התאמה לרוחב"}</button>
          <button type="button" onClick={() => dialog.current?.close()}>סגירה ✕</button>
        </div>
        <div className="print-preview-viewport" data-fit={fitPage} role="region" aria-label="עמוד התצוגה המקדימה, ניתן לגלול לאורך ולרוחב" tabIndex={0}>
          <PreviewImage key={src} lazy src={src} alt={"עמוד מוגדל · " + title} />
        </div>
      </dialog>
    </figure>
  );
}

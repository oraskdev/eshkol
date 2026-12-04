"use client";

import { useRef } from "react";
import "./public-preview.css";

export function PrintPreview({ item, title }: { item: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const src = "/api/learning/preview/" + encodeURIComponent(item);
  return (
    <figure className="print-preview">
      <figcaption>
        <span>תצוגה מקדימה <small>העמוד הראשון</small></span>
        <a href={src} onClick={(e) => {
          if (!dialog.current?.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          dialog.current.showModal();
        }}>הגדלה <span aria-hidden="true">⤢</span></a>
      </figcaption>
      <div className="print-preview-desk">
        <img src={src} width="840" height="1188" alt={"העמוד הראשון של " + title + " עם סימן המים של KitaAlef"} />
      </div>
      <dialog ref={dialog} className="print-preview-dialog" aria-label={"תצוגה מוגדלת של " + title}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="print-preview-toolbar"><strong>{title}</strong>
          <button type="button" onClick={() => dialog.current?.close()}>סגירה ✕</button>
        </div>
        <img loading="lazy" src={src} width="840" height="1188" alt={"עמוד מוגדל · " + title} />
      </dialog>
    </figure>
  );
}

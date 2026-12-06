"use client";

import { signal } from "@/lib/growth/client";
import { useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { translate, type ContentLang } from "@/lib/i18n/config";
import { CONTENT_CHROME } from "@/lib/i18n/dict/chrome";
import "./public-preview.css";
import { PreviewImage } from "./PreviewImage";

/** `lang` keeps the labels in the sheet's own language (Arabic, Russian), whatever the reader's site language. */
export function PrintPreview({ item, title, lang }: { item: string; title: string; lang?: ContentLang }) {
  const siteT = useT();
  const t = lang ? (he: string) => translate(CONTENT_CHROME[lang], he) : siteT;
  const dialog = useRef<HTMLDialogElement>(null);
  const [fitPage, setFitPage] = useState(false);
  const src = "/api/learning/preview/" + encodeURIComponent(item);
  return (
    <figure className="print-preview">
      <figcaption>
        <span>{t("תצוגה מקדימה")} <small>{t("העמוד הראשון")}</small></span>
        <a href={src} onClick={(e) => {
          if (!dialog.current?.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          setFitPage(false);
          dialog.current.showModal();signal("preview-open");
        }}>{t("הגדלה")} <span aria-hidden="true">⤢</span></a>
      </figcaption>
      <div className="print-preview-desk">
        <PreviewImage key={src} src={src} lang={lang} alt={t("העמוד הראשון של {title} עם סימן המים של KitaAlef").replace("{title}", title)} />
      </div>
      <dialog ref={dialog} className="print-preview-dialog" aria-label={t("תצוגה מוגדלת של {title}").replace("{title}", title)}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="print-preview-toolbar"><strong>{title}</strong>
          <button type="button" aria-pressed={fitPage} onClick={() => setFitPage(!fitPage)}>{fitPage ? t("גודל קריאה") : t("התאמה לרוחב")}</button>
          <button type="button" onClick={() => dialog.current?.close()}>{t("סגירה")} ✕</button>
        </div>
        <div className="print-preview-viewport" data-fit={fitPage} role="region" aria-label={t("עמוד התצוגה המקדימה, ניתן לגלול לאורך ולרוחב")} tabIndex={0}>
          <PreviewImage key={src} lazy src={src} lang={lang} alt={t("עמוד מוגדל") + " · " + title} />
        </div>
      </dialog>
    </figure>
  );
}

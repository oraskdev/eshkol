"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import "./public-preview.css";
import { PreviewImage } from "./PreviewImage";

export function WorksheetPeek({ slug, title }: { slug: string; title: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const src = "/api/learning/preview/ws-" + slug;
  return (
    <details className="worksheet-peek" name="worksheet-peek" onToggle={(event) => {
      if (event.currentTarget.open) setShown(true);
    }}>
      <summary>{t("תצוגה מקדימה")}</summary>
      {shown && <PreviewImage key={src} lazy src={src} alt={t("הצצה לעמוד הראשון") + " · " + title} />}
      <noscript><a href={src}>{t("פתיחת תמונת העמוד הראשון")}</a></noscript>
    </details>
  );
}

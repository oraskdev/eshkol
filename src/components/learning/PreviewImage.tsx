"use client";
import { signal } from "@/lib/growth/client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { translate, type ContentLang } from "@/lib/i18n/config";
import { CONTENT_CHROME } from "@/lib/i18n/dict/chrome";

export function PreviewImage({ src, alt, lazy, lang }: { src: string; alt: string; lazy?: boolean; lang?: ContentLang }) {
  const siteT = useT();
  const t = lang ? (he: string) => translate(CONTENT_CHROME[lang], he) : siteT;
  const image = useRef<HTMLImageElement>(null);
  const reported=useRef("");
  function failure(){
    const key=src+"#"+attempt;
    if(reported.current!==key){reported.current=key;signal("preview-error");}
    setFailed(true);
  }
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    // An SSR image can finish its request before React attaches the error handler.
    const node = image.current;
    if (node?.complete && node.currentSrc && !node.naturalWidth) failure();
  }, [src, attempt]);
  if (failed) return <div className="worksheet-preview-error" role="status">
    <span>{t("התצוגה לא נטענה. אפשר לנסות שוב ולהמשיך לעיין בדף.")}</span>
    <button type="button" onClick={() => { setAttempt(n => n + 1); setFailed(false); }}>{t("טעינה מחדש")}</button>
  </div>;
  return <img ref={image} key={attempt} loading={lazy ? "lazy" : undefined} src={src} width="840" height="1188" alt={alt} onError={failure} />;
}

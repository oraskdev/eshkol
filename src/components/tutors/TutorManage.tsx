"use client";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/config";
import type { TutorAdData } from "@/lib/tutors/options";
import { AdView } from "./AdView";
import { tutorRequest } from "./request";

export function TutorManage({ dict, open }: { dict: Dict; open: boolean }) {
  const t = (he: string) => dict[he] ?? he,
    locale = useLocale();
  const [ad, setAd] = useState<TutorAdData | null>(null),
    [state, setState] = useState<"loading" | "ready" | "bad" | "gone" | "error">("loading"),
    [busy, setBusy] = useState(false);
  const token = () => new URLSearchParams(location.hash.slice(1)).get("token");
  async function load() {
    setState("loading");
    const r = await tutorRequest({ mode: "view-link", token: token() });
    if (r.status === 200 && r.data.ad) setAd(r.data.ad);
    setState(r.status === 200 ? "ready" : r.status === 404 ? "bad" : "error");
  }
  useEffect(() => void load(), []);
  async function remove() {
    if (!confirm(t("להסיר את כל הפרטים שלך מהלוח? אי אפשר לבטל את ההסרה."))) return;
    setBusy(true);
    const r = await tutorRequest({ mode: "remove-link", token: token() });
    setBusy(false);
    if (r.status === 200) history.replaceState(null, "", location.pathname);
    setState(r.status === 200 ? "gone" : r.status === 404 ? "bad" : "error");
  }
  if (state === "ready" && ad)
    return (
      <>
        <p>{t(open ? "אלה הפרטים שמופיעים בלוח המורים." : "אלה הפרטים ששמרנו. הלוח עוד לא פתוח להורים.")}</p>
        <AdView ad={ad} t={t} locale={locale} />
        <p><button className="market-button" disabled={busy} onClick={remove}>{t("הסרת כל הפרטים שלי")}</button></p>
        <p>{t("כדי לערוך את המודעה, פתחו חשבון חינמי עם כתובת האימייל שקיבלה את ההודעה.")} <a href="/tutors/join">{t("לעמוד המורים")}</a></p>
      </>
    );
  return (
    <>
      <p role="status">
        {t({
          loading: "רגע, טוענים את הפרטים…",
          ready: "",
          bad: "הקישור אינו תקין, או שהפרטים כבר הוסרו.",
          gone: "הפרטים נמחקו. לא נוסיף אותם שוב.",
          error: "הפעולה לא הושלמה. נסו שוב בעוד דקה.",
        }[state])}
      </p>
      {state === "error" && <button className="market-button" onClick={() => void load()}>{t("ניסיון נוסף")}</button>}
    </>
  );
}

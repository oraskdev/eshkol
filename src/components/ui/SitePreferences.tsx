"use client";
import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { splitLocale } from "@/lib/i18n/config";
import { publicBrowsingPath } from "@/lib/public-site";
import { consentCookie, consentEvent, readTrafficChoice, settingsEvent, type TrafficChoice } from "@/lib/site-preferences";

const options = [
  ["large", "טקסט מוגדל"], ["contrast", "ניגודיות גבוהה"], ["links", "הדגשת קישורים"], ["still", "הפחתת תנועה"],
] as const;
type Setting = typeof options[number][0];
const prefKey = "kita_access_v1";
function apply(selected: Setting[]) {
  document.documentElement.dataset.access = selected.join(" ");
}

export function CookieSettingsButton() {
  return <button type="button" className="settings-link" onClick={() => window.dispatchEvent(new Event(settingsEvent))}><CookieLabel /></button>;
}

export function SitePreferences() {
  const t = useT();
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Setting[]>([]);
  const [choice, setChoice] = useState<TrafficChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"access" | "cookies">("access");
  function open(which: typeof tab) {
    setTab(which); setChoice(readTrafficChoice());
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(prefKey) || "[]");
      const valid = options.map(([key]) => key).filter(key => Array.isArray(stored) && stored.includes(key));
      setSelected(valid); apply(valid);
    } catch {}
    setChoice(readTrafficChoice()); setReady(true);
    const cookies = () => open("cookies");
    window.addEventListener(settingsEvent, cookies);
    const access = () => open("access");
    window.addEventListener("kita-open-access", access);
    return () => {window.removeEventListener(settingsEvent, cookies);window.removeEventListener("kita-open-access",access)};
  }, []);
  useEffect(() => { dialog.current?.close(); }, [path]);
  function saveSettings(next: Setting[]) {
    setSelected(next); apply(next);
    try { localStorage.setItem(prefKey, JSON.stringify(next)); } catch {}
  }
  function saveConsent(next: TrafficChoice) {
    document.cookie = consentCookie + "=" + next + "; Path=/; Max-Age=15552000; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
    setChoice(next); window.dispatchEvent(new Event(consentEvent)); dialog.current?.close();
  }
  const actions = <div className="consent-actions">
    <button onClick={() => saveConsent("essential")}>{t("חיוניות בלבד")}</button>
    <button onClick={() => saveConsent("allow")}>{t("אישור מדידת תנועה")}</button>
  </div>;
  return <div data-no-nikud>
    <button className="access-launch" onClick={() => open("access")} aria-haspopup="dialog" aria-label={t("תפריט נגישות והגדרות עוגיות")}><span aria-hidden>◐</span> {t("נגישות")}</button>
    {ready && !choice && publicBrowsingPath(splitLocale(path)[1]) && <aside className="consent-notice" aria-label={t("בחירה בעוגיות")}>
      <strong>{t("הבחירה שלכם בעוגיות")}</strong>
      <p>{t("עוגיות חיוניות מאפשרות כניסה ושמירת העדפות. באישורכם נמדוד ביקורים בדפים הציבוריים כדי לשפר אותם.")} <Link href="/cookies">{t("פרטי המדידה")}</Link></p>
      {actions}
    </aside>}
    <dialog className="site-prefs" ref={dialog} aria-labelledby="prefs-title">
      <div className="prefs-head"><h2 id="prefs-title">{t(tab === "access" ? "תפריט נגישות" : "הגדרות עוגיות")}</h2><button aria-label={t("סגירה")} onClick={() => dialog.current?.close()}>×</button></div>
      {tab === "access" ? <>
        {options.map(([key,label]) => <label key={key}><input type="checkbox" checked={selected.includes(key)} onChange={e => saveSettings(e.target.checked ? [...selected,key] : selected.filter(k => k !== key))} />{t(label)}</label>)}
        <button className="settings-link" onClick={() => saveSettings([])}>{t("איפוס ההתאמות")}</button>
        <Link href="/accessibility" onClick={() => dialog.current?.close()}>{t("הצהרת נגישות ופנייה לעזרה")}</Link>
        <button className="settings-link" onClick={() => setTab("cookies")}>{t("הגדרות עוגיות")}</button>
      </> : <>
        <p>{t("העדפה נוכחית")}: {t(choice === "allow" ? "מדידת תנועה מאושרת" : "חיוניות בלבד")}. {t("אפשר לשנות את הבחירה בכל עת.")}</p>
        <Link href="/cookies" onClick={() => dialog.current?.close()}>{t("מדיניות העוגיות")}</Link>{actions}
      </>}
    </dialog>
  </div>;
}

function CookieLabel() {
  return <>{useT()("הגדרות עוגיות")}</>;
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/config";
import { CITIES } from "@/lib/tutors/cities";
import { cityName, EMPTY_AD, GRADE_KEYS, gradeName, LIMITS, PLACE_KEYS, PLACES, REJECT_REASONS, SUBJECT_KEYS, SUBJECTS, TEACH_LANG_KEYS, TEACH_LANGS, type RejectReason, type TutorAdData } from "@/lib/tutors/options";
import type { MyAd } from "@/lib/tutors/ads";
import { AdView } from "./AdView";
import { tutorRequest } from "./request";
import s from "./tutors.module.css";

type Ticks = { adult: boolean; accurate: boolean; consent: boolean; openingNotice: boolean };
const NO_TICKS: Ticks = { adult: false, accurate: false, consent: false, openingNotice: false };
const DRAFT = "kita_tutor_draft";
const DRAFT_DAYS = 14;

/** What to fix, by the error code of the API. */
const ERRORS: Record<string, string> = {
  name: "כתבו שם לתצוגה, לפחות שתי אותיות.",
  subjects: "בחרו לפחות תחום אחד, ועד שישה.",
  grades: "בחרו לפחות כיתה אחת.",
  places: "בחרו איפה מלמדים.",
  city: "כתבו עיר, או בחרו בזום בלבד.",
  langs: "בחרו לפחות שפת הוראה אחת.",
  priceMin: "המחיר לשעה צריך להיות בין 20 ל־1,000 ש״ח, מהנמוך לגבוה.",
  priceMax: "המחיר לשעה צריך להיות בין 20 ל־1,000 ש״ח, מהנמוך לגבוה.",
  description: "התיאור צריך להיות באורך 60 עד 600 תווים.",
  contact: "הסירו מהשם, מהעיר ומהתיאור קישורים, אימייל ומספרי טלפון. הורים יפנו אליכם דרך האתר.",
  consent: "כדי לשלוח יש לסמן את שלושת האישורים.",
  limit: "אפשר לפרסם עד שלוש מודעות בחשבון. אפשר לערוך מודעה קיימת.",
  rate: "יותר מדי פעולות ברצף. נסו שוב בעוד דקה.",
};
const FIELD: Record<string, string> = { contact: "description", priceMax: "priceMin", limit: "form", rate: "form" };

export function TutorJoin({ dict, account, ads, google, channel }: {
  dict: Dict;
  account: { email: string; verified: boolean } | null;
  ads: MyAd[];
  google: boolean;
  channel: string;
}) {
  const t = (he: string) => dict[he] ?? he,
    locale = useLocale(),
    router = useRouter();
  const [ad, setAd] = useState<TutorAdData>(EMPTY_AD),
    [ticks, setTicks] = useState(NO_TICKS),
    [editing, setEditing] = useState<string | null>(null),
    [pasted, setPasted] = useState(""),
    [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [step, setStep] = useState<"form" | "account" | "sent">("form"),
    [verified, setVerified] = useState(true);
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const set = <K extends keyof TutorAdData>(key: K, value: TutorAdData[K]) => setAd((a) => ({ ...a, [key]: value }));
  const toggle = <K extends "subjects" | "grades" | "places" | "langs">(key: K, value: TutorAdData[K][number]) =>
    setAd((a) => {
      const list = a[key] as string[];
      return { ...a, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });

  // The draft lives only in this browser until it is sent. After a Google sign-in the page
  // reloads, and a draft that was waiting for the account is sent right away.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let draft: { ad?: Partial<TutorAdData>; ticks?: Partial<Ticks>; at?: number; send?: boolean } = {};
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT) || "{}");
      if (!draft.at || Date.now() - draft.at > DRAFT_DAYS * 864e5) draft = {};
    } catch {}
    const saved = { ...EMPTY_AD, ...draft.ad }, savedTicks = { ...NO_TICKS, ...draft.ticks };
    if (draft.ad) { setAd(saved); setTicks(savedTicks); }
    setReady(true);
    const url = new URL(location.href), key = url.searchParams.get("ka_return");
    if (!key) return;
    url.searchParams.delete("ka_return");
    history.replaceState(null, "", url);
    void fetch("/api/learning/oauth?key=" + encodeURIComponent(key), { cache: "no-store" }).then((r) => r.json()).catch(() => ({})).then((back) => {
      if (back.success && account && draft.send) void send(saved, savedTicks, null);
      else if (!back.success) { setStep("account"); setError(t("הכניסה ב־Google לא הושלמה. אפשר להמשיך באימייל.")); }
    });
  }, []);
  useEffect(() => {
    if (!ready || editing || step === "sent") return;
    const empty = JSON.stringify(ad) === JSON.stringify(EMPTY_AD);
    try {
      if (empty) localStorage.removeItem(DRAFT);
      else localStorage.setItem(DRAFT, JSON.stringify({ ad, ticks, at: Date.now(), send: step === "account" }));
    } catch {}
  }, [ready, ad, ticks, editing, step]);

  function go(next: typeof step) {
    setStep(next);
    setError("");
    requestAnimationFrame(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start" }); });
  }
  function fail(code: string) {
    setStep("form");
    setError(t(ERRORS[code] ?? "הפעולה לא הושלמה. מה שמילאתם נשמר בדפדפן, אפשר לנסות שוב."));
    requestAnimationFrame(() => {
      const box = document.getElementById("tutor-" + (FIELD[code] ?? code)) ?? document.getElementById("tutor-form");
      box?.scrollIntoView({ block: "center" });
      (box?.matches("input,textarea") ? box : box?.querySelector<HTMLElement>("input,textarea"))?.focus({ preventScroll: true });
    });
  }
  async function send(data = ad, marks = ticks, id = editing) {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ mode: "submit", ad: data, ...marks, id: id ?? undefined, locale, channel });
    setBusy(false);
    if (r.status === 401) return go("account");
    if (r.status !== 200 && r.status !== 201) return fail(String(r.data.error ?? ""));
    try { if (!id) localStorage.removeItem(DRAFT); } catch {}
    setAd(EMPTY_AD);
    setTicks(NO_TICKS);
    setEditing(null);
    setPasted("");
    setNote("");
    setVerified(r.data.verified === true);
    go("sent");
    router.refresh();
  }
  async function fill() {
    try {
      // Loaded only when needed; an old browser that cannot run it still gets the text in the form.
      const { parseAd } = await import("@/lib/tutors/parse");
      const found = parseAd(pasted);
      setAd((a) => ({ ...found, name: a.name, city: found.city && cityName(found.city, locale) }));
      setNote(t("מילאנו את מה שזיהינו והסרנו פרטי קשר. עברו על הכול, תקנו והשלימו שם."));
    } catch {
      set("description", pasted.slice(0, LIMITS.description[1]));
      setNote(t("העתקנו את הטקסט לתיאור. השלימו את שאר השדות."));
    }
    document.getElementById("tutor-name")?.focus();
  }
  function edit(item: MyAd) {
    setEditing(item.id);
    setAd({ ...item.ad, city: cityName(item.ad.city, locale) });
    setTicks(NO_TICKS);
    setNote("");
    go("form");
  }
  async function remove(id: string) {
    if (!confirm(t("להסיר את המודעה? אי אפשר לבטל את ההסרה."))) return;
    setBusy(true);
    const r = await tutorRequest({ mode: "remove", id });
    setBusy(false);
    if (r.status !== 200) return setError(t("הפעולה לא הושלמה. נסו שוב בעוד דקה."));
    if (editing === id) { setEditing(null); setAd(EMPTY_AD); }
    router.refresh();
  }

  const chips = <K extends string>(field: "subjects" | "grades" | "places" | "langs", legend: string, keys: readonly K[], label: (k: K) => string) => (
    <fieldset id={"tutor-" + field} className={s.chips}>
      <legend>{t(legend)}</legend>
      {keys.map((k) => (
        <label key={k}>
          <input type="checkbox" checked={(ad[field] as string[]).includes(k)} onChange={() => toggle(field, k as never)} />
          <span>{label(k)}</span>
        </label>
      ))}
    </fieldset>
  );
  const tick = (key: keyof Ticks, label: React.ReactNode) => (
    <label className={s.tick}>
      <input type="checkbox" checked={ticks[key]} onChange={(e) => setTicks((v) => ({ ...v, [key]: e.target.checked }))} />
      <span>{label}</span>
    </label>
  );
  const price = (key: "priceMin" | "priceMax", label: string) => (
    <label>
      {t(label)}
      <input id={"tutor-" + key} type="number" inputMode="numeric" min={LIMITS.price[0]} max={LIMITS.price[1]} step={1} value={ad[key] ?? ""}
        onChange={(e) => set(key, e.target.value === "" ? null : Math.round(Number(e.target.value)))} />
    </label>
  );
  const onlineOnly = ad.places.length === 1 && ad.places[0] === "online";
  const full = !editing && ads.length >= LIMITS.ads;

  return (
    <div className={s.join}>
      <div ref={top} tabIndex={-1} className={s.top}>
        {step === "sent" && (
          <div className={s.done} role="status">
            <h2>{t("קיבלנו את המודעה, תודה!")}</h2>
            <p>{verified ? t("נקרא אותה, בדרך כלל תוך 48 שעות, ונשלח תשובה באימייל.") : t("נשאר צעד אחד: פתחו את האימייל ששלחנו ואשרו את הכתובת. בלי האישור לא נוכל לבדוק את המודעה.")}</p>
          </div>
        )}
      </div>
      {account && !account.verified && <Verify t={t} email={account.email} />}
      {ads.length > 0 && step !== "account" && (
        <section aria-labelledby="my-ads">
          <h2 id="my-ads">{t("המודעות שלי")}</h2>
          {ads.map((item) => (
            <div key={item.id} className={s.mine}>
              <p className={s.status} data-status={item.status}>
                {t(item.status === "APPROVED" ? "מאושרת" : item.status === "REJECTED" ? "צריך לתקן" : account?.verified ? "ממתינה לבדיקה" : "ממתינה לאישור האימייל")}
                {item.live && item.status !== "APPROVED" && " · " + t("הגרסה הקודמת עדיין מאושרת")}
              </p>
              {item.status === "REJECTED" && item.reason && <p>{t(REJECT_REASONS[item.reason as RejectReason] ?? "")}</p>}
              <AdView ad={item.ad} t={t} locale={locale} />
              <p className={s.row}>
                <button type="button" onClick={() => edit(item)}>{t("עריכה")}</button>
                <button type="button" disabled={busy} onClick={() => void remove(item.id)}>{t("הסרה")}</button>
              </p>
            </div>
          ))}
        </section>
      )}

      {step === "account" && (
        <Account t={t} google={google} error={error} setError={setError} busy={busy} setBusy={setBusy} back={() => go("form")} done={() => void send()} />
      )}
      {step === "sent" && ads.length < LIMITS.ads && <button type="button" className="market-button" onClick={() => go("form")}>{t("הוספת מודעה נוספת")}</button>}
      {step === "form" && full && <p>{t(ERRORS.limit)}</p>}
      {step === "form" && !full && (
        <form id="tutor-form" noValidate className={s.form} onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <h2>{t(editing ? "עריכת המודעה" : "המודעה שלי")}</h2>
          {!editing && (
            <details className={s.paste}>
              <summary>{t("כבר יש לי מודעה, להדביק אותה")}</summary>
              <label>
                {t("הדביקו כאן את הטקסט שלכם")}
                <textarea dir="auto" rows={5} maxLength={4000} value={pasted} onChange={(e) => setPasted(e.target.value)} />
              </label>
              <button type="button" disabled={pasted.trim().length < 20} onClick={() => void fill()}>{t("מילוי הטופס מהמודעה")}</button>
            </details>
          )}
          <p role="status">{note}</p>
          <label>
            {t("שם לתצוגה")}
            <input id="tutor-name" dir="auto" autoComplete="name" maxLength={LIMITS.name[1]} value={ad.name} onChange={(e) => set("name", e.target.value)} />
            <small>{t("אפשר שם פרטי בלבד. רק רשומים באתר יראו אותו.")}</small>
          </label>
          {chips("subjects", "מה מלמדים? עד שישה תחומים", SUBJECT_KEYS, (k) => t(SUBJECTS[k]))}
          {chips("grades", "לאילו כיתות?", GRADE_KEYS, (k) => gradeName(k, t, locale))}
          {chips("places", "איפה מלמדים?", PLACE_KEYS, (k) => t(PLACES[k]))}
          <label>
            {t(onlineOnly ? "עיר (רשות)" : "עיר")}
            <input id="tutor-city" dir="auto" list="tutor-cities" maxLength={40} value={ad.city} onChange={(e) => set("city", e.target.value)} />
            <datalist id="tutor-cities">{CITIES.map((c) => <option key={c[0]} value={cityName(c[0], locale)} />)}</datalist>
          </label>
          {chips("langs", "באילו שפות מלמדים?", TEACH_LANG_KEYS, (k) => t(TEACH_LANGS[k]))}
          <fieldset className={s.price}>
            <legend>{t("מחיר לשעה בש״ח")}</legend>
            {price("priceMin", "מחיר")}
            {price("priceMax", "עד (רשות)")}
            <small>{t("אם תשאירו ריק, יופיע: מחיר לפי שיחה.")}</small>
          </fieldset>
          <label>
            {t("כמה מילים על ההוראה שלכם")}
            <textarea id="tutor-description" dir="auto" rows={6} maxLength={LIMITS.description[1]} value={ad.description} onChange={(e) => set("description", e.target.value)} />
            <small>{t("מה מלמדים, איך ועם איזה ניסיון. 60 עד 600 תווים, בלי טלפון, אימייל או קישורים.")} <bdi>{ad.description.trim().length}/{LIMITS.description[1]}</bdi></small>
          </label>
          <fieldset id="tutor-consent" className={s.ticks}>
            <legend>{t("אישורים")}</legend>
            {tick("adult", t("מלאו לי 18."))}
            {tick("accurate", t("הפרטים נכונים, והמודעה היא שלי."))}
            {tick("consent", t("אני מאשר/ת לפרסם את המודעה לפי מדיניות הפרטיות ותנאי השימוש."))}
            <p><a href="/privacy#tutors" target="_blank" rel="noopener">{t("מדיניות הפרטיות")}</a> · <a href="/terms#tutors" target="_blank" rel="noopener">{t("תנאי השימוש")}</a></p>
            {tick("openingNotice", t("רשות: שלחו לי אימייל אחד כשהלוח נפתח להורים."))}
          </fieldset>
          {error && <p role="alert" className={s.error}>{error}</p>}
          <p className={s.row}>
            <button className="market-button" disabled={busy}>{t(busy ? "שולחים…" : "שליחה לבדיקה")}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setAd(EMPTY_AD); setTicks(NO_TICKS); setError(""); }}>{t("ביטול העריכה")}</button>}
          </p>
          {!account && <small>{t("אחרי השליחה פותחים חשבון חינמי. מה שמילאתם נשמר עד אז בדפדפן הזה בלבד.")}</small>}
        </form>
      )}
      {step !== "form" && step !== "account" && <p><Link href="/tutors">{t("חזרה לעמוד המורים")}</Link></p>}
    </div>
  );
}

type T = (he: string) => string;
function Verify({ t, email }: { t: T; email: string }) {
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  return (
    <div className={s.verify}>
      <p>{t("כדי שנוכל לבדוק את המודעה, אשרו את כתובת האימייל:")} <bdi>{email}</bdi></p>
      <button type="button" disabled={busy} onClick={async () => {
        setBusy(true);
        const r = await tutorRequest({ mode: "verify" }, "/api/learning/account");
        setBusy(false);
        setNote(t(r.status === 200 ? "שלחנו קישור חדש. הוא תקף לחצי שעה. כדאי לבדוק גם בדואר הזבל." : "הקישור לא נשלח. נסו שוב מאוחר יותר."));
      }}>{t("שליחת הקישור שוב")}</button>
      <p role="status">{note}</p>
    </div>
  );
}

function Account({ t, google, error, setError, busy, setBusy, back, done }: {
  t: T; google: boolean; error: string; setError: (v: string) => void; busy: boolean; setBusy: (v: boolean) => void; back: () => void; done: () => void;
}) {
  const [mode, setMode] = useState<"register" | "login">("register"), [note, setNote] = useState("");
  const email = useRef<HTMLInputElement>(null);
  async function submit(form: HTMLFormElement) {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ mode, ...Object.fromEntries(new FormData(form)), adult: true, persona: "מורה", action: "account", path: location.pathname }, "/api/learning/auth");
    setBusy(false);
    if (r.status === 200) done();
    else setError(t(String(r.data.error || "הפעולה לא הושלמה. נסו שוב בעוד דקה.")));
  }
  async function viaGoogle() {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ adult: true, intent: { action: "account", slug: "tutors", url: location.pathname + location.search, scroll: 0 } }, "/api/learning/oauth");
    if (r.data.url) return location.assign(r.data.url);
    setBusy(false);
    setError(t(String(r.data.error || "הפעולה לא הושלמה. נסו שוב בעוד דקה.")));
  }
  return (
    <section className={s.form} aria-labelledby="tutor-account">
      <h2 id="tutor-account">{t("צעד אחרון: חשבון חינמי")}</h2>
      <p>{t("החשבון מאפשר לכם לערוך ולהסיר את המודעה. מיד אחרי הכניסה היא תישלח לבדיקה.")}</p>
      {google && <button type="button" className="market-button" disabled={busy} onClick={() => void viaGoogle()}>{t("המשך עם Google")}</button>}
      <div className={s.row}>
        {(["register", "login"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setError(""); setNote(""); }}>{t(m === "register" ? "חשבון חדש" : "כבר יש לי חשבון")}</button>
        ))}
      </div>
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); void submit(e.currentTarget); }}>
        <label>{t("אימייל")}<input ref={email} name="email" type="email" dir="ltr" autoComplete="email" required maxLength={200} /></label>
        <label>{t("סיסמה, לפחות 8 תווים")}<input name="password" type="password" dir="ltr" minLength={8} maxLength={72} required autoComplete={mode === "register" ? "new-password" : "current-password"} /></label>
        {error && <p role="alert" className={s.error}>{error}</p>}
        <p role="status">{note}</p>
        <p className={s.row}>
          <button className="market-button" disabled={busy}>{t(mode === "register" ? "פתיחת חשבון ושליחה" : "כניסה ושליחה")}</button>
          <button type="button" onClick={back}>{t("חזרה לטופס")}</button>
          {mode === "login" && (
            <button type="button" onClick={async () => {
              if (!email.current?.reportValidity()) return;
              const r = await tutorRequest({ mode: "request-reset", email: email.current.value }, "/api/learning/account");
              setNote(t(String(r.data.text || r.data.error || "הפעולה לא הושלמה. נסו שוב בעוד דקה.")));
            }}>{t("שכחתי סיסמה")}</button>
          )}
        </p>
      </form>
    </section>
  );
}

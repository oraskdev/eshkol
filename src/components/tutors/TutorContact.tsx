"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n/config";
import { CONTACT, REPORT_REASONS } from "@/lib/tutors/options";
import { Account, Verify } from "./Account";
import { tutorRequest } from "./request";
import s from "./tutors.module.css";

const ERRORS: Record<string, string> = {
  verify: "כדי לפנות למורה, אשרו קודם את כתובת האימייל שלכם.",
  message: "כתבו הודעה באורך 20 עד 1,000 תווים.",
  links: "אי אפשר לשלוח קישורים בהודעה.",
  phone: "מספר הטלפון אינו תקין. אפשר גם להשאיר ריק.",
  share: "כדי שהמורה יוכל לענות, יש לאשר את מסירת האימייל.",
  gone: "המודעה כבר לא מופיעה בלוח.",
  own: "זו המודעה שלכם.",
  again: "כבר פניתם למורה הזה היום. אפשר לחכות לתשובה באימייל.",
  daily: "אפשר לפנות לעד עשרה מורים ביום. נסו שוב מחר.",
  send: "ההודעה לא נשלחה. נסו שוב בעוד כמה דקות.",
  rate: "יותר מדי פעולות ברצף. נסו שוב בעוד דקה.",
  reason: "בחרו סיבה.",
};
const FIELD: Record<string, string> = { message: "message", links: "message", phone: "phone", share: "share" };
const PARENT_TEXT = {
  title: "כדי לפנות למורה נרשמים בחינם", text: "אחרי ההרשמה תראו את השם ואת התיאור המלא, ותוכלו לשלוח למורה הודעה.",
  register: "פתיחת חשבון", login: "כניסה",
};

export function TutorContact({ dict, id, byPhone, account, google }: { dict: Dict; id: string; byPhone: boolean; account: { email: string; verified: boolean } | null; google: boolean }) {
  const t = (he: string) => dict[he] ?? he, router = useRouter();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false), [length, setLength] = useState(0);
  const started = useRef(false), done = useRef<HTMLDivElement>(null);
  // Back from Google: finish the round trip and clean the address.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = new URL(location.href), key = url.searchParams.get("ka_return");
    if (!key) return;
    url.searchParams.delete("ka_return");
    history.replaceState(null, "", url);
    void fetch("/api/learning/oauth?key=" + encodeURIComponent(key), { cache: "no-store" }).then((r) => r.json()).catch(() => ({})).then((back) => {
      if (!back.success) setError(t("הכניסה ב־Google לא הושלמה. אפשר להמשיך באימייל."));
    });
  }, []);
  if (!account)
    return <Account t={t} google={google} error={error} setError={setError} busy={busy} setBusy={setBusy} words={PARENT_TEXT} persona="הורה" askAdult done={() => router.refresh()} />;
  if (!account.verified) return <Verify t={t} email={account.email} why="כדי לפנות למורה, אשרו את כתובת האימייל:" next={() => router.refresh()} />;

  if (byPhone) return <><Phone t={t} id={id} /><Report t={t} id={id} /></>;

  async function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    setBusy(true);
    setError("");
    const r = await tutorRequest({ mode: "contact", id, message: data.get("message"), phone: data.get("phone"), share: data.get("share") === "on" });
    setBusy(false);
    if (r.status === 201) {
      setSent(true);
      return requestAnimationFrame(() => done.current?.focus());
    }
    const code = String(r.data.error ?? "");
    setError(t(ERRORS[code] ?? "הפעולה לא הושלמה. נסו שוב בעוד דקה."));
    form.querySelector<HTMLElement>(`[name="${FIELD[code]}"]`)?.focus();
  }
  if (sent)
    return (
      <div ref={done} tabIndex={-1} className={s.done} role="status">
        <h2>{t("ההודעה נשלחה למורה")}</h2>
        <p>{t("התשובה תגיע ישירות לאימייל שלכם. כדאי לבדוק גם בדואר הזבל.")}</p>
      </div>
    );
  return (
    <>
      <form className={s.form} aria-labelledby="contact-title" noValidate onSubmit={(e) => { e.preventDefault(); void submit(e.currentTarget); }}>
        <h2 id="contact-title">{t("פנייה למורה")}</h2>
        <label>
          {t("ההודעה שלכם")}
          <textarea name="message" rows={6} maxLength={CONTACT.message[1]} aria-describedby="message-hint" onChange={(e) => setLength(e.target.value.length)} />
          <small id="message-hint">{t("כתבו באיזה נושא צריך עזרה, באיזו כיתה ומתי נוח לכם. בלי שם מלא או פרטים מזהים של הילד.")} <bdi>{length}/{CONTACT.message[1]}</bdi></small>
        </label>
        <label>{t("טלפון (רשות)")}<input name="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={20} /></label>
        <label className={s.tick}>
          <input type="checkbox" name="share" />
          <span>{t("אני מאשר/ת למסור למורה הזה בלבד את ההודעה ואת כתובת האימייל שלי:")} <bdi>{account.email}</bdi></span>
        </label>
        {error && <p role="alert" className={s.error}>{error}</p>}
        <p><button className="market-button" disabled={busy}>{t(busy ? "שולחים…" : "שליחת ההודעה")}</button></p>
      </form>
      <Report t={t} id={id} />
    </>
  );
}

/** A tutor without an e-mail: the number appears after a click, and every new number counts toward the daily limit. */
function Phone({ t, id }: { t: (he: string) => string; id: string }) {
  const [phone, setPhone] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function show() {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ mode: "phone", id });
    setBusy(false);
    if (r.status === 200 && r.data.phone) return setPhone(r.data.phone);
    setError(t(ERRORS[String(r.data.error ?? "")] ?? "הפעולה לא הושלמה. נסו שוב בעוד דקה."));
  }
  return (
    <section aria-labelledby="contact-title">
      <h2 id="contact-title">{t("פנייה למורה")}</h2>
      <p>{t("המורה הזה עונה בטלפון או בוואטסאפ. אל תכתבו בהודעה הראשונה שם מלא או פרטים מזהים של הילד.")}</p>
      {phone
        ? <p role="status" className={s.row}><a className="market-button" dir="ltr" href={"tel:" + phone}>{phone.replace(/^\+972(\d\d)(\d{3})(\d+)$/, "0$1-$2-$3")}</a><a href={"https://wa.me/" + phone.slice(1)} target="_blank" rel="noopener noreferrer nofollow">{t("הודעה בוואטסאפ")}</a></p>
        : <p><button type="button" className="market-button" disabled={busy} onClick={() => void show()}>{t("הצגת הטלפון של המורה")}</button></p>}
      {error && <p role="alert" className={s.error}>{error}</p>}
    </section>
  );
}

function Report({ t, id }: { t: (he: string) => string; id: string }) {
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  return (
    <details className={s.paste}>
      <summary>{t("דיווח על המודעה")}</summary>
      <form className={s.form} onSubmit={async (e) => {
        e.preventDefault();
        const reason = new FormData(e.currentTarget).get("reason");
        setBusy(true);
        const r = await tutorRequest({ mode: "report", id, reason });
        setBusy(false);
        setNote(t(r.status === 201 ? "תודה, הדיווח התקבל ונבדוק אותו." : ERRORS[String(r.data.error ?? "")] ?? "הפעולה לא הושלמה. נסו שוב בעוד דקה."));
      }}>
        <label>{t("מה הבעיה?")}<select name="reason">{Object.entries(REPORT_REASONS).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}</select></label>
        <p><button disabled={busy}>{t("שליחת הדיווח")}</button></p>
        <p role="status">{note}</p>
      </form>
    </details>
  );
}

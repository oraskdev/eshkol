"use client";
import { useRef, useState } from "react";
import { tutorRequest } from "./request";
import s from "./tutors.module.css";

type T = (he: string) => string;

/** Asks for the confirmation e-mail again. `why` says what waits for it; `next` appears when the page can go on afterwards. */
export function Verify({ t, email, why = "כדי שנוכל לבדוק את המודעה, אשרו את כתובת האימייל:", next }: { t: T; email: string; why?: string; next?: () => void }) {
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  return (
    <div className={s.verify}>
      <p>{t(why)} <bdi>{email}</bdi></p>
      <button type="button" disabled={busy} onClick={async () => {
        setBusy(true);
        const r = await tutorRequest({ mode: "verify" }, "/api/learning/account");
        setBusy(false);
        setNote(t(r.status === 200 ? "שלחנו קישור חדש. הוא תקף לחצי שעה. כדאי לבדוק גם בדואר הזבל." : "הקישור לא נשלח. נסו שוב מאוחר יותר."));
      }}>{t("שליחת הקישור שוב")}</button>
      {next && <button type="button" onClick={next}>{t("אישרתי את הכתובת, אפשר להמשיך")}</button>}
      <p role="status">{note}</p>
    </div>
  );
}

type AccountText = { title: string; text: string; register: string; login: string };
const TUTOR_TEXT: AccountText = {
  title: "צעד אחרון: חשבון חינמי", text: "החשבון מאפשר לכם לערוך ולהסיר את המודעה. מיד אחרי הכניסה היא תישלח לבדיקה.",
  register: "פתיחת חשבון ושליחה", login: "כניסה ושליחה",
};
/** The free account of the site. `askAdult` adds the tick where the page has not asked for it yet. */
export function Account({ t, google, error, setError, busy, setBusy, back, done, words = TUTOR_TEXT, persona = "מורה", askAdult = false }: {
  words?: AccountText; persona?: string; askAdult?: boolean;
  t: T; google: boolean; error: string; setError: (v: string) => void; busy: boolean; setBusy: (v: boolean) => void; back?: () => void; done: () => void;
}) {
  const [mode, setMode] = useState<"register" | "login">("register"), [note, setNote] = useState(""), [adult, setAdult] = useState(!askAdult);
  const email = useRef<HTMLInputElement>(null);
  async function submit(form: HTMLFormElement) {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ mode, ...Object.fromEntries(new FormData(form)), adult, persona, action: "account", path: location.pathname }, "/api/learning/auth");
    setBusy(false);
    if (r.status === 200) done();
    else setError(t(String(r.data.error || "הפעולה לא הושלמה. נסו שוב בעוד דקה.")));
  }
  async function viaGoogle() {
    setBusy(true);
    setError("");
    const r = await tutorRequest({ adult, intent: { action: "account", slug: "tutors", url: location.pathname + location.search, scroll: 0 } }, "/api/learning/oauth");
    if (r.data.url) return location.assign(r.data.url);
    setBusy(false);
    setError(t(String(r.data.error || "הפעולה לא הושלמה. נסו שוב בעוד דקה.")));
  }
  return (
    <section className={s.form} aria-labelledby="tutor-account">
      <h2 id="tutor-account">{t(words.title)}</h2>
      <p>{t(words.text)}</p>
      {askAdult && (
        <label className={s.tick}>
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
          <span>{t("מלאו לי 18.")}</span>
        </label>
      )}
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
          <button className="market-button" disabled={busy}>{t(mode === "register" ? words.register : words.login)}</button>
          {back && <button type="button" onClick={back}>{t("חזרה לטופס")}</button>}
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

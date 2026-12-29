"use client";
import { useRef, useState } from "react";
import type { Action } from "@/lib/learning/catalog";
import type { Intent } from "@/lib/learning/intent";
import { accountRequest } from "./AccountPrivacy";
import "./auth.css";

export type AuthMode = "register" | "login";
type T = (he: string) => string;

async function post(path: string, data: unknown) {
  const response = await fetch("/api/learning/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9A24 24 0 0 0 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5Z" />
    <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9a11 11 0 0 1-4.8 7.2l7.7 6C44.3 38 47 31.8 47 24.6Z" />
    <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6Z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2A24 24 0 0 0 24 48Z" />
  </svg>
);

/**
 * The free learning account, wherever it is offered: the sign-up page, the personal area and the
 * window that opens on "save" or "download". Google first, because it is one tap.
 */
export function AuthForm({ t, action, path, intent, google, startMode = "register", startError = "", onDone }: {
  t: T;
  action: Action;
  /** Public pathname the visitor came from (no query or fragment); the server validates it again. */
  path: string;
  /** Where Google returns to, and what to finish there. */
  intent: Intent;
  google: boolean;
  startMode?: AuthMode;
  startError?: string;
  onDone: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>(startMode),
    [adult, setAdult] = useState(false),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(startError),
    [note, setNote] = useState("");
  const working = useRef(false), tick = useRef<HTMLInputElement>(null), email = useRef<HTMLInputElement>(null);
  const failed = "הפעולה לא הושלמה. נסו שוב.";
  async function run(fn: () => Promise<void>) {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setError("");
    setNote("");
    try {
      await fn();
    } catch {
      setError(t("החיבור נכשל. נסו שוב."));
    } finally {
      working.current = false;
      setBusy(false);
    }
  }
  function viaGoogle() {
    if (!adult) {
      setError(t("סמנו קודם שאתם בגירים, ואז המשיכו עם Google."));
      tick.current?.focus();
      return;
    }
    void run(async () => {
      const r = await post("oauth", { intent, adult });
      if (r.data.url) location.assign(r.data.url);
      else setError(t(r.data.error || failed));
    });
  }
  return (
    <div className="auth-form">
      <div className="auth-tabs" role="group" aria-label={t("הרשמה או כניסה")}>
        {(["register", "login"] as const).map((m) => (
          <button type="button" key={m} aria-pressed={mode === m} onClick={() => { setMode(m); setError(""); setNote(""); }}>
            {t(m === "register" ? "הרשמה חינם" : "כבר יש לי חשבון")}
          </button>
        ))}
      </div>
      {(mode === "register" || google) && (
        <label className="agree">
          <input ref={tick} type="checkbox" checked={adult} onChange={(e) => { setAdult(e.target.checked); setError(""); }} />
          <span>{t("אני בגיר/ה ופותח/ת חשבון לעצמי או למשפחתי.")}</span>
        </label>
      )}
      {google && (
        <>
          <button type="button" className="auth-google" disabled={busy} onClick={viaGoogle}>
            <GoogleMark /> {t("המשך עם Google")}
          </button>
          <p className="auth-or"><span>{t("או עם אימייל")}</span></p>
        </>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (mode === "register" && !adult) {
            setError(t("סמנו שאתם בגירים כדי לפתוח חשבון."));
            tick.current?.focus();
            return;
          }
          void run(async () => {
            const r = await post("auth", { ...Object.fromEntries(new FormData(form)), mode, adult, action, path });
            if (r.status === 200) onDone();
            else setError(t(r.data.error || failed));
          });
        }}
      >
        <label>
          {t("אימייל")}
          <input ref={email} name="email" type="email" autoComplete="email" required dir="ltr" maxLength={200} />
        </label>
        <label>
          {t("סיסמה · לפחות 8 תווים")}
          <input name="password" type={show ? "text" : "password"} minLength={8} maxLength={72} required dir="ltr"
            autoComplete={mode === "register" ? "new-password" : "current-password"} />
        </label>
        <button type="button" className="auth-plain" aria-pressed={show} onClick={() => setShow(!show)}>
          {t(show ? "הסתרת הסיסמה" : "הצגת הסיסמה")}
        </button>
        {error && <p role="alert" className="auth-error">{error}</p>}
        <p role="status" className="auth-note">{note}</p>
        <button disabled={busy} className="market-button">{t(mode === "register" ? "הרשמה והמשך" : "כניסה והמשך")}</button>
        {mode === "login" && (
          <button type="button" className="auth-plain" disabled={busy} onClick={() => {
            const address = email.current?.value;
            if (!address) {
              setError(t("יש להזין אימייל לאיפוס הסיסמה."));
              email.current?.focus();
              return;
            }
            void run(async () => {
              const r = await accountRequest({ mode: "request-reset", email: address });
              if (r.text) setNote(t(r.text));
              else setError(t(r.error || "נסו שוב מאוחר יותר."));
            });
          }}>{t("שכחתי סיסמה")}</button>
        )}
      </form>
      <small>
        {t("בלי תשלום ובלי כרטיס אשראי.")} {t("פרטי הכניסה משמשים את כיתה אלף קום לניהול חשבון הלמידה.")}{" "}
        <a href="/privacy" target="_blank" rel="noopener">{t("פרטיות")}</a> · <a href="/terms" target="_blank" rel="noopener">{t("תנאים")}</a>
      </small>
    </div>
  );
}

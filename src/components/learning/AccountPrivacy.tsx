"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/client";
export async function accountRequest(body: unknown) {
  const r = await fetch("/api/learning/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}
export function AccountPrivacy({
  verified,
  receiving,
  subscribed,
}: {
  verified: boolean;
  receiving: boolean;
  subscribed: boolean;
}) {
  const t = useT();
  const [note, setNote] = useState("");
  const router = useRouter();
  async function go(mode: string) {
    try {
      const r = await accountRequest({
        mode,
        enabled: mode === "newsletter" ? !subscribed : !receiving,
      });
      setNote(t(r.error || r.text || "ההעדפה נשמרה."));
      if (r.ok) router.refresh();
    } catch {
      setNote(t("שגיאת חיבור. נסו שוב."));
    }
  }
  return (
    <details>
      <summary>{t("החשבון והפרטיות שלי")}</summary>
      <div className="learn-buttons">
        {!verified && (
          <button onClick={() => go("verify")}>
            {t("שליחת קישור לאימות האימייל")}
          </button>
        )}
        {verified && (
          <button onClick={() => go("receive")}>
            {receiving
              ? t("ביטול קבלת שיתופים והחלפת הקוד")
              : t("הפעלת קבלת משאבים בקוד אישי")}
          </button>
        )}
        {verified && (
          <button onClick={() => go("newsletter")}>
            {subscribed
              ? t("ביטול הדיוור השבועי")
              : t("הרשמה מרצון למדריכים באימייל פעם בשבוע")}
          </button>
        )}
        <a href="/api/learning/account" download>
          {t("ייצוא הנתונים שלי")}
        </a>
        <button onClick={() => go("delete")}>
          {t("בקשת קישור למחיקת חשבון הלמידה")}
        </button>
      </div>
      <p role="status">{note}</p>
    </details>
  );
}
/** The weekly e-mail, offered in plain sight. Only a confirmed address can turn it on, and only by its owner's click. */
export function WeeklyGuide({ verified, subscribed }: { verified: boolean; subscribed: boolean }) {
  const router = useRouter(), t = useT();
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  if (subscribed) return null;
  return (
    <aside className="join-strip">
      <p>
        <strong>{t("מדריך אחד בשבוע לאימייל")}</strong>
        {verified ? t("ביום שישי: שלושה מדריכים ועדכונים חדשים. אפשר לבטל בלחיצה.") : t("קודם מאשרים את כתובת האימייל. שלחנו קישור בהרשמה, ואפשר לשלוח שוב.")}
      </p>
      <button type="button" className="join-go" disabled={busy} onClick={async () => {
        setBusy(true);
        try {
          const r = await accountRequest(verified ? { mode: "newsletter", enabled: true } : { mode: "verify" });
          setNote(t(r.error || r.text || "ההעדפה נשמרה."));
          if (r.ok) router.refresh();
        } catch {
          setNote(t("שגיאת חיבור. נסו שוב."));
        } finally {
          setBusy(false);
        }
      }}>{verified ? t("הרשמה למדריך השבועי") : t("שליחת קישור האישור")}</button>
      {note && <span role="status">{note}</span>}
    </aside>
  );
}
export function RedeemLink({ kind }: { kind: string }) {
  const t = useT();
  const [note, setNote] = useState(""),
    [done, setDone] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        try {
          const r = await accountRequest({
            mode: kind === "unsubscribe" ? "unsubscribe" : "redeem",
            kind,
            token: new URLSearchParams(location.hash.slice(1)).get("token"),
            password: data.get("password"),
          });
          setNote(t(r.text || r.error));
          if (r.text) {
            setDone(true);
            history.replaceState(null, "", location.pathname);
          }
        } catch {
          setNote(t("הפעולה נכשלה. אפשר לנסות שוב."));
        }
      }}
    >
      {kind === "reset" && (
        <label>
          {t("סיסמה חדשה")}{" "}
          <input
            required
            type="password"
            name="password"
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
        </label>
      )}
      <button disabled={done} className="market-button">
        {t(kind === "unsubscribe"
          ? "ביטול ההרשמה לדיוור"
          : kind === "delete"
            ? "אישור מחיקה לצמיתות"
            : kind === "reset"
              ? "שמירת הסיסמה"
              : "אישור כתובת האימייל")}
      </button>
      <p role="status">{note}</p>
    </form>
  );
}

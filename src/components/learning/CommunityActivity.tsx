"use client";
import { useT } from "@/lib/i18n/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Topic = { slug: string; title: string };
export function CommunityActivity({
  topics,
  verified,
  history,
}: {
  topics: Topic[];
  verified: boolean;
  history: { title: string; status: string }[];
}) {
  const t = useT(),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    router = useRouter();
  return (
    <section className="study-plan" id="community">
      <details>
        <summary>{t("הצעת פעילות מקורית לקהילת ההוראה")}</summary>
        <p>
          {t("אפשר להציע למגזין פעילות שכתבתם. עורך בודק את הדוגמה והפתרון, התאמה לגיל, קרדיט ופרטיות לפני פרסום. השתמשו בדוגמאות בדויות והשאירו פרטי ילדים מחוץ לטופס.")}
        </p>
        {verified ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                f = new FormData(form);
              setBusy(true);
              try {
                const r = await fetch("/api/learning/community", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...Object.fromEntries(f),
                    permission: f.get("permission") === "on",
                  }),
                });
                if (!r.ok) {
                  setNote(
                    r.status === 429
                      ? t("כבר יש הצעות הממתינות לבדיקה.")
                      : t("בדקו את השדות ואת אישור השימוש ונסו שוב."),
                  );
                  return;
                }
                form.reset();
                setNote(t("ההצעה התקבלה לבדיקה."));
                router.refresh();
              } catch {
                setNote(t("שגיאת חיבור. נסו שוב."));
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              {t("שם הפעילות")}
              <input name="title" required minLength={8} maxLength={110} />
            </label>
            <label>
              {t("כינוי להצגת קרדיט פומבי")}
              <input name="credit" required minLength={2} maxLength={45} />
            </label>
            {Object.entries({
              intro: t("למי הפעילות מתאימה ומה לומדים"),
              method: t("מהלך הפעילות"),
              example: t("דוגמה פתורה"),
              check: t("איך בודקים הבנה"),
            }).map(([k, v]) => (
              <label key={k}>
                {v}
                <textarea
                  name={k}
                  required
                  minLength={35}
                  maxLength={800}
                  rows={3}
                />
              </label>
            ))}
            <label>
              {t("משאב משלים")}
              <select name="resource">
                {topics.map((q) => (
                  <option value={q.slug} key={q.slug}>
                    {q.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input name="permission" required type="checkbox" />
              {t("יצרתי את התוכן ויש לי הזכויות להעניק לכיתה אלף קום רשות לא בלעדית להציג ולהפיץ אותו באתר ובייצוא החינוכי, עם הקרדיט שבחרתי. אני מאשר/ת פרסום לאחר בדיקה.")}
            </label>
            <button disabled={busy}>{t("שליחה לבדיקה")}</button>
          </form>
        ) : (
          <p>{t("לפני שליחת הצעה יש לאמת את האימייל בהגדרות החשבון.")}</p>
        )}
        <ul>
          {history.map((h, i) => (
            <li key={i}>
              {h.title} ·{" "}
              {h.status === "PENDING"
                ? t("ממתינה לבדיקה")
                : h.status === "APPROVED"
                  ? t("אושרה לפרסום")
                  : t("נדחתה")}
            </li>
          ))}
        </ul>
        <p role="status">{note}</p>
      </details>
    </section>
  );
}

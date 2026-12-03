"use client";
import Link from "next/link";
import { StudyTimer } from "./StudyTimer";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StudyPlan as Plan } from "@/lib/learning/plan";
type Resource = { slug: string; title: string; href: string };
export function StudyPlan({
  plan,
  saved,
  resources,
  grades,
}: {
  plan: Plan;
  saved: string[];
  resources: Resource[];
  grades: string[];
}) {
  const router = useRouter(),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [person, setPerson] = useState("*"),
    [folder, setFolder] = useState("*");
  const bySlug = new Map(resources.map((r) => [r.slug, r]));
  const folders = [...new Set(plan.entries.map((e) => e.folder))].sort((a, b) =>
    a.localeCompare(b, "he"),
  );
  const visible = plan.entries
    .filter(
      (e) =>
        (person === "*" || e.profileId === person) &&
        (folder === "*" || e.folder === folder),
    )
    .sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"));
  async function send(body: unknown) {
    setBusy(true);
    setNotice("");
    try {
      const r = await fetch("/api/learning/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        setNotice(
          r.status === 409
            ? "כבר יש פרופיל בשם הזה."
            : r.status === 422
              ? "הגעתם למספר הפריטים המרבי."
              : r.status === 401
                ? "החיבור הסתיים. היכנסו שוב."
                : "לא ניתן לשמור את השינוי. בדקו את הפרטים ונסו שוב.",
        );
        return false;
      }
      setNotice("השינוי נשמר.");
      router.refresh();
      return true;
    } catch {
      setNotice("שגיאת חיבור. נסו שוב.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="study-plan" aria-labelledby="plan-heading">
      <h2 id="plan-heading">תוכנית הלמידה שלי</h2>
      <p>
        סדרו משאבים בתיקיות, תכננו תאריך ללמידה ועקבו אחר ההשלמה. התוכנית גלויה
        רק בחשבון הזה.
      </p>
      <details>
        <summary>פרופילים למשפחה</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form);
            if (
              await send({
                op: "add-profile",
                label: f.get("label"),
                grade: f.get("grade"),
              })
            )
              form.reset();
          }}
        >
          <label>
            כינוי לפרופיל
            <input
              required
              name="label"
              maxLength={48}
              autoComplete="off"
              placeholder="למשל, קוראת צעירה"
            />
          </label>
          <label>
            שכבה
            <select name="grade">
              {grades.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <button disabled={busy}>הוספת פרופיל</button>
        </form>
        {plan.profiles.map((p) => (
          <p key={p.id}>
            {p.label} · {p.grade}{" "}
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (await send({ op: "remove-profile", id: p.id }))
                  setPerson("*");
              }}
            >
              הסרת הפרופיל {p.label}
            </button>
          </p>
        ))}
      </details>
      <details>
        <summary>הוספת משאב לתיקייה או ללוח הלמידה</summary>
        {saved.length ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                f = new FormData(form);
              if (
                await send({
                  op: "plan",
                  slug: f.get("slug"),
                  folder: f.get("folder"),
                  profileId: f.get("profile") || null,
                  date: f.get("date") || null,
                })
              )
                form.reset();
            }}
          >
            <label>
              משאב מהאוסף
              <select name="slug">
                {saved.map((slug) => (
                  <option key={slug} value={slug}>
                    {bySlug.get(slug)?.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              תיקייה
              <input
                required
                name="folder"
                list="plan-folders"
                maxLength={48}
                placeholder="למשל, הכנה למבחן"
              />
            </label>
            <datalist id="plan-folders">
              {folders.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </datalist>
            <label>
              פרופיל
              <select name="profile">
                <option value="">התוכנית שלי</option>
                {plan.profiles.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              תאריך למידה (רשות)
              <input type="date" name="date" />
            </label>
            <button disabled={busy}>הוספה לתוכנית</button>
          </form>
        ) : (
          <p>
            לאחר שמירת משאב מהספרייה תוכלו להוסיף אותו לתוכנית.{" "}
            <Link href="/learn">בחירת משאב</Link>
          </p>
        )}
      </details>
      {plan.entries.length > 0 && (
        <>
          <div className="plan-filters">
            <label>
              תצוגה לפי פרופיל
              <select
                value={person}
                onChange={(e) => setPerson(e.target.value)}
              >
                <option value="*">כל הפרופילים</option>
                {plan.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              תצוגה לפי תיקייה
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
              >
                <option value="*">כל התיקיות</option>
                {folders.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
          </div>
          <p>
            {visible.filter((e) => e.done).length} מתוך {visible.length} משימות
            הושלמו
          </p>
          <ul>
            {visible.map((e) => {
              const r = bySlug.get(e.slug);
              return (
                <li key={e.id}>
                  <div>
                    {r && <Link href={r.href}>{r.title}</Link>} · {e.folder}{" "}
                    {e.date && (
                      <time dateTime={e.date} dir="ltr">
                        {e.date}
                      </time>
                    )}{" "}
                    {plan.profiles.find((p) => p.id === e.profileId)?.label}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      key={String(e.done)}
                      defaultChecked={e.done}
                      disabled={busy}
                      onChange={async (v) => {
                        const box = v.currentTarget;
                        if (
                          !(await send({
                            op: "complete",
                            id: e.id,
                            done: box.checked,
                          }))
                        )
                          box.checked = e.done;
                      }}
                    />
                    הושלם
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      if (await send({ op: "remove", id: e.id }))
                        setFolder("*");
                    }}
                  >
                    הסרה מהתוכנית
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <StudyTimer />
      <p role="status">{notice}</p>
    </section>
  );
}

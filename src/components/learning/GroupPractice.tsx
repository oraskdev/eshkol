"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type MyGroup = {
  title: string;
  code: string;
  active: boolean;
  count: number;
  mean: number | null;
};
type Result = { score: number; total: number };
type OpenQuiz = {
  title: string;
  questions?: { prompt: string; options: string[] }[];
  result?: Result;
  feedback?: string[];
};
export function GroupPractice({
  groups,
  topics,
  verified,
}: {
  groups: MyGroup[];
  topics: { slug: string; title: string }[];
  verified: boolean;
}) {
  const router = useRouter(),
    [busy, setBusy] = useState(false),
    [note, setNote] = useState(""),
    [quiz, setQuiz] = useState<OpenQuiz | null>(null),
    [code, setCode] = useState("");
  async function act(data: unknown) {
    setNote("");
    setBusy(true);
    try {
      const r = await fetch("/api/learning/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json();
      if (!r.ok) {
        setNote(j.error ?? "הפעולה לא הושלמה. בדקו את החיבור ונסו שוב.");
        return null;
      }
      return j;
    } catch {
      setNote("שגיאת חיבור. נסו שוב.");
      return null;
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="study-plan" id="group-practice">
      <h2>משימות לקבוצה</h2>
      <details>
        <summary>פתרון משימה באמצעות קוד</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const value = String(
              new FormData(e.currentTarget).get("code"),
            ).trim();
            setQuiz(null);
            const j = await act({ op: "open", code: value });
            if (j) {
              setCode(value);
              setQuiz(j);
            }
          }}
        >
          <label>
            קוד מהיוצר
            <input
              name="code"
              dir="ltr"
              required
              minLength={32}
              maxLength={32}
            />
          </label>
          <button disabled={busy}>פתיחת המשימה</button>
        </form>
        {quiz && (
          <>
            <h3>{quiz.title}</h3>
            {quiz.result ? (
              <>
                <p role="status">
                  תוצאה: {quiz.result.score} מתוך {quiz.result.total}
                </p>
                {quiz.feedback && (
                  <ul>
                    {quiz.feedback.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <form
                key={code}
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget),
                    choices = quiz.questions!.map((_, i) =>
                      Number(f.get("q" + i)),
                    );
                  const j = await act({ op: "submit", code, choices });
                  if (j) setQuiz(j);
                }}
              >
                {quiz.questions?.map((q, i) => (
                  <fieldset key={i}>
                    <legend>{q.prompt}</legend>
                    {q.options.map((v, k) => (
                      <label key={k}>
                        <input type="radio" required name={"q" + i} value={k} />
                        {v}
                      </label>
                    ))}
                  </fieldset>
                ))}
                <button disabled={busy}>הגשה לבדיקה</button>
              </form>
            )}
          </>
        )}
      </details>
      <details>
        <summary>יצירת בוחן ובדיקת התוצאות</summary>
        <p>
          בחרו עד שמונה שאלות ושתפו את הקוד בעצמכם. הקוד פעיל ל־30 יום או עד
          לסגירת המשימה. מתקבלת הגשה אחת לחשבון. ליוצר מוצגים מספר ההגשות והציון
          הממוצע בקבוצה.
        </p>
        {verified ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                f = new FormData(form);
              const chosen = f.getAll("topics");
              if (!chosen.length || chosen.length > 8) {
                setNote("בחרו בין שאלה אחת לשמונה שאלות.");
                return;
              }
              if (
                await act({
                  op: "create",
                  title: f.get("title"),
                  topics: chosen,
                })
              ) {
                form.reset();
                router.refresh();
                setNote("המשימה נוצרה. הקוד מופיע ברשימה.");
              }
            }}
          >
            <label>
              כותרת הבוחן
              <input required minLength={2} maxLength={80} name="title" />
            </label>
            <fieldset>
              <legend>בחירת שאלות ממאגר הלמידה</legend>
              {topics.map((t) => (
                <label key={t.slug}>
                  <input type="checkbox" name="topics" value={t.slug} />
                  {t.title}
                </label>
              ))}
            </fieldset>
            <button disabled={busy}>יצירת משימה</button>
          </form>
        ) : (
          <p>ליצירת משימות יש לאמת את האימייל דרך הגדרות החשבון.</p>
        )}
        {groups.map((g) => (
          <article key={g.code}>
            <h3>{g.title}</h3>
            {g.active ? (
              <>
                <p>
                  קוד לקבוצה <code dir="ltr">{g.code}</code>
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (await act({ op: "close", code: g.code })) {
                      router.refresh();
                      setNote("המשימה נסגרה להגשות.");
                    }
                  }}
                >
                  סגירת המשימה
                </button>
              </>
            ) : (
              <p>המשימה סגורה.</p>
            )}
            <p>
              {g.count} הגשות {g.mean != null && " · ממוצע " + g.mean + "%"}
            </p>
          </article>
        ))}
      </details>
      <p role="status">{note}</p>
    </section>
  );
}

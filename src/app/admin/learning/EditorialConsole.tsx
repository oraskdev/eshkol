import { prisma } from "@/lib/db";
import { categories, type Category } from "@/lib/editorial/categories";
import { changePublishing, reviewPublication } from "./actions";
export async function EditorialConsole() {
  const [status, counts, sources, run, queue] = await Promise.all([
    prisma.editorialSetting.findUnique({ where: { key: "auto-publish" } }),
    prisma.publication.groupBy({
      by: ["category", "status"],
      where: { channel: "magazine" },
      _count: true,
    }),
    prisma.newsSource.findMany({ orderBy: { key: "asc" } }),
    prisma.radarRun.findFirst({ orderBy: { slot: "desc" } }),
    prisma.newsRecord.findMany({
      where: { status: "REVIEW_REQUIRED" },
      orderBy: { fetchedAt: "desc" },
      take: 25,
    }),
  ]);
  const active =
    status?.enabled !== false && process.env.KITA_NEWS_AUTOPUBLISH !== "off";
  return (
    <section>
      <h2>KitaRadar · מערכת החדשות</h2>
      <p>
        סריקה אחרונה · {run?.finishedAt?.toISOString() || "טרם הסתיימה"} ·
        מקורות שנבדקו בסבב · {run?.checked ?? 0} · פרסומים בסבב ·{" "}
        {run?.published ?? 0}
      </p>
      <form action={changePublishing}>
        <input type="hidden" name="enabled" value={active ? "no" : "yes"} />
        <button>
          {active ? "השהיית פרסום אוטומטי" : "הפעלת פרסום אוטומטי"}
        </button>
      </form>
      <table>
        <thead>
          <tr>
            <th>מקור</th>
            <th>מצב</th>
            <th>הצלחה אחרונה</th>
            <th>בדיקה מתוכננת</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.key}>
              <td>
                <a href={s.url}>{s.label}</a>
              </td>
              <td>{s.state}</td>
              <td>{s.succeededAt?.toISOString() || "טרם נבדק בהצלחה"}</td>
              <td>{s.nextAt.toISOString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>הפניות לבדיקת עורך</h3>
      <ul>
        {queue.map((q) => (
          <li key={q.key}>
            <a href={q.url}>{q.title}</a> ·{" "}
            {q.eventAt.toISOString().slice(0, 10)}
          </li>
        ))}
      </ul>
      <h3>מלאי מדריכים לפי מדור</h3>
      {counts.map((c) => (
        <p key={c.category + c.status}>
          {categories[c.category as Category]?.[0]} · {c.status} · {c._count}
        </p>
      ))}
      <details>
        <summary>תיקון, השהיה או החזרה של פרסום</summary>
        <form action={reviewPublication} className="grid gap-2">
          <label>
            מזהה בסוף כתובת הפרסום <input name="slug" required />
          </label>
          <label>
            פעולה{" "}
            <select name="operation">
              <option value="hold">השהיה לבדיקה</option>
              <option value="correct">תיקון פתיח</option>
              <option value="restore">החזרה לאחר בדיקה</option>
            </select>
          </label>
          <label>
            סיבת השינוי (גלויה לקוראים){" "}
            <input required maxLength={500} name="note" />
          </label>
          <label>
            פתיח מתוקן <textarea name="intro" maxLength={700} />
          </label>
          <button>שמירת עדכון מערכת</button>
        </form>
      </details>
    </section>
  );
}

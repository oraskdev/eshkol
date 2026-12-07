import { EditorialConsole } from "./EditorialConsole";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { findResource, labels, type Action } from "@/lib/learning/catalog";
import { CalendarEditor } from "./CalendarEditor";
const stages: Record<string, string> = {
  prompt: "פתיחת טופס",
  registered: "הרשמה",
  login: "כניסה",
};
export default async function AdminLearning() {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) return <p>הניהול הארצי זמין למנהל הראשי בלבד.</p>;
  const periods = await prisma.academicPeriod.findMany({
    orderBy: { startsOn: "asc" },
  });
  const [accounts, conversion, activity, reports] = await Promise.all([
    prisma.learningAccount.count(),
    prisma.learningConversion.groupBy({
      by: ["action", "stage"],
      _sum: { count: true },
    }),
    prisma.learningEvent.groupBy({ by: ["kind"], _count: true }),
    prisma.learningEvent.findMany({
      where: { kind: "report" },
      orderBy: { at: "desc" },
      take: 50,
    }),
  ]);
  return (
    <section className="card3d p-5">
      <h1 className="text-3xl">למידה ציבורית</h1>
      <p>חשבונות למידה: {accounts}</p>
      <p>
        <Link prefetch={false} href="/admin/learning/community">בדיקת פעילויות מהקהילה</Link>
      </p>
      <h2>הרשמה לפי פעולה</h2>
      <p>ספירות מצטברות ממבקרים שאישרו מדידה.</p>
      <table>
        <thead>
          <tr>
            <th>פעולה</th>
            <th>שלב</th>
            <th>כמות</th>
          </tr>
        </thead>
        <tbody>
          {conversion.map((c) => (
            <tr key={c.action + c.stage}>
              <td>{labels[c.action as Action]}</td>
              <td>{stages[c.stage]}</td>
              <td>{c._sum.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>שימוש בכלים</h2>
      {activity.map((a) => (
        <p key={a.kind}>
          {labels[a.kind as Action]} · {a._count}
        </p>
      ))}
      <h2>דיווחים אחרונים לבדיקה</h2>
      {reports.map((r) => (
        <p key={r.id}>
          <Link prefetch={false} href={"/learn/" + r.slug}>{findResource(r.slug)?.title}</Link> ·{" "}
          {r.at.toISOString().slice(0, 10)}
        </p>
      ))}
      <h2>מועדי לימודים לפי מוסד</h2>
      <p>
        <a href="/admin/analytics/search">דוח ביצועים בחיפוש Google</a>
      </p>
      <EditorialConsole />
      <CalendarEditor />
      {periods.map((p) => (
        <CalendarEditor key={p.id} period={p} />
      ))}
    </section>
  );
}

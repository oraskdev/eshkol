import { cache } from "react";
import { prisma } from "@/lib/db";
import { indexNowStateKey, newsReceipts } from "@/lib/growth/news-catalog-receipts";

// Both panels use the same request-local snapshot, inside the national admin gate.
export const currentSubmissions = cache(async () => {
  try {
    const state = await prisma.editorialOpportunity.findUnique({
      where: { key: indexNowStateKey }, select: { reason: true },
    });
    return newsReceipts(state?.reason ?? null);
  } catch {
    return null;
  }
});

export async function GradeSubmissions() {
  const receipts = await currentSubmissions();
  return <GradeResponses rows={receipts?.grades ?? null} />;
}

export function GradeResponses({ rows }: { rows: ReturnType<typeof newsReceipts>["grades"] | null }) {
  if (!rows) return <p role="status">נתוני המסירה של עמודי הכיתות אינם זמינים כרגע.</p>;
  if (!rows.length) return <p>אין כרגע עדכונים לעמודי כיתות במעקב.</p>;
  const accepted = rows.filter(row => row.ack?.status === 200).length;
  const pending = rows.filter(row => row.ack?.status === 202).length;
  // Surface unacknowledged revisions before accepted ones, without changing the shared snapshot.
  const priority = (status?: number) => status === 200 ? 2 : status === 202 ? 1 : 0;
  const ordered = [...rows].sort((a, b) => priority(a.ack?.status) - priority(b.ack?.status)
    || b.date.localeCompare(a.date));
  return <details className="daily-editions" id="grade-submissions">
    <summary>עדכוני עמודי כיתות ב־IndexNow · התקבלו {accepted} מתוך {rows.length}</summary>
    <p>ממתינים לאימות מפתח {pending} · ללא אישור עדכני {rows.length - accepted - pending}</p>
    <p>בראש הרשימה מופיעים עמודים ללא אישור עדכני, ואחריהם עמודים שממתינים לאימות מפתח.</p>
    <p>המעקב מתייחס לגרסה האחרונה של כל עמוד שנבחר למעקב. קבלת העדכון אינה מבטיחה הופעה בתוצאות החיפוש.</p>
    <ul>{ordered.map(({ path, label, date, ack }) => <li key={path}>
      <a href={path}>{label}</a> · עודכן <time dir="ltr" dateTime={date}>{date}</time>
      {" · "}{ack ? <>
        {ack.status === 200 ? "התקבל" : "ממתין לאימות מפתח"} ({ack.status})
        {" "}<time dir="ltr" dateTime={ack.time}>{ack.time.slice(0, 16).replace("T", " ")} UTC</time>
      </> : "ללא אישור עדכני"}
    </li>)}</ul>
  </details>;
}

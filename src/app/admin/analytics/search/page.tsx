import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { allPublicPaths } from "@/lib/public-site";
import { sitemapGroup } from "@/lib/editorial/feeds";
import { searchConsole } from "@/lib/editorial/search-console";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "ביצועים בחיפוש",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ inspect?: string }>;
}) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) return <p>הדוח זמין למנהל הראשי בלבד.</p>;
  const published = await prisma.publication.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { slug: true, channel: true },
  });
  const paths = new Set([
    ...allPublicPaths(),
    ...published.map((v) => "/" + v.channel + "/" + v.slug),
  ]);
  const { inspect } = await searchParams;
  const report = await searchConsole(paths, sitemapGroup, inspect);
  return (
    <section>
      <h1>ביצועים בחיפוש Google</h1>
      {report.status !== "available" ? (
        <p>
          {report.status === "unconfigured"
            ? "חיבור Search Console ממתין לחשבון שירות עם הרשאת קריאה לנכס kitaalef.com."
            : "לא התקבל דוח מ־Google. בדקו את הרשאת הקריאה ואת הגדרת הנכס."}
        </p>
      ) : (
        <>
          <p>
            נתוני חיפוש סופיים מ־{report.start} עד {report.end}. הסיכום כולל עד
            25,000 שורות לכל בקשה. Google עשויה להשמיט שאילתות מטעמי פרטיות.
          </p>
          <h2>ביצועים לפי מפת אתר</h2>
          <table>
            <thead>
              <tr>
                {["מפה", "חשיפות", "קליקים", "שיעור הקלקה", "מיקום ממוצע"].map(
                  (t) => (
                    <th key={t}>{t}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {report.totals.map((m) => (
                <tr key={m.path}>
                  <th>{m.path}</th>
                  <td>{m.impressions}</td>
                  <td>{m.clicks}</td>
                  <td>{((100 * m.clicks) / m.impressions).toFixed(2)}%</td>
                  <td>{(m.positionSum / m.impressions).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>כוונות חיפוש משותפות למספר עמודים</h2>
          <p>
            ההתאמה מבוססת על ביטויים ברשימת המחקר. הופעה במספר עמודים מצדיקה
            בדיקת התאמה של התוכן.
          </p>
          <ul>
            {report.multiple.map((m) => (
              <li key={m.keyword}>
                {m.keyword} ·{" "}
                {m.paths
                  .map(([path, count]) => path + " (" + count + ")")
                  .join(" · ")}
              </li>
            ))}
          </ul>
          <h2>בדיקת אינדוקס של עמוד</h2>
          <form method="get">
            <label>
              כתובת יחסית שפורסמה{" "}
              <input
                name="inspect"
                dir="ltr"
                required
                placeholder="/learn/median"
                maxLength={250}
              />
            </label>
            <button type="submit">בדיקת כתובת ב־Google</button>
          </form>
          {report.inspection && (
            <p>
              <bdi>{report.inspection.path}</bdi> · מפה {report.inspection.map}{" "}
              · {report.inspection.verdict} · {report.inspection.coverage} ·
              סריקה אחרונה {report.inspection.lastCrawl ?? "אין מידע"}
            </p>
          )}
          {inspect && !paths.has(inspect) && (
            <p>הכתובת אינה מופיעה במלאי הציבורי.</p>
          )}
          <h2>מפות שדווחו על ידי Google</h2>
          <ul>
            {report.maps.map(
              (m: {
                path: string;
                lastRead?: string;
                errors: string;
                warnings: string;
              }) => (
                <li key={m.path}>
                  {m.path} · קריאה אחרונה {m.lastRead ?? "טרם דווחה"} · שגיאות{" "}
                  {m.errors} · אזהרות {m.warnings}
                </li>
              ),
            )}
          </ul>
        </>
      )}
    </section>
  );
}

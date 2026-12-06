import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { growthPeriod, type GrowthSelection } from "@/lib/growth/period";
import { navigationSection, navigationSections, previewMetric, publicPreviewEvents } from "@/lib/growth/navigation";

type Selection = GrowthSelection & { section?: string; metric?: string };
export const metadata = { title: "תצוגות מקדימות לפי עמוד" };

export default async function PreviewReport({ searchParams }: { searchParams: Promise<Selection> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const query = await searchParams;
  const period = growthPeriod(query);
  const section = navigationSection(query.section);
  const metric = previewMetric(query.metric);
  const errors = metric === "errors";
  const rows = period.invalid ? [] : await publicPreviewEvents(period, section, metric);
  const csv = new URLSearchParams(period.query);
  csv.set("report", "previews");
  csv.set("metric", metric);
  csv.set("section", section);
  return <div className="growth">
    <Link prefetch={false} href={"/admin/growth?" + period.query + "#worksheets"}>חזרה לסקירת דפי העבודה</Link>
    <header className="growth-header"><div><h1>תצוגות מקדימות לפי עמוד</h1>
      <p>בחרו מדד כדי למצוא חומר שקוראים הגדילו או עמוד שכדאי לבדוק בו את טעינת התמונה.</p>
    </div></header>
    <form className="growth-period" action="/admin/growth/previews">
      <label>מתאריך<input type="date" name="from" defaultValue={query.from ?? period.first} required/></label>
      <label>עד תאריך<input type="date" name="to" defaultValue={query.to ?? period.last} required/></label>
      <label>תחום<select name="section" defaultValue={section}>{Object.entries(navigationSections).map(([key,label]) =>
        <option key={key} value={key}>{label}</option>)}</select></label>
      <label>מדד<select name="metric" defaultValue={metric}>
        <option value="errors">שגיאות בטעינת תמונה</option><option value="opens">פתיחות של התצוגה המוגדלת</option>
      </select></label><button>הצגת התוצאות</button>
    </form>
    {period.invalid ? <p role="alert">בחרו טווח תקין עד היום, באורך של עד 366 ימים.</p> :
      <section className="growth-panel">
        <h2>{errors ? "עמודים שבהם דווח על שגיאות טעינה" : "עמודים שבהם נפתחה תצוגה מוגדלת"}</h2>
        <p>{errors ? "כל אירוע מציין ניסיון טעינת תמונה שנכשל בדפדפן. בעמוד אוסף ייתכנו כמה תמונות. פתחו את העמוד כדי לבדוק איזו תמונה מושפעת."
          : "כל אירוע מציין פתיחה של חלון ההגדלה בעמוד. אותו קורא יכול לפתוח אותו כמה פעמים."}</p>
        <p>המדידה מבוססת על הסכמה. מוצגים עד 25 עמודים שבהם נרשמו לפחות שלושה אירועים מהסוג שנבחר. התאריכים לפי UTC.</p>
        {rows.length ? <><ol className="growth-paths">{rows.map(row => <li key={row.path}>
          <div><span>עמוד ציבורי</span><a href={row.path}><bdi>{row.path}</bdi></a></div>
          <div><span>דיווח אחרון</span><time dateTime={row.lastDay}>{row.lastDay}</time></div>
          <strong>{row.count.toLocaleString("he-IL")} {errors ? "שגיאות" : "פתיחות"}</strong>
        </li>)}</ol><a href={"/admin/growth/export?" + csv}>ייצוא התוצאות ל־CSV</a></> :
          <p>אין עמוד שהגיע לשלושה דיווחים בבחירה הזו.</p>}
      </section>}
  </div>;
}

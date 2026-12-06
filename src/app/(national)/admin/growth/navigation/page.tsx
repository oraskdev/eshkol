import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { growthPeriod, type GrowthSelection } from "@/lib/growth/period";
import { navigationSection, navigationSections, publicNavigation } from "@/lib/growth/navigation";

type Selection = GrowthSelection & { origin?: string; destination?: string };
export const metadata = { title: "מעברים בין דפים ציבוריים" };
export default async function NavigationReport({searchParams}:{searchParams:Promise<Selection>}) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const query = await searchParams;
  const period = growthPeriod(query);
  const origin = navigationSection(query.origin), destination = navigationSection(query.destination);
  const rows = period.invalid ? [] : await publicNavigation(period,origin,destination);
  const options = Object.entries(navigationSections).map(([key,label]) => <option key={key} value={key}>{label}</option>);
  const csv = new URLSearchParams(period.query);
  csv.set("report","navigation"); csv.set("origin",origin); csv.set("destination",destination);
  return <div className="growth">
    <Link prefetch={false} href={"/admin/growth?" + period.query + "#behavior"}>חזרה לסקירת הצמיחה</Link>
    <header className="growth-header"><div><h1>מעברים בין דפים ציבוריים</h1><p>מאילו דפים ממשיכים המבקרים, ולאיזה תוכן הם מגיעים?</p></div></header>
    <form className="growth-period" action="/admin/growth/navigation">
      <label>מתאריך<input type="date" name="from" defaultValue={query.from ?? period.first} required/></label>
      <label>עד תאריך<input type="date" name="to" defaultValue={query.to ?? period.last} required/></label>
      <label>מאיזה תחום<select name="origin" defaultValue={origin}>{options}</select></label>
      <label>לאיזה תחום<select name="destination" defaultValue={destination}>{options}</select></label>
      <button>הצגת המעברים</button>
    </form>
    {period.invalid ? <p role="alert">בחרו טווח תקין עד היום באורך של עד 366 ימים.</p> :
      <section className="growth-panel">
        <h2>המעברים הנפוצים בטווח הנבחר</h2>
        <p>נספר כל מעבר שנמדד בהסכמה במהלך ניווט בתוך האתר. ביקורים חוזרים יכולים להוסיף מעברים. מוצגים עד 25 זוגות דפים עם שלושה מעברים לפחות, לפי ימי UTC.</p>
        {rows.length ? <><ol className="growth-paths">{rows.map(r=><li key={r.from+" "+r.to}>
          <div><span>מוצא</span> <a href={r.from}><bdi>{r.from}</bdi></a></div>
          <div><span>יעד</span> <a href={r.to}><bdi>{r.to}</bdi></a></div>
          <strong>{r.count.toLocaleString("he-IL")} מעברים</strong>
        </li>)}</ol><a href={"/admin/growth/export?"+csv}>ייצוא המעברים המוצגים ל־CSV</a></> :
        <p>טרם נמדדו מספיק מעברים להצגת זוג דפים בבחירה הזו.</p>}
      </section>}
  </div>;
}

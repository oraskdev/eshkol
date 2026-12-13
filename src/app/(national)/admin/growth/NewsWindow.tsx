import { prisma } from "@/lib/db";
import { newsWindow, prefix, topicalNewsCounts } from "@/lib/growth/news-window";
import { topicalHoldRows } from "@/lib/growth/news-review";

async function currentCandidates(now: Date) {
  const window = newsWindow(now);
  const records = await prisma.newsRecord.findMany({
    ...window, select: { key: true, title: true },
  });
  const attempts = records.length ? await prisma.editorialOpportunity.findMany({
    where: {cluster: "institution-news", key: {in: records.map(r=>prefix+r.key)}},
    select: {key: true, state: true, reason: true},
  }) : [];
  return {
    scanned: records.length,
    atLimit: records.length === window.take,
    counts: topicalNewsCounts(records, new Map(attempts.map(a=>[a.key,a]))),
  };
}

export async function NewsWindow() {
  const result = await currentCandidates(new Date()).catch(()=>null);
  if (!result) return <p role="status">נתוני המועמדות לחדשות אינם זמינים כרגע.</p>;
  const {scanned,atLimit,counts} = result;
  const holds = topicalHoldRows(counts);
  return <section id="news-window" aria-labelledby="news-window-title">
    <h3 id="news-window-title">אילו ידיעות ממתינות לבדיקה כעת?</h3>
    <p>מתוך {scanned} רשומות לבדיקה משבעת הימים האחרונים, {counts.topical} מתאימות לפי הכותרת וכללי התוכן.
      {atLimit && " הבדיקה מוגבלת ל־250 הרשומות האחרונות."} עדיין נדרשים אימות מקור ובדיקת פרסום.</p>
    {counts.topical > 0 && <>
      <p>טרם נבדקו <b>{counts.topicalUnattempted}</b> · מעוכבות <b>{counts.topicalHeld}</b> · במצב אחר <b>{counts.topicalOtherState}</b></p>
      {counts.topicalHeld === counts.topical &&
        <p>כל הידיעות המתאימות מעוכבות. בדקו את סיבות העיכוב לפני ניסיון נוסף.</p>}
      {holds.length > 0 && <ul className="growth-bars" aria-label="סיבות לעיכוב הידיעות המתאימות">
        {holds.map(r=><li key={r.label}><div><span>{r.label}</span><b>{r.count}</b></div></li>)}
      </ul>}
    </>}
    <p className="growth-muted">הספירה לפי מועד הידיעה. בפירוט שלהלן מוצגים כלל העיכובים לפי מועד ההחלטה, גם אם הידיעה כבר אינה מועמדת.</p>
  </section>;
}

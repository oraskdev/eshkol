import { prisma } from "@/lib/db";
import { summarizeNewsHolds } from "@/lib/growth/news-review";

export async function NewsHolds() {
  const now = new Date();
  const since = new Date(+now - 7 * 86400000);
  const groups = await prisma.editorialOpportunity.groupBy({
    by: ["reason"], _count: true,
    where: {cluster: "institution-news", state: "HOLD", assessedAt: {gte: since, lte: now}},
  }).catch(() => null);
  const rows = groups && summarizeNewsHolds(groups);
  const total = rows?.reduce((n,row)=>n+row.count,0);
  return <details id="news-holds">
    <summary>מדוע ידיעות ממוסדות מעוכבות?{total != null && <> ({total})</>}</summary>
    <p>רשומות שעדיין מעוכבות ונבדקו בשבעת הימים האחרונים, ללא תלות בטווח הביקורים. כל רשומה נספרת פעם אחת לפי ההחלטה האחרונה. בטיוטות חדשות מוצגת הבדיקה הראשונה שנכשלה.</p>
    {!rows ? <p role="status">נתוני העיכובים אינם זמינים כרגע.</p> :
      !rows.length ? <p>לא נמצאו רשומות מעוכבות בטווח זה.</p> :
      <ul className="growth-bars">{rows.map(r=><li key={r.label}><div><span>{r.label}</span><b>{r.count}</b></div></li>)}</ul>}
    <p>אם אימות המקור נכשל לפני הכנת הטיוטה, המערכת יכולה לבדוק אותו שוב פעם אחת לאחר 12 שעות, כל עוד הידיעה עדיין מתאימה. אימות חוזר אינו מבטיח פרסום.</p>
  </details>;
}

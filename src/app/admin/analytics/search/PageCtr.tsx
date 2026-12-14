import { Panel } from "@/components/staff/StaffShell";
import type { pageCtrChanges } from "@/lib/gsc/page-ctr";
import { rankedRow } from "@/lib/gsc/opportunities";

const fmt = (n: number) => n.toLocaleString("he-IL");

export function PageCtr({ report }: { report: ReturnType<typeof pageCtrChanges> }) {
  return (
    <Panel title="יותר חשיפות, שיעור הקלקה נמוך יותר">
      <div data-page-ctr="" className="space-y-3 text-ink">
        {!report.comparable ? (
          <p>אין עמודים ציבוריים עם נתוני קליקים וחשיפות חיוביות להשוואה בשני הטווחים.</p>
        ) : (
          <>
            <p>ב־{fmt(report.count)} מתוך {fmt(report.comparable)} עמודים שניתן להשוות, החשיפות עלו ושיעור ההקלקה ירד.
              נכללים רק עמודים ציבוריים עם דיווח יחיד וחשיפה אחת לפחות בכל אחד משני הטווחים של 28 ימים.</p>
            {report.count > 0 && (
              <p className="text-sm">מוצגים עד שישה עמודים לפי הגידול בחשיפות. גם כשהשיעור יורד, מספר הקליקים יכול לעלות.
                בדקו אם השתנו המיקום וביטויי החיפוש של העמוד לפני שינוי הכותרת. מדגם קטן עלול להטעות.</p>
            )}
          </>
        )}
        <ul className="grid gap-3 lg:grid-cols-2">
          {report.rows.map(({ page, now, before, extraImpressions, drop }) => (
            <li key={page} className="min-w-0 rounded-xl border border-slate-300 p-3">
              <a className="break-all font-bold text-teal-800 underline" href={page}><bdi dir="ltr">{page}</bdi></a>
              <p className="my-2 text-sm">{fmt(extraImpressions)} חשיפות נוספות · ירידה של {drop < 0.01 ? "פחות מ־0.01" : drop.toFixed(2)} נקודות אחוז</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {([["טווח קודם", before], ["טווח נוכחי", now]] as const).map(([label, row]) => (
                  <div key={label}>
                    <strong>{label}</strong>
                    <p>חשיפות <bdi>{fmt(row.impressions)}</bdi></p>
                    <p>קליקים <bdi>{fmt(row.clicks)}</bdi></p>
                    <p>שיעור הקלקה <bdi dir="ltr">{(100 * row.clicks / row.impressions).toFixed(2)}%</bdi></p>
                    <p>מיקום ממוצע <bdi>{rankedRow(row) ? row.position.toFixed(1) : "לא דווח"}</bdi></p>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

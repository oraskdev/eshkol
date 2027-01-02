import { Panel } from "@/components/staff/StaffShell";
import type { summarizeGsc } from "@/lib/gsc/report";
import { searchValue } from "@/lib/gsc/metric";
import { rankedRow, type Row } from "@/lib/gsc/opportunities";

const number = (n: number) => n.toLocaleString("he-IL");
const position = (r: Row) => rankedRow(r) ? r.position.toFixed(1) : "לא דווח";

export function Visibility({ weeks, visibility }: Pick<ReturnType<typeof summarizeGsc>, "weeks" | "visibility">) {
  return (
    <Panel title="שינוי בחשיפה בחיפוש">
      <div className="space-y-4 text-ink" data-search-visibility="">
        <h3 className="font-bold">כל האתר לפי שבועות בטווח הנוכחי</h3>
        <p>כל שורה מסכמת שבעה ימים רצופים לפי שעון החוף המערבי בארה״ב. המיקום משוקלל לפי חשיפות. מספר נמוך יותר מציין מיקום גבוה יותר.</p>
        <ol className="grid gap-3 lg:grid-cols-2">
          {weeks.map(({ start, end, count, totals }, i) => {
            const previous = weeks[i - 1]?.totals;
            const delta = totals && previous ? totals.impressions - previous.impressions : null;
            return (
              <li key={start} className="min-w-0 rounded-xl border border-slate-300 p-3">
                <strong><bdi>{start}</bdi> עד <bdi>{end}</bdi></strong>
                {!totals ? <p>דווחו {count} מתוך 7 ימים. אין סיכום מלא.</p> : (
                  <>
                    <p>חשיפות {number(totals.impressions)} · קליקים {number(totals.clicks)}</p>
                    <p>שיעור הקלקה <bdi>{searchValue("ctr", totals)}</bdi> · מיקום <bdi>{searchValue("position", totals)}</bdi></p>
                    {delta !== null && <p className="font-semibold">
                      {delta === 0 ? "ללא שינוי בחשיפות" : number(Math.abs(delta)) + (delta < 0 ? " חשיפות פחות" : " חשיפות יותר")} לעומת השבוע הקודם
                    </p>}
                  </>
                )}
              </li>
            );
          })}
        </ol>
        <h3 className="font-bold">עמודים שאיבדו חשיפות בין שני הטווחים של 28 ימים</h3>
        <p>{visibility.paired ? `נרשמה ירידה ב־${number(visibility.count)} מתוך ${number(visibility.paired)} עמודים שניתן להשוות. מוצגות עד שש הירידות הגדולות ביותר.`
          : "אין מספיק נתוני עמודים להשוואה."} נכללים רק עמודים ציבוריים עם דיווח יחיד וחשיפות בשני הטווחים. ייתכן שעמודים חסרים בגלל מגבלת התוצאות של Google.</p>
        {visibility.rows.length > 0 && (
          <ul className="grid gap-3 lg:grid-cols-2">
            {visibility.rows.map(({ page, before, now, lost }) => (
              <li key={page} className="min-w-0 rounded-xl border border-slate-300 p-3">
                <a className="break-all font-bold text-teal-800 underline" href={page}><bdi dir="ltr">{page}</bdi></a>
                <p className="my-1 font-semibold">{number(lost)} חשיפות פחות</p>
                {([["קודם", before], ["כעת", now]] as const).map(([label, r]) => (
                  <p key={label}>{label} · {number(r.impressions)} חשיפות · {number(r.clicks)} קליקים · מיקום <bdi>{position(r)}</bdi></p>
                ))}
              </li>
            ))}
          </ul>
        )}
        <p>כדי לברר את הסיבה לירידה, השוו את אותן שאילתות, מדינות ומכשירים ב־Search Console. שינוי בתמהיל החיפושים עשוי לשנות גם את המיקום הממוצע.</p>
      </div>
    </Panel>
  );
}

import { searchCalendar, type Window } from "@/lib/gsc/calendar";
import { searchValue } from "@/lib/gsc/metric";
import type { Totals } from "@/lib/gsc/report";

export function SearchTrend({ window, daily }: { window: Window; daily: (Totals & {date: string})[] }) {
  const days = searchCalendar(window, daily);
  const observed = days.filter(d => d.reading);
  const peak = (key: "clicks" | "impressions") => Math.max(1, ...observed.map(d => d.reading![key]));
  const peaks = { clicks: peak("clicks"), impressions: peak("impressions") };
  const latest = observed.at(-1)?.date;
  const missing = days.length - observed.length;
  return (
    <div className="min-w-0 text-sm">
      <p className="font-semibold">
        התקבלו נתונים עבור {observed.length} מתוך {days.length} ימים
        {latest && <> · היום האחרון שדווח <time dir="ltr" dateTime={latest}>{latest}</time></>}
      </p>
      {missing > 0 && <p>פס אפור מסמן יום ללא דיווח תקין. הסיכום למעלה מתקבל ישירות מ־Google עבור הנכס כולו.</p>}
      <div className="my-2 flex flex-wrap gap-3">
        <span><i className="inline-block size-3 rounded" style={{background:"#7c3aed"}} /> קליקים</span><span><i className="inline-block size-3 rounded" style={{background:"#0277ad"}} /> חשיפות (בקנה מידה נפרד)</span>
      </div>
      <div className="flex h-36 gap-px" dir="ltr" aria-hidden="true">
        {days.map(({date, reading}, i) => (
          <div key={date} className="relative min-w-0 flex-1 pb-6">
            {reading ? <div className="flex h-full items-end">
              {(["clicks","impressions"] as const).map(key =>
                <div key={key} title={date + " · " + (key === "clicks" ? "קליקים " : "חשיפות ") + searchValue(key,reading)}
                  className="flex-1 rounded-t" style={{height: (100 * reading[key] / peaks[key]) + "%",
                    minHeight: reading[key] ? 2 : 0, background: key === "clicks" ? "#7c3aed" : "#0277ad"}} />)}
            </div> : <div title={date + " · חסר דיווח"} className="h-full"
              style={{background:"repeating-linear-gradient(135deg,#e2e8f0 0 4px,#94a3b8 4px 6px)"}} />}
            {i % 7 === 0 && <span className="absolute bottom-0 left-0 text-xs">{date.slice(8)}/{date.slice(5,7)}</span>}
          </div>
        ))}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer py-3 font-semibold text-grape-700">טבלה יומית לפי שעון החוף המערבי בארה״ב</summary>
        <div className="overflow-x-auto" role="region" aria-label="נתוני חיפוש יומיים" tabIndex={0}>
          <table className="table-admin">
            <thead><tr><th>תאריך</th><th>קליקים</th><th>חשיפות</th><th>CTR</th><th>מיקום</th></tr></thead>
            <tbody>{[...days].reverse().map(({date,reading}) =>
              <tr key={date}><th scope="row" dir="ltr">{date}</th>
                {reading ? (["clicks","impressions","ctr","position"] as const).map(key =>
                  <td key={key}>{searchValue(key,reading)}</td>) : <td colSpan={4}>חסר דיווח</td>}
              </tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

import { LiveRefresh } from "./LiveRefresh";
import Link from "next/link";
import { requireZone } from "@/lib/auth/session";
import { visitorStats } from "@/lib/services/visitor-stats";
import { formatHeDateTime } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";

export const metadata = { title: "מבקרים" };
export const dynamic = "force-dynamic";

const RANGES = [[1, "24 שעות"], [7, "7 ימים"], [30, "30 ימים"], [90, "90 ימים"]] as const;
const AUD: Record<string, string> = { public: "ביקורים באתר הציבורי", anon: "אורחים (לא מחוברים)", PARENT: "הורים / ילדים", TEACHER: "מורים", ADMIN: "מנהלים" };
const DEV: Record<string, string> = { mobile: "📱 טלפון", tablet: "📟 טאבלט", desktop: "💻 מחשב" };

function Bars({ rows, total, color = "#7c3aed" }: { rows: { name: string; count: number }[]; total: number; color?: string }) {
  if (rows.length === 0) return <p className="text-ink/60">אין נתונים עדיין.</p>;
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="flex justify-between gap-2 text-sm font-semibold"><span className="truncate" dir="auto">{r.name}</span><span className="whitespace-nowrap text-ink/70">{r.count} · {Math.round((r.count / Math.max(1, total)) * 100)}%</span></div>
          <div className="h-2.5 rounded-full bg-grape-100"><div className="h-full rounded-full" style={{ width: `${(r.count / max) * 100}%`, background: color }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const auth=await requireZone("admin");
  if(!auth.isSuperAdmin)return <p>נתוני התנועה הארציים זמינים למנהל הראשי בלבד.</p>;
  const d = Number((await searchParams).d);
  const days = RANGES.some(([n]) => n === d) ? d : 7;
  const s = await visitorStats(days);
  const peak = Math.max(1, ...s.byDay.map((r) => r.views));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold text-grape-800">תנועה באתר הציבורי</h1>
        <div className="flex gap-1">
          {RANGES.map(([n, label]) => (
            <Link prefetch={false} key={n} href={`/admin/visitors?d=${n}`} className={`chip ${n === days ? "bg-grape-500! text-white" : ""}`}>{label}</Link>
          ))}
        </div>
      </div>
      <p>כאן מוצגים אירועים מקומיים בהסכמה בטווח מתגלגל. מזהה המבקר מתחלף מדי יום. <Link className="underline" prefetch={false} href={"/admin/growth?d="+days+"#google-period"}>לביקורים לפי GA4 ולחשיפות ב־Google לפי ימים קלנדריים ←</Link></p>
      <LiveRefresh updated={new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date())} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric emoji="🟢" label="באתר עכשיו" value={s.live} hint="מבקרים שנתנו הסכמה עם אות פעילות בחמש הדקות האחרונות" />
        <Metric emoji="🧑‍🤝‍🧑" label="סכום מבקרים יומיים (אומדן)" value={s.uniques} hint={`ב־${days === 1 ? "24 השעות האחרונות" : days + " הימים האחרונים"}`} />
        <Metric emoji="📄" label="צפיות בדפים" value={s.views} />
        <Metric emoji="📊" label="צפיות למבקר יומי" value={s.uniques ? (s.views / s.uniques).toFixed(1) : "0"} />
      </div>
      <Panel title="באילו דפים מבקרים עכשיו"><Bars rows={s.active} total={s.live} /></Panel>
      <Panel title="צפיות ומבקרים לפי יום">
        {s.byDay.length === 0 ? <p className="text-ink/60">עוד אין ביקורים בטווח הזה.</p> : (
          <>
            <div className="mb-2 flex gap-4 text-sm"><span className="flex items-center gap-1"><i className="inline-block size-3 rounded bg-grape-300" />צפיות</span><span className="flex items-center gap-1"><i className="inline-block size-3 rounded bg-grape-700" />מבקרים</span></div>
            <div className="flex h-44 items-end gap-1" dir="ltr" role="img" aria-label="גרף צפיות יומי">
              {s.byDay.map((r) => (
                <div key={r.day} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${r.day}: ${r.views} צפיות, ${r.visitors} מבקרים`}>
                  <div className="relative w-full rounded-t bg-grape-300" style={{ height: `${(r.views / peak) * 100}%`, minHeight: 3 }}>
                    <div className="absolute inset-x-0 bottom-0 rounded-t bg-grape-700" style={{ height: `${(r.visitors / Math.max(1, r.views)) * 100}%` }} />
                  </div>
                  {s.byDay.length <= 31 && <span className="mt-1 truncate text-center text-[0.6rem] text-ink/50">{r.day.slice(8)}/{r.day.slice(5, 7)}</span>}
                </div>
              ))}
            </div>
          </>
        )}
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="📄 הדפים הנצפים ביותר">
          {s.pages.length === 0 ? <p className="text-ink/60">אין נתונים עדיין.</p> : (
            <table className="table-admin">
              <thead><tr><th>דף</th><th>צפיות</th><th>מבקרים</th></tr></thead>
              <tbody>{s.pages.map((p) => <tr key={p.path}><td dir="ltr" className="text-start font-mono text-xs">{p.path}</td><td>{p.views}</td><td>{p.visitors}</td></tr>)}</tbody>
            </table>
          )}
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="👥 מי מבקר"><Bars rows={s.audiences.map((a) => ({ name: AUD[a.name] ?? a.name, count: a.count }))} total={s.views} /></Panel>
          <Panel title="📱 מכשירים"><Bars rows={s.devices.map((a) => ({ name: DEV[a.name] ?? a.name, count: a.count }))} total={s.views} color="#35b8ff" /></Panel>
        </div>
        <Panel title="🔗 מאיפה הגיעו"><Bars rows={s.referrers} total={s.referrers.reduce((n, r) => n + r.count, 0)} color="#ff5fa2" /><p className="mt-2 text-xs text-ink/50">כניסות ישירות (הקלדת הכתובת, אפליקציה מותקנת, וואטסאפ) אינן מופיעות כאן.</p></Panel>
        <Panel title="🌍 מדינות"><Bars rows={s.countries} total={s.countries.reduce((n, r) => n + r.count, 0)} color="#2fcf6f" /></Panel>
      </div>
      <Panel title="🕒 ביקורים אחרונים">
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>מתי</th><th>דף</th><th>מי</th><th>מכשיר</th><th>מקור</th></tr></thead>
            <tbody>
              {s.recent.map((r) => <tr key={r.id}><td className="whitespace-nowrap text-xs">{formatHeDateTime(r.createdAt)}</td><td dir="ltr" className="text-start font-mono text-xs">{r.path}</td><td className="text-xs">{AUD[r.audience] ?? r.audience}</td><td className="text-xs">{DEV[r.device] ?? r.device}</td><td className="text-xs" dir="ltr">{r.referrer ?? "—"}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="text-sm text-ink/60">הדוח מציג דפים ציבוריים. המדידה החדשה כוללת רק מי שאישר אותה. אומדן המבקרים מבוסס על מזהה יומי מתחלף. רענון אות הפעילות אינו נספר כצפייה נוספת.</p>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { growthPeriod, type GrowthSelection } from "@/lib/growth/period";
import { labels, type Action } from "@/lib/learning/catalog";
import { METHOD_HE } from "@/lib/learning/signup-attribution";
import { channelConversion, channelLabel, deviceLabel, localeLabel, perDay, tally, type JoinerRow, type Tally } from "@/lib/growth/joiners";
import "../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "מי מצטרף | מרכז הצמיחה", robots: { index: false, follow: false } };

const fmt = (n: number) => n.toLocaleString("he-IL");
const pct = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(1) + "%" : "—");

function Breakdown({ title, rows, note }: { title: string; rows: Tally[]; note?: string }) {
  return (
    <section className="growth-panel">
      <h2>{title}</h2>
      {note && <p className="growth-muted">{note}</p>}
      {rows.length ? (
        <div className="growth-table"><table>
          <thead><tr><th>ערך</th><th>נרשמים</th><th>אימתו אימייל</th><th>התחילו ללמוד</th></tr></thead>
          <tbody>{rows.slice(0, 15).map((r) => (
            <tr key={r.name}><td dir="auto">{r.name}</td><td>{fmt(r.count)}</td><td>{pct(r.verified, r.count)}</td><td>{pct(r.active, r.count)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="growth-muted">אין נרשמים בטווח שנבחר.</p>}
    </section>
  );
}

/**
 * Super-admin report on who joins (public LearningAccount only) and where they came from.
 * Only aggregates are shown: no email, name, identifier or token is loaded into this page.
 */
export default async function JoinersReport({ searchParams }: { searchParams: Promise<GrowthSelection> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const period = growthPeriod(await searchParams);
  const created = { gte: period.since, lt: period.until };
  const [accounts, previous, entries] = await Promise.all([
    prisma.learningAccount.findMany({
      where: { createdAt: created, qaSynthetic: false },
      select: {
        id: true, createdAt: true, verifiedAt: true, persona: true, signupMethod: true, signupAction: true, signupPath: true,
        signupChannel: true, signupSource: true, signupCampaign: true, signupLanding: true, signupDevice: true, signupLocale: true,
      },
    }),
    prisma.learningAccount.count({ where: { createdAt: { gte: period.prior, lt: period.priorUntil }, qaSynthetic: false } }),
    prisma.growthSignal.groupBy({ by: ["bucket"], where: { kind: "entry", day: { gte: period.first, lte: period.last } }, _sum: { count: true } }),
  ]);
  const ids = accounts.map((a) => a.id);
  const learners = ids.length
    ? await prisma.learningEvent.groupBy({ by: ["accountId"], where: { accountId: { in: ids } } })
    : [];
  const active = new Set(learners.map((l) => l.accountId));
  // The id is used only for the activation join above and is dropped here.
  const rows: JoinerRow[] = accounts.map(({ id, verifiedAt, ...r }) => ({ ...r, verified: !!verifiedAt, active: active.has(id) }));
  const total = rows.length;
  const verified = rows.filter((r) => r.verified).length, activeCount = rows.filter((r) => r.active).length;
  const attributed = rows.filter((r) => r.signupChannel).length;
  const entryRows = entries.map((e) => ({ bucket: e.bucket, count: e._sum.count ?? 0 }));
  const measuredEntries = entryRows.reduce((s, e) => s + e.count, 0);
  const days = perDay(rows, period.first, period.last);
  const maxDay = Math.max(1, ...days.map((d) => d.count));
  const conversion = channelConversion(rows, entryRows);
  const actionLabel = (v: string) => labels[v as Action] ?? v;
  const methodLabel = (v: string) => METHOD_HE[v as keyof typeof METHOD_HE] ?? v;
  const ranges: [string, string][] = [["1", "היום"], ["7", "7 ימים"], ["30", "30 יום"], ["90", "90 יום"], ["365", "שנה"]];

  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div>
          <span className="growth-kicker">מרכז הצמיחה · מצטרפים</span>
          <h1>מי מצטרף לאתר ומאיפה</h1>
          <p>נרשמו בין {period.first} ל־{period.last} (ימי UTC). חשבונות שסומנו כבדיקה אינם נספרים.</p>
        </div>
        <Link prefetch={false} className="growth-export" href={"/admin/growth?" + period.query}>→ חזרה למרכז הצמיחה</Link>
      </header>

      <nav className="growth-ranges" aria-label="טווח">
        {ranges.map(([d, l]) => <Link prefetch={false} key={d} href={"/admin/growth/joiners?d=" + d} aria-current={period.label === d ? "page" : undefined}>{l}</Link>)}
      </nav>

      <div className="growth-metrics" aria-label="סיכום">
        <div className="growth-metric"><span>נרשמים חדשים</span><strong>{fmt(total)}</strong><small>{fmt(previous)} בטווח הקודם באותו אורך</small></div>
        <div className="growth-metric"><span>אימתו אימייל</span><strong>{pct(verified, total)}</strong><small>{fmt(verified)} חשבונות</small></div>
        <div className="growth-metric"><span>התחילו ללמוד</span><strong>{pct(activeCount, total)}</strong><small>פעולת למידה אחת לפחות אחרי ההרשמה</small></div>
        <div className="growth-metric"><span>כניסות נמדדות</span><strong>{fmt(measuredEntries)}</strong><small>{pct(total, measuredEntries)} מהכניסות הנמדדות הסתיימו בהרשמה</small></div>
        <div className="growth-metric"><span>עם מקור כניסה ידוע</span><strong>{pct(attributed, total)}</strong><small>רק מבקרים שאישרו מדידה, ורק מ־8.12.2026</small></div>
      </div>

      <section className="growth-panel">
        <h2>נרשמים לפי יום</h2>
        <ul className="growth-bars">{days.slice(-60).map((d) => (
          <li key={d.day}><div><span>{d.day}</span><b>{fmt(d.count)}</b></div><div className="growth-bar"><i style={{ width: (100 * d.count) / maxDay + "%" }} /></div></li>
        ))}</ul>
      </section>

      <section className="growth-panel">
        <h2>המרה לפי ערוץ</h2>
        <p className="growth-muted">כניסות = ביקורים ראשונים שנמדדו (רק אחרי אישור מדידה). נרשמים = חשבונות שנפתחו אחרי כניסה מהערוץ הזה.</p>
        {conversion.length ? (
          <div className="growth-table"><table>
            <thead><tr><th>ערוץ</th><th>כניסות</th><th>נרשמים</th><th>שיעור הרשמה</th></tr></thead>
            <tbody>{conversion.map((c) => <tr key={c.channel}><td>{c.name}</td><td>{fmt(c.entries)}</td><td>{fmt(c.joiners)}</td><td>{pct(c.joiners, c.entries)}</td></tr>)}</tbody>
          </table></div>
        ) : <p className="growth-muted">אין עדיין כניסות נמדדות בטווח.</p>}
      </section>

      <div className="growth-grid">
        <Breakdown title="ערוץ ההגעה" rows={tally(rows, (r) => r.signupChannel, channelLabel)} note="„לא נשמר” = חשבון ישן או מבקר שלא אישר מדידה. לא מנחשים." />
        <Breakdown title="מקור (utm_source)" rows={tally(rows, (r) => r.signupSource)} />
        <Breakdown title="קמפיין (utm_campaign)" rows={tally(rows, (r) => r.signupCampaign)} />
        <Breakdown title="דף הנחיתה הראשון" rows={tally(rows, (r) => r.signupLanding)} />
        <Breakdown title="הדף שבו נרשמו" rows={tally(rows, (r) => r.signupPath)} />
        <Breakdown title="מה ניסו לעשות כשנרשמו" rows={tally(rows, (r) => r.signupAction, actionLabel)} />
        <Breakdown title="שיטת הרשמה" rows={tally(rows, (r) => r.signupMethod, methodLabel)} />
        <Breakdown title="קהל" rows={tally(rows, (r) => r.persona)} />
        <Breakdown title="מכשיר" rows={tally(rows, (r) => r.signupDevice, deviceLabel)} />
        <Breakdown title="שפת האתר" rows={tally(rows, (r) => r.signupLocale, localeLabel)} />
      </div>

      <p className="growth-muted">
        <Link prefetch={false} href={"/admin/growth/accounts?scope=period&" + period.query}>לרשימת החשבונות בטווח ←</Link>
      </p>
    </div>
  );
}

import { prisma } from "@/lib/db";
import { cachedStorageUsage, illustrationSpace } from "@/lib/storage-usage";

const fmtBytes = (n: number) =>
  n >= 1024 ** 3 ? (n / 1024 ** 3).toFixed(2) + " GiB" : n >= 1024 ** 2 ? (n / 1024 ** 2).toFixed(1) + " MiB" : n >= 1024 ? (n / 1024).toFixed(1) + " KiB" : n + " B";
const when = (d: Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" }).format(d) : "—";
// What each top-level folder on the persistent disk holds (names only; never file contents).
const LABEL: Record<string, string> = {
  "editorial-images": "איורי כתבות (מקור, בתשלום)",
  "editorial-crops": "חיתוכי תמונות כתבות (מטמון שנוצר מחדש)",
  photos: "תמונות שהועלו",
  avatars: "אווטרים",
  branding: "מיתוג, וידאו פתיחה ותמונת הירו",
  "lost+found": "מערכת קבצים",
};
const label = (name: string) => (name.startsWith(".pre-") ? "גיבוי מוצפן לפני שחרור (לא נמחק)" : LABEL[name] ?? "");

/** Persistent disk (STORAGE_DIR) usage for the owner: statfs + cached top-level folder sizes. */
export async function StorageStatus() {
  const [usage, circuit, database, stored] = await Promise.all([
    cachedStorageUsage(),
    prisma.providerCircuit.findUnique({ where: { provider: "editorial-storage" } }).catch(() => undefined),
    prisma.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database()) AS bytes`.catch(() => []),
    // Durable files kept in the database, by top-level folder (names only; never contents).
    prisma.$queryRaw<{ dir: string; files: bigint; bytes: bigint }[]>`SELECT split_part(key, '/', 1) AS dir, count(*) AS files, sum(size) AS bytes FROM stored_file GROUP BY 1 ORDER BY 3 DESC`.catch(() => []),
  ]);
  const pct = usage.total ? (100 * usage.used) / usage.total : 0;
  const level = pct >= 95 ? "מלא כמעט לגמרי" : pct >= 85 ? "מתקרב למלא" : "תקין";
  const space = illustrationSpace(usage.available);
  const paused = circuit?.state === "open";
  const max = Math.max(1, ...usage.dirs.map((d) => d.bytes));
  return (
    <section id="storage" className="growth-panel">
      <h2>אחסון השרת ומסד הנתונים</h2>
      <p>גודל מסד הנתונים PostgreSQL: {database[0] ? fmtBytes(Number(database[0].bytes)) : "לא זמין"}. מד האחוזים שלהלן מתייחס לדיסק הקבצים של שרת האתר.</p>
      <p>
        קבצים קבועים שנשמרים במסד הנתונים:{" "}
        {stored.length
          ? stored.map((d) => (label(d.dir) || d.dir) + " " + Number(d.files).toLocaleString("he-IL") + " קבצים, " + fmtBytes(Number(d.bytes))).join(" · ")
          : "עדיין אין"}
        . הדיסק המקומי משמש כמטמון בלבד.
      </p>
      {usage.error ? (
        <p role="status">לא ניתן לקרוא את מצב הדיסק כרגע ({usage.error}).</p>
      ) : (
        <>
          <div className="growth-mini-metrics">
            <div className="growth-metric">
              <span>תפוסה</span>
              <strong dir="ltr">{pct.toFixed(1)}%</strong>
              <small>{level}</small>
            </div>
            <div className="growth-metric">
              <span>בשימוש / גודל</span>
              <strong dir="ltr">{fmtBytes(usage.used)} / {fmtBytes(usage.total)}</strong>
              <small>פנוי לכתיבה: <span dir="ltr">{fmtBytes(usage.available)}</span></small>
            </div>
            <div className="growth-metric">
              <span>בדיקת מקום לאיורים</span>
              <strong>{paused ? "השהיית אחסון" : !space || circuit === undefined ? "מצב לא זמין" : space.below ? "מתחת לסף" : "עומד בסף"}</strong>
              {space && <small>
                סף פנוי <bdi dir="ltr">{fmtBytes(space.reserve)}</bdi>
                <br />{space.below ? "חסר לסף" : "מרווח מעל הסף"} <bdi dir="ltr">{fmtBytes(Math.abs(space.margin))}</bdi>
              </small>}
              {paused && <small>בדיקה חוזרת {when(circuit.retryAt)}</small>}
            </div>
          </div>
          <div className="growth-bar" aria-hidden="true"><i style={{ width: Math.min(100, pct) + "%", background: pct >= 85 ? "#c0392b" : undefined }} /></div>
          <p>בדיקת המקום מתייחסת לדיסק בלבד. יצירת איור תלויה גם בזמינות הספק ובתקציב.</p>
          {(pct >= 85 || space?.below) && (
            <p role="status"><b>מה צריך לעשות:</b> לבדוק את התיקיות הגדולות לפני החלטה על הגדלת הדיסק הקבוע ב־Render. ניקוי אוטומטי מוחק רק גרסאות ישנות וחיתוכים שאינם בשימוש; את האיורים הנוכחיים ואת הקבצים שהועלו הוא לא מוחק.</p>
          )}
          <h3>תיקיות ראשיות</h3>
          <ul className="growth-bars">
            {usage.dirs.map((d) => (
              <li key={d.name}>
                <div>
                  <span dir="auto"><code dir="ltr">{d.name}</code> {label(d.name)}</span>
                  <b dir="ltr">{fmtBytes(d.bytes)} · {d.files.toLocaleString("he-IL")}{d.truncated ? "+" : ""} קבצים</b>
                </div>
                <div className="growth-bar"><i style={{ width: (100 * d.bytes) / max + "%" }} /></div>
              </li>
            ))}
          </ul>
          <p className="growth-muted">נמדד {when(usage.at)} ונשמר במטמון 10 דקות. סכום התיקיות יכול להיות מעט קטן מהתפוסה בגלל מטא-דאטה של מערכת הקבצים.</p>
        </>
      )}
    </section>
  );
}

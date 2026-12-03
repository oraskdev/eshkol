import { normalizeSearch } from "@/lib/learning/search";
import Link from "next/link";
import { bands, centers, resources, type Center } from "@/lib/learning/catalog";
import { guides, guidePath } from "@/lib/activity-guides";
import { schoolVacations } from "@/lib/school-vacations";
import { israelDate, toDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { institutions } from "@/lib/learning/academic";
import { ResourceActions } from "./ResourceActions";
export async function Calendars({ institution }: { institution?: string }) {
  const periods = await prisma.academicPeriod.findMany({
    where: institution ? { institution } : undefined,
    orderBy: { startsOn: "asc" },
  });
  const today = toDateInput(israelDate()),
    next = schoolVacations.find((v) => v.end >= today);
  return (
    <>
      <h2 id="schools">חופשות בית הספר · תשפ״ז</h2>
      {next && (
        <p>
          {next.start <= today
            ? "עכשיו בחופשת " + next.name
            : "עוד " +
              Math.round((Date.parse(next.start) - Date.parse(today)) / 864e5) +
              " ימים עד " +
              next.name}
        </p>
      )}
      <table>
        <caption>תאריכי התחלה, סיום וחזרה ללימודים בלוח היסודי</caption>
        <thead>
          <tr>
            {["חופשה", "מתחילה", "מסתיימת", "חזרה"].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {schoolVacations.map((v) => (
            <tr key={v.start}>
              <th>{v.name}</th>
              {[v.start, v.end, v.back].map((d, i) => (
                <td key={i}>
                  <time dateTime={d}>
                    {new Intl.DateTimeFormat("he-IL", {
                      day: "numeric",
                      month: "numeric",
                      year: "2-digit",
                      timeZone: "UTC",
                    }).format(Date.parse(d))}
                  </time>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <a href="https://apps.education.gov.il/mankal/Hodaa.aspx?siduri=362">
        מקור לוח החופשות במשרד החינוך
      </a>
      <ResourceActions
        slug="school-year"
        title="לוח חופשות תשפ״ז"
        available={["download", "print"]}
      />
      <h2 id="universities">לוחות שנה אקדמיים לפי מוסד</h2>
      <p>
        לכל אוניברסיטה מועדי סמסטר, חופשות ותקופות בחינות משלה. מועד הבחינה
        בקורס נקבע גם לפי הפקולטה. בחרו מוסד ועיינו בלוח תשפ״ז המעודכן אצלו.
      </p>
      <form action="/calendars">
        <label>
          בחירת מוסד{" "}
          <select name="institution" defaultValue={institution || ""}>
            <option value="">כל המוסדות</option>
            {institutions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>{" "}
        <button>הצגת מועדים</button>
      </form>
      {periods.map((p) => (
        <p key={p.id}>
          {institutions.find((u) => u.id === p.institution)?.name} · {p.kind} ·{" "}
          {p.title} · {p.startsOn} – {p.endsOn} ·{" "}
          <a href={p.source}>מקור רשמי</a> · עודכן{" "}
          {p.updatedAt.toISOString().slice(0, 10)}
        </p>
      ))}
      <ul>
        <li>
          <a href="https://www.tau.ac.il/calendar?tab=1">
            אוניברסיטת תל אביב · לוח שנת הלימודים
          </a>
        </li>
        <li>
          <a href="https://academic-secretary.huji.ac.il/לוח-שנה-אקדמי">
            האוניברסיטה העברית · הלוח האקדמי
          </a>
        </li>
      </ul>
    </>
  );
}
export function Catalog({
  center,
  q = "",
  band = "",
  subject = "",
  institution,
}: {
  institution?: string;
  center: Center;
  q?: string;
  band?: string;
  subject?: string;
}) {
  if (center === "calendars") return <Calendars institution={institution} />;
  if (center === "games")
    return (
      <div className="resource-grid">
        {guides
          .filter((g) =>
            ["first-grade-app", "sixth-grade-graduation-quiz"].includes(g.slug),
          )
          .map((g) => (
            <Link key={g.slug} href={guidePath(g)}>
              <strong>{g.title}</strong>
              <p>{g.description}</p>
            </Link>
          ))}
      </div>
    );
  const pool = resources.filter(
    (r) => center === "learn" || r.centers.includes(center),
  );
  const filtered = pool.filter(
    (r) =>
      (!band || r.band === band) &&
      (!subject || r.subject === subject) &&
      normalizeSearch(q)
        .split(" ")
        .every((w) =>
          normalizeSearch(
            [r.title, r.subject, r.intro, r.band].join(" "),
          ).includes(w),
        ),
  );
  return (
    <>
      <form className="library-filter" action={"/" + center}>
        <label>
          חיפוש
          <input
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="למשל חציון או רגשות"
          />
        </label>
        <label>
          גיל או שכבה
          <select name="band" defaultValue={band}>
            <option value="">כל הגילים</option>
            {bands
              .filter((b) => pool.some((r) => r.band === b))
              .map((b) => (
                <option key={b}>{b}</option>
              ))}
          </select>
        </label>
        <label>
          מקצוע
          <select name="subject" defaultValue={subject}>
            <option value="">כל המקצועות</option>
            {Array.from(new Set(pool.map((r) => r.subject))).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button>חיפוש</button>
      </form>
      <div className="resource-grid">
        {filtered.map((r) => (
          <Link key={r.slug} href={"/learn/" + r.slug}>
            <small>
              {r.band} · {r.subject}
            </small>
            <strong>{r.title}</strong>
            <p>{r.intro}</p>
          </Link>
        ))}
      </div>
      {!filtered.length && (
        <p>
          לא נמצאו יחידות מתאימות.{" "}
          <Link href={"/" + center}>לכל החומרים בקטגוריה</Link>
        </p>
      )}
    </>
  );
}

import { ToolDirectory } from "./ToolDirectory";
import { calendars } from "@/lib/learning/calendar-collections";
import { instruments } from "@/lib/learning/tool-catalog";
import { puzzleIndex } from "@/lib/learning/puzzle-index";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { grades, matchesLearningBand, normalizeSearch } from "@/lib/learning/search";
import Link from "next/link";
import {
  bands,
  centers,
  allResources,
  type Center,
} from "@/lib/learning/catalog";
import { guides, guidePath } from "@/lib/activity-guides";
import { schoolVacations } from "@/lib/school-vacations";
import { israelDate, toDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import directory from "@/lib/learning/council-directory.json";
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
      <h2>לוחות ייעודיים לפי מוסד ומסגרת</h2>
      <div className="resource-grid">
        {calendars.map((c) => (
          <Link key={c.slug} href={"/calendars/" + c.slug}>
            <strong>{c.title}</strong>
            <p>{c.scope}</p>
          </Link>
        ))}
      </div>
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
      <section aria-labelledby="council-directory">
        <h2 id="council-directory">מוסדות להשכלה גבוהה לפי אזור</h2>
        <p>
          מחפשים מכללה או אוניברסיטה? בחרו אזור ופתחו את הרשומה ברשימת המועצה
          להשכלה גבוהה. מועדי הלימודים מופיעים בנפרד למעלה כאשר יש לנו לוח רשמי
          מאומת.
        </p>
        {Array.from(new Set(directory.map((row) => row.region)))
          .sort()
          .map((region) => (
            <details key={region}>
              <summary>{region}</summary>
              <ul>
                {directory
                  .filter((row) => row.region === region)
                  .map((row) => (
                    <li key={row.id}>
                      <a href={row.source}>{row.name}</a>
                    </li>
                  ))}
              </ul>
            </details>
          ))}
      </section>
    </>
  );
}
export function Catalog({
  center,
  q = "",
  band = "",
  subject = "",
  institution,
  level = "",
}: {
  institution?: string;
  level?: string;
  center: Center;
  q?: string;
  band?: string;
  subject?: string;
}) {
  if (center === "tools") return <ToolDirectory query={q} />;
  if (center === "calculators") {
    const list = instruments.filter((t) =>
      normalizeSearch(t.title + " " + t.description + " " + t.group).includes(
        normalizeSearch(q),
      ),
    );
    return (
      <>
        <form className="library-filter">
          <label>
            חיפוש כלי
            <input id="catalog-search" name="q" defaultValue={q} />
          </label>
          <button>חיפוש</button>
        </form>
        <div className="resource-grid">
          {normalizeSearch("מחשבון ציון משוקלל").includes(
            normalizeSearch(q),
          ) && (
            <Link href="/learn/weighted-grade">
              <small>סטודנטים</small>
              <strong>מחשבון ציון משוקלל</strong>
              <p>חישוב לפי משקל העבודה והמבחן.</p>
            </Link>
          )}
          {list.map((t) => (
            <Link key={t.slug} href={"/tools/" + t.slug}>
              <small>{t.group}</small>
              <strong>{t.title}</strong>
              <p>{t.description}</p>
            </Link>
          ))}
        </div>
        {!list.length && (
          <p>
            לא נמצאו כלים נוספים לחיפוש הזה.{" "}
            <Link href="/calculators">כל המחשבונים</Link>
          </p>
        )}
        <Link href="/worksheets">דפי עבודה ומחוללי תרגול ←</Link>
      </>
    );
  }
  if (center === "calendars") return <Calendars institution={institution} />;
  if (center === "worksheets") {
    const matches = allWorksheets().filter(
      (w) =>
        matchesLearningBand(w.band, band) &&
        (!level || w.level === level) &&
        normalizeSearch(
          [w.title, w.intro, w.method, w.band].join(" "),
        ).includes(normalizeSearch(q)),
    );
    return (
      <>
        <form action="/worksheets" className="library-filter">
          <label>
            חיפוש בדפים
            <input id="catalog-search" name="q" defaultValue={q} />
          </label>
          <label>
            שכבת גיל
            <select name="band" defaultValue={band}>
              <option value="">כל הגילים</option>
              {[...new Set(allWorksheets().map((w) => w.band))].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label>
            קושי
            <select name="level" defaultValue={level}>
              <option value="">כל הרמות</option>
              {["בסיס", "יישום", "העמקה"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <button>הצגת דפים</button>
        </form>
        <div className="resource-grid">
          {matches.map((w) => (
            <Link key={w.slug} href={"/worksheets/" + w.slug}>
              <small>
                {w.band} · {w.level}
              </small>
              <strong>{w.title}</strong>
              <p>{w.intro}</p>
            </Link>
          ))}
        </div>
        {!matches.length && (
          <p>
            לא נמצאו דפים מתאימים. <Link href="/worksheets">איפוס מסננים</Link>
          </p>
        )}
        <Link href="/learn">לכל יחידות הלמידה והתרגול</Link>
      </>
    );
  }
  if (center === "games")
    return (
      <div className="resource-grid">
        {puzzleIndex.map(([slug, title, desc, subject]) => (
          <Link key={slug} href={"/games/" + slug}>
            <small>{subject}</small>
            <strong>{title}</strong>
            <p>{desc}</p>
          </Link>
        ))}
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
  const pool = allResources().filter(
    (r) => center === "learn" || r.centers.includes(center),
  );
  const showHelperExample = center === "ai-helper" && !q && !band && !subject;
  const filtered = pool.filter(
    (r) =>
      matchesLearningBand(r.band, band) &&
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
            id="catalog-search"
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
            {[...new Set([...bands, ...grades, ...pool.map((r) => r.band)])]
              .filter((b) => pool.some((r) => matchesLearningBand(r.band, b)))
              .map((b) => (
                <option key={b} value={b}>{grades.includes(b) ? "כיתה " + b : b}</option>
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
      {center === "parents" && !q && !band && !subject && (
        <section>
          <h2>מה אפשר לנסות בבית השבוע?</h2>
          <div className="resource-grid">
            <Link href="/learn/memory-board-evidence">
              <strong>בגן · משחק זיכרון עם חפצים מהבית</strong>
              <p>
                הניחו שלושה חפצים על מגבת. הילדה בוחרת מה לכסות ואתם מנחשים מה
                השתנה. החליפו תפקידים ובקשו רמז אחד על המקום.
              </p>
            </Link>
            <Link href="/learn/offset-ruler-length">
              <strong>ביסודי · כמה ארוך העיפרון?</strong>
              <p>
                התחילו למדוד בסימון 3 ושוב בסימון 5. השוו את שתי הקריאות ובקשו
                מהילד להראות באצבע את המרווח שמייצג סנטימטר אחד.
              </p>
            </Link>
            <Link href="/learn/cash-calendar-commitments">
              <strong>בחטיבה · מתכננים ערב משחקים</strong>
              <p>
                רשמו על פתקים שלושה דברים שאפשר להכין ומה כבר הוזמן. בחרו יחד מה
                אפשר להוסיף לתכנון בעזרת תקציב דמיוני. את פרטי התקציב המשפחתי
                אפשר להשאיר מחוץ למשחק.
              </p>
            </Link>
          </div>
          <h2>עוד פעילויות לפי גיל ומקצוע</h2>
        </section>
      )}
      {showHelperExample && (
        <section className="resource-preview">
          <h2>נסו להסביר לפני שמבקשים רמז</h2>
          <p>
            מי גדול יותר, 0.7 או 0.68? נסו לכתוב את שני המספרים במאיות. אם
            נתקעתם במעבר מעשיריות למאיות, בקשו הסבר על הדוגמה הזאת.
          </p>
          <ResourceActions
            slug="decimal-comparison"
            title="השוואת מספרים עשרוניים לפי ערך המקום"
            available={["ai"]}
          />
          <p>
            אחרי ההסבר, בדקו בעצמכם אם אותה שיטה עובדת עבור 0.6 ו־0.57.{" "}
            <Link href="/learn/decimal-comparison">
              לדוגמה הפתורה ולדף התרגול
            </Link>
          </p>
        </section>
      )}
      {showHelperExample && <h2>דוגמאות נוספות שאפשר לברר עם העוזר</h2>}
      <div className="resource-grid">
        {(showHelperExample
          ? filtered.filter((r) =>
              [
                "fair-share",
                "axis-baseline",
                "hebrew-construct",
                "linear-equations",
                "citation-paraphrase",
                "row-combination",
              ].includes(r.slug),
            )
          : filtered
        ).map((r) => (
          <Link key={r.slug} href={"/learn/" + r.slug}>
            <small>
              {r.band} · {r.subject}
            </small>
            <strong>{r.title}</strong>
            {(center !== "parents" || q || band || subject) && <p>{r.intro}</p>}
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

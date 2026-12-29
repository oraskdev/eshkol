import { isolateMath } from "@/lib/learning/math-direction";
import { CalendarText } from "@/components/learning/CalendarText";
import { notFound } from "next/navigation";
import { resultPage } from "@/lib/learning/result-pages";
import { MoreItems } from "./MoreItems";
import { ResultPages } from "./ResultPages";
import { ToolDirectory } from "./ToolDirectory";
import { calendars, findCalendarPeriods, validCalendarDay } from "@/lib/learning/calendar-collections";
import { instruments } from "@/lib/learning/tool-catalog";
import { publicGames } from "@/lib/learning/public-games";
import { WorksheetFinder } from "./WorksheetFinder";
import { grades, matchesLearningBand, normalizeSearch } from "@/lib/learning/search";
import Link from "next/link";
import {
  bands,
  centers,
  allResources,
  type Center,
} from "@/lib/learning/catalog";
import { schoolVacations } from "@/lib/school-vacations";
import { israelDate, toDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import directory from "@/lib/learning/council-directory.json";
import { institutions } from "@/lib/learning/academic";
import { ResourceActions } from "./ResourceActions";
import { getT } from "@/lib/i18n/server";
import { bandLabel, gradeLabel } from "@/lib/i18n/grades";
import { arrowOf, localePath, DATE_LOCALE, NUMBER_LOCALE, type Locale } from "@/lib/i18n/config";

type T = ((he: string) => string) & { locale: Locale };
/** Hebrew counts stay plain; Arabic uses Western digits. */
export function formatNumber(n: number, locale: Locale) {
  if (locale === "he") return String(n);
  return new Intl.NumberFormat(NUMBER_LOCALE[locale]).format(n);
}
/**
 * An age band or grade in the reader's language. Hebrew is shown as stored; `heGrade`
 * keeps the Hebrew grade prefix of the filter menus for bare grade letters.
 */
export function bandName(b: string, t: T, heGrade = false) {
  if (t.locale === "he") return heGrade && grades.includes(b) ? "כיתה " + b : b;
  const label = bandLabel(b, t.locale);
  if (label !== b) return label;
  const g = b.replace(/[׳״]/g, "");
  return grades.includes(g) ? gradeLabel(g, t.locale) : t(b);
}
export async function Calendars({ institution, q, on, through }: { institution?: string; q: string; on: string; through: string }) {
  const t = await getT();
  const { results, invalidDate } = findCalendarPeriods(calendars, q, on, through);
  const selection = on && !invalidDate ? "?" + new URLSearchParams(through ? { on, through } : { on }) + "#calendar-outlook" : "";
  const filtered = Boolean(q.trim() || on || through);
  const calendarPath = localePath(t.locale, "/calendars");
  const directoryPath = calendarPath + (institution ? "?" + new URLSearchParams({ institution }) : "") + "#calendar-directory";
  const formatter = new Intl.DateTimeFormat(DATE_LOCALE[t.locale], { dateStyle: "medium", timeZone: "UTC" });
  const periods = await prisma.academicPeriod.findMany({
    where: institution ? { institution } : undefined,
    orderBy: { startsOn: "asc" },
  });
  const today = toDateInput(israelDate()),
    next = schoolVacations.find((v) => v.end >= today);
  const calendarGrid = (rows: typeof results) => (
    <div className="resource-grid">
      {rows.map(({ calendar: c, periods: matches }) => (
        <Link key={c.slug} href={localePath(t.locale, "/calendars/" + c.slug) + selection} prefetch={false}>
          <strong><CalendarText>{c.title}</CalendarText></strong>
          <p><CalendarText>{c.scope}</CalendarText></p>
          {matches.length > 0 && <ul>{matches.map(([name, start, end]) => (
            <li key={name + start + end}>{name} · <time dateTime={start}>{formatter.format(Date.parse(start))}</time>
              {end !== start && <> – <time dateTime={end}>{formatter.format(Date.parse(end))}</time></>}
            </li>
          ))}</ul>}
        </Link>
      ))}
    </div>
  );
  // Dates that are all behind us go last, and institutions abroad get a shelf of their own.
  const over = (c: (typeof calendars)[number]) => c.dates.every(([, , end]) => end < today);
  const abroad = (c: (typeof calendars)[number]) => !new URL(c.source).hostname.endsWith(".il");
  const shelves: [string, typeof results][] = [
    ["לוחות בישראל", results.filter(({ calendar: c }) => !over(c) && !abroad(c))],
    ["לימודים בחו״ל ולוחות בין־לאומיים", results.filter(({ calendar: c }) => !over(c) && abroad(c))],
    ["מועדים שכבר חלפו", results.filter(({ calendar: c }) => over(c))],
  ];
  return (
    <>
      <a href="#calendar-directory">{t("לוחות ייעודיים לפי מוסד ומסגרת")}</a>
      <h2 id="schools">{t("חופשות בית הספר · תשפ״ז")}</h2>
      {next && (
        <p>
          {next.start <= today
            ? t("עכשיו בחופשת {name}").replace("{name}", t(next.name))
            : t("עוד {n} ימים עד {name}")
                .replace(
                  "{n}",
                  formatNumber(
                    Math.round((Date.parse(next.start) - Date.parse(today)) / 864e5),
                    t.locale,
                  ),
                )
                .replace("{name}", t(next.name))}
        </p>
      )}
      <table>
        <caption>{t("תאריכי התחלה, סיום וחזרה ללימודים בלוח היסודי")}</caption>
        <thead>
          <tr>
            {["חופשה", "מתחילה", "מסתיימת", "חזרה"].map((v) => (
              <th key={v}>{t(v)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {schoolVacations.map((v) => (
            <tr key={v.start}>
              <th>{t(v.name)}</th>
              {[v.start, v.end, v.back].map((d, i) => (
                <td key={i}>
                  <time dateTime={d}>
                    {new Intl.DateTimeFormat(DATE_LOCALE[t.locale], {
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
        {t("מקור לוח החופשות במשרד החינוך")}
      </a>
      <ResourceActions
        slug="school-year"
        title={t("לוח חופשות תשפ״ז")}
        available={["download", "print"]}
      />
      <h2 id="calendar-directory">{t("לוחות ייעודיים לפי מוסד ומסגרת")}</h2>
      <form key={JSON.stringify([q, on, through])} className="calendar-search" action={calendarPath + "#calendar-directory"} role="search" aria-labelledby="calendar-directory">
        {institution && <input type="hidden" name="institution" value={institution} />}
        <label>{t("שם מוסד או מועד")}<input name="q" type="search" maxLength={100} defaultValue={q} /></label>
        <label>{t("מועדים החלים בתאריך")}<input name="on" type="date" defaultValue={validCalendarDay(on) ? on : ""} /></label>
        <label>{t("עד תאריך (לא חובה)")}<input name="through" type="date" defaultValue={validCalendarDay(through) ? through : ""} /></label>
        <button type="submit">{t("חיפוש")}</button>
        {filtered && <Link href={directoryPath}>{t("ניקוי החיפוש")}</Link>}
      </form>
      {invalidDate ? <p role="alert">{through ? t("בחרו תאריכים תקינים. תאריך הסיום צריך לחול ביום ההתחלה או אחריו.") : t("יש לבחור תאריך תקין.")}</p> : filtered && (
        <p role="status">{results.length ? t("לוחות שנמצאו: {n}").replace("{n}", formatNumber(results.length, t.locale)) : t("לא נמצאו לוחות מתאימים. נסו תאריך אחר או חיפוש קצר יותר.")}</p>
      )}
      {filtered ? calendarGrid(results) : shelves.map(([name, own], i) => own.length > 0 && (
        <section key={name}>
          <h3>{t(name)}</h3>
          {i === 0 && calendarGrid(own.slice(0, 12))}
          <MoreItems count={i === 0 ? own.length - 12 : own.length}>{calendarGrid(i === 0 ? own.slice(12) : own)}</MoreItems>
        </section>
      ))}
      <h2 id="universities">{t("לוחות שנה אקדמיים לפי מוסד")}</h2>
      <p>
        {t(
          "לכל אוניברסיטה מועדי סמסטר, חופשות ותקופות בחינות משלה. מועד הבחינה בקורס נקבע גם לפי הפקולטה. בחרו מוסד ועיינו בלוח תשפ״ז המעודכן אצלו.",
        )}
      </p>
      <form action={calendarPath + "#universities"}>
        {q && <input type="hidden" name="q" value={q} />}
        {on && <input type="hidden" name="on" value={on} />}
        {through && <input type="hidden" name="through" value={through} />}
        <label>
          {t("בחירת מוסד")}{" "}
          <select name="institution" defaultValue={institution || ""}>
            <option value="">{t("כל המוסדות")}</option>
            {institutions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>{" "}
        <button>{t("הצגת מועדים")}</button>
      </form>
      {periods.map((p) => (
        <p key={p.id}>
          {institutions.find((u) => u.id === p.institution)?.name} · {p.kind} ·{" "}
          {p.title} · {p.startsOn} – {p.endsOn} ·{" "}
          <a href={p.source}>{t("מקור רשמי")}</a> · {t("עודכן")}{" "}
          {p.updatedAt.toISOString().slice(0, 10)}
        </p>
      ))}
      <ul>
        <li>
          <a href="https://www.tau.ac.il/calendar?tab=1">
            {t("אוניברסיטת תל אביב · לוח שנת הלימודים")}
          </a>
        </li>
        <li>
          <a href="https://academic-secretary.huji.ac.il/לוח-שנה-אקדמי">
            {t("האוניברסיטה העברית · הלוח האקדמי")}
          </a>
        </li>
      </ul>
      <section aria-labelledby="council-directory">
        <h2 id="council-directory">{t("מוסדות להשכלה גבוהה לפי אזור")}</h2>
        <p>
          {t(
            "מחפשים מכללה או אוניברסיטה? בחרו אזור ופתחו את הרשומה ברשימת המועצה להשכלה גבוהה. מועדי הלימודים מופיעים בנפרד למעלה כאשר יש לנו לוח רשמי מאומת.",
          )}
        </p>
        {Array.from(new Set(directory.map((row) => row.region)))
          .sort()
          .map((region) => (
            <details key={region}>
              <summary>{t(region)}</summary>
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
export async function Catalog({
  center,
  page,
  q = "",
  band = "",
  subject = "",
  institution,
  on = "",
  through = "",
  level = "",
}: {
  page?: string;
  institution?: string;
  on?: string;
  through?: string;
  level?: string;
  center: Center;
  q?: string;
  band?: string;
  subject?: string;
}) {
  if (center === "tools") return <ToolDirectory query={q} />;
  const t = await getT();
  const arrow = arrowOf(t.locale);
  if (center === "calculators") {
    const list = instruments.filter((tool) =>
      normalizeSearch(tool.title + " " + tool.description + " " + tool.group).includes(
        normalizeSearch(q),
      ),
    );
    const card = (tool: (typeof instruments)[number]) => (
      <Link key={tool.slug} href={"/tools/" + tool.slug} prefetch={false}>
        <small>{t(tool.group)}</small>
        <strong>{isolateMath(tool.title)}</strong>
        <p>{isolateMath(tool.description)}</p>
      </Link>
    );
    // Without a search the calculators are shelved by subject, biggest shelf first.
    const groups = [...new Set(list.map((tool) => tool.group))].sort((a, b) =>
      list.filter((tool) => tool.group === b).length - list.filter((tool) => tool.group === a).length);
    return (
      <>
        <form className="library-filter">
          <label>
            {t("חיפוש כלי")}
            <input id="catalog-search" name="q" defaultValue={q} />
          </label>
          <button>{t("חיפוש")}</button>
        </form>
        <div className="resource-grid">
          {normalizeSearch("מחשבון ציון משוקלל").includes(
            normalizeSearch(q),
          ) && (
            <Link href="/learn/weighted-grade">
              <small>{t("סטודנטים")}</small>
              <strong>{t("מחשבון ציון משוקלל")}</strong>
              <p>{t("חישוב לפי משקל העבודה והמבחן.")}</p>
            </Link>
          )}
          {q && list.map(card)}
        </div>
        {!q && <div className="shelves">{groups.map((group) => {
          const own = list.filter((tool) => tool.group === group);
          return (
            <MoreItems key={group} count={own.length} title={t(group)}>
              <div className="resource-grid">{own.map(card)}</div>
            </MoreItems>
          );
        })}</div>}
        {!list.length && (
          <p>
            {t("לא נמצאו כלים נוספים לחיפוש הזה.")}{" "}
            <Link href="/calculators">{t("כל המחשבונים")}</Link>
          </p>
        )}
        <Link href="/worksheets">
          {t("דפי עבודה ומחוללי תרגול")} {arrow}
        </Link>
      </>
    );
  }
  if (center === "calendars") return <Calendars institution={institution} q={q} on={on} through={through} />;
  if (center === "worksheets") return <WorksheetFinder page={page} selection={{band, subject, level, q}} />;
  if (center === "games") return <GameIndex />;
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
  const rows = showHelperExample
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
    : filtered;
  const { current, pages, items } = resultPage(rows, page);
  if (current > pages) notFound();
  const pager = <ResultPages path={"/" + center} filters={{ q, band, subject }} current={current} pages={pages} />;
  return (
    <>
      <form className="library-filter" action={"/" + center}>
        <label>
          {t("חיפוש")}
          <input
            id="catalog-search"
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder={t("למשל חציון או רגשות")}
          />
        </label>
        <label>
          {t("גיל או שכבה")}
          <select name="band" defaultValue={band}>
            <option value="">{t("כל הגילים")}</option>
            {[...new Set([...bands, ...grades, ...pool.map((r) => r.band)])]
              .filter((b) => pool.some((r) => matchesLearningBand(r.band, b)))
              .map((b) => (
                <option key={b} value={b}>{bandName(b, t, true)}</option>
              ))}
          </select>
        </label>
        <label>
          {t("מקצוע")}
          <select name="subject" defaultValue={subject}>
            <option value="">{t("כל המקצועות")}</option>
            {Array.from(new Set(pool.map((r) => r.subject))).map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
        </label>
        <button>{t("חיפוש")}</button>
      </form>
      {center === "parents" && !q && !band && !subject && (
        <section>
          <h2>{t("מה אפשר לנסות בבית השבוע?")}</h2>
          <div className="resource-grid">
            <Link href="/learn/memory-board-evidence">
              <strong>{t("בגן · משחק זיכרון עם חפצים מהבית")}</strong>
              <p>
                {t(
                  "הניחו שלושה חפצים על מגבת. הילדה בוחרת מה לכסות ואתם מנחשים מה השתנה. החליפו תפקידים ובקשו רמז אחד על המקום.",
                )}
              </p>
            </Link>
            <Link href="/learn/offset-ruler-length">
              <strong>{t("ביסודי · כמה ארוך העיפרון?")}</strong>
              <p>
                {t(
                  "התחילו למדוד בסימון 3 ושוב בסימון 5. השוו את שתי הקריאות ובקשו מהילד להראות באצבע את המרווח שמייצג סנטימטר אחד.",
                )}
              </p>
            </Link>
            <Link href="/learn/cash-calendar-commitments">
              <strong>{t("בחטיבה · מתכננים ערב משחקים")}</strong>
              <p>
                {t(
                  "רשמו על פתקים שלושה דברים שאפשר להכין ומה כבר הוזמן. בחרו יחד מה אפשר להוסיף לתכנון בעזרת תקציב דמיוני. את פרטי התקציב המשפחתי אפשר להשאיר מחוץ למשחק.",
                )}
              </p>
            </Link>
          </div>
          <h2>{t("עוד פעילויות לפי גיל ומקצוע")}</h2>
        </section>
      )}
      {showHelperExample && (
        <section className="resource-preview">
          <h2>{t("נסו להסביר לפני שמבקשים רמז")}</h2>
          <p>
            {t(
              "מי גדול יותר, 0.7 או 0.68? נסו לכתוב את שני המספרים במאיות. אם נתקעתם במעבר מעשיריות למאיות, בקשו הסבר על הדוגמה הזאת.",
            )}
          </p>
          <ResourceActions
            slug="decimal-comparison"
            title={t("השוואת מספרים עשרוניים לפי ערך המקום")}
            available={["ai"]}
          />
          <p>
            {t("אחרי ההסבר, בדקו בעצמכם אם אותה שיטה עובדת עבור 0.6 ו־0.57.")}{" "}
            <Link href="/learn/decimal-comparison">
              {t("לדוגמה הפתורה ולדף התרגול")}
            </Link>
          </p>
        </section>
      )}
      {showHelperExample && <h2>{t("דוגמאות נוספות שאפשר לברר עם העוזר")}</h2>}
      <div id="results">{pager}</div>
      <div className="resource-grid">
        {items.map((r) => (
          <Link key={r.slug} href={"/learn/" + r.slug}>
            <small>
              {bandName(r.band, t)} · {t(r.subject)}
            </small>
            <strong>{isolateMath(r.title)}</strong>
            {(center !== "parents" || q || band || subject) && <p>{isolateMath(r.intro)}</p>}
          </Link>
        ))}
      </div>
      {pager}
      {!filtered.length && (
        <p>
          {t("לא נמצאו יחידות מתאימות.")}{" "}
          <Link href={"/" + center}>{t("לכל החומרים בקטגוריה")}</Link>
        </p>
      )}
    </>
  );
}
/** The /games list with a picture of every game. Topic labels follow the reader's language, game titles stay as written. */
async function GameIndex() {
  const t = await getT();
  return (
    <div className="resource-grid game-grid">
      {publicGames.map(({ href, title, description, subject }, i) => (
        <Link key={href} href={href}>
          <img src={"/game-shots/" + href.split("/").pop() + ".webp"} width="480" height="300" alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
          <small>{t(subject ?? "פעילות לכיתה")}</small>
          <strong dir="auto">{title}</strong>
          <p dir="auto">{description}</p>
          <span className="game-go">{t("לשחק")} {arrowOf(t.locale)}</span>
        </Link>
      ))}
    </div>
  );
}

import { editionInspections, newsInspections } from "@/lib/growth/news-inspections";
import { currentSubmissions } from "./GradeSubmissions";
import { newsReceipts } from "@/lib/growth/news-catalog-receipts";
import { editionStreak, newsEditionReport, weeklyActivityDays, weeklyActivityPriority, weeklyActivitySkills, weeklyActivitySources } from "@/lib/growth/news-edition-report";
import { LOCALES, LOCALE_NAMES, localePath } from "@/lib/i18n/config";
import { dailyNewsTarget, publicationPace } from "@/lib/growth/news-day";
import { prisma } from "@/lib/db";
import { heldNewsBySource, newsWindow, prefix, topicalNewsCounts } from "@/lib/growth/news-window";
import { evidenceRows, topicalHoldRows } from "@/lib/growth/news-review";

async function currentCandidates(now: Date) {
  const window = newsWindow(now);
  const records = await prisma.newsRecord.findMany({
    ...window, select: { key: true, title: true, source: true },
  });
  const attempts = records.length ? await prisma.editorialOpportunity.findMany({
    where: {cluster: "institution-news", key: {in: records.map(r=>prefix+r.key)}},
    select: {key: true, state: true, reason: true},
  }) : [];
  const jobs = new Map(attempts.map(a => [a.key, a]));
  return {
    scanned: records.length,
    atLimit: records.length === window.take,
    counts: topicalNewsCounts(records, jobs),
    bySource: heldNewsBySource(records, jobs),
  };
}

function PublishedNews({ pace }: { pace: ReturnType<typeof publicationPace> | null }) {
  if (!pace) return <p role="status">נתוני הפרסום להיום ולשבעת הימים הקודמים אינם זמינים כרגע.</p>;
  const { today, completed, met, shortfall } = pace;
  return <>
    <p>היום משעה 00:00 לפי שעון ישראל פורסמו {today.count} כתבות מתוך יעד של {dailyNewsTarget}. נותרו {Math.max(0, dailyNewsTarget - today.count)} ליעד.</p>
    <details>
      <summary>בשבעת הימים המלאים האחרונים הושג היעד היומי ב־{met} מתוך 7 ימים</summary>
      <p>בסך הכול חסרו {shortfall} כתבות ליעדים היומיים. כתבות מעבר ליעד ביום אחד אינן מקזזות חוסרים ביום אחר.</p>
      <ul className="growth-bars" aria-label="כתבות חדשות שפורסמו לפי יום בישראל">
        {completed.map(({ date, count }) => <li key={date}>
          <div>
            <time dateTime={date} dir="ltr">{date.split("-").reverse().join("/")}</time>
            <span>פורסמו {count} · {count >= dailyNewsTarget ? "היעד הושג" : "פער של " + (dailyNewsTarget - count)}</span>
          </div>
          <div aria-hidden="true" className="growth-bar">
            <i style={{width: Math.min(100, 100 * count / dailyNewsTarget) + "%"}} />
          </div>
        </li>)}
      </ul>
      <p className="growth-muted">נספרות כתבות חדשות שעדיין מפורסמות באתר לפי מועד הפרסום. טיוטות וכתבות מתוזמנות אינן נספרות.</p>
    </details>
  </>;
}

type EditionReport = Awaited<ReturnType<typeof newsEditionReport>>;

export function RecentEditions({ data }: { data: EditionReport["recent"] | null }) {
  if (!data) return <p role="status">נתוני מפת החדשות ל־48 שעות אינם זמינים כרגע.</p>;
  const when = data.next && new Intl.DateTimeFormat("he-IL", {
    timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "medium",
  }).format(new Date(data.next));
  return <details className="daily-editions" id="recent-news-window">
    <summary>מפת החדשות ל־48 שעות · {data.stories} כתבות · {data.editions} מהדורות</summary>
    <p>החישוב לפי זמן הפרסום המקורי והתרגומים שתואמים כעת למקור. הופעה במפה אינה אישור לאינדוקס בגוגל.</p>
    {data.limited && <p>הספירה מוגבלת למהדורות שנכנסות במפה.</p>}
    {data.next && <p>מועד היציאה הקרוב לפי שעון ישראל · <time dir="ltr" dateTime={data.next}>{when}</time></p>}
    <p>מהדורה נספרת עם פעילות אם ארכיון החדשות מקשר ממנה לתרגול מאומת. הספירה מודדת זמינות לקוראים, ללא מעקב אחר תלמידים. כשהכתבה יוצאת מהמפה היא עדיין זמינה בארכיון.</p>
    <ul className="growth-bars">{data.languages.map(({ locale, count, expiring, withActivity, expiringWithActivity }) =>
      <li key={locale}><div>
        <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi>
        <span>במפה {count} · עם פעילות {withActivity}
          {data.next && <><br />יוצאות במועד הקרוב {expiring} · מתוכן עם פעילות {expiringWithActivity}</>}
        </span>
      </div></li>)}</ul>
    <details id="recent-activity-skills">
      <summary>מיומנויות בתרגול · {data.skills.filter(skill => skill.stories > 0).length} מתוך {data.skills.length}</summary>
      <p>כל כתבה עם תרגול מאומת נספרת פעם אחת, גם אם יש לה ארבע מהדורות. התחזית מתייחסת רק לכתבות שכבר במפה. הפעילויות יישארו זמינות בארכיון.</p>
      <ul>{data.skills.map(skill =>
        <li key={skill.label}>
          <strong>{skill.label}</strong>{" · "}
          {skill.stories === 0 ? "אין כרגע תרגול במפה" : <>
            כעת {skill.stories} · ייצאו במועד הקרוב {skill.expiring} · יישארו {skill.remaining}
            {skill.remaining === 0 && <strong> · כל התרגולים בתחום יצאו מהמפה</strong>}
          </>}
        </li>
      )}</ul>
    </details>
    {data.editionHolds.length > 0 && <details id="recent-edition-holds">
      <summary>מהדורות לטיפול לפני הוספת תרגול · {data.editionHolds.length} כתבות</summary>
      <p>פתחו את המקור בעברית ובדקו אילו שפות חסרות. המועד מציין מתי הכתבה תצא ממפת החדשות גם אם עודכנה בינתיים.</p>
      <ol>{data.editionHolds.map(item =>
        <li key={item.href}>
          <a href={item.href} hrefLang="he">{item.title}</a>
          <br />{item.needsReview ? "בדקו מחדש את התרגומים מול המקור המעודכן" : "השלימו תרגומים"}
          {" · "}{item.missing.map(locale => LOCALE_NAMES[locale]).join(" · ")}
          <br />יציאה מהמפה לפי שעון ישראל{" "}
          <time dir="ltr" dateTime={item.expires}>{new Date(item.expires).toLocaleString("he-IL", {
            timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short",
          })}</time>
        </li>)}</ol>
    </details>}
    <details id="activity-sources">
      <summary>פערי תרגול לפי מקור במפת החדשות · {data.candidates.length} כתבות בארבע שפות ללא תרגול</summary>
      <p>כל כתבה נספרת פעם אחת לפי אתר המקור שאומת. בראש הרשימה מקורות עם יותר כתבות בארבע שפות ללא תרגול מקושר. השלימו תחילה מהדורות שחסרות או דורשות בדיקה.</p>
      {data.bySource.length === 0 ? <p>אין כתבות במפה כעת.</p> :
        <ul>{data.bySource.map(({ host, reviewed, ready, held }) =>
          <li key={host ?? "unmatched"}>
            <strong>{host ? <bdi dir="ltr">{host}</bdi> : "ללא התאמה למקור מאומת"}</strong>
            <br />בארבע שפות ללא תרגול {ready} · עם תרגול {reviewed} · בהמתנה לבדיקת מהדורות {held}
          </li>
        )}</ul>}
      {data.candidates.length > 0 && <a href="#activity-candidates">לרשימת הכתבות לפי מועד היציאה מהמפה</a>}
    </details>
    {data.sourceDeadlines.length > 0 && <details id="activity-deadlines">
      <summary>איזו כתבה תצא ראשונה ממפת החדשות בכל מקור?</summary>
      <p>לכל מקור מאומת מוצגת הכתבה הקרובה ביותר ליציאה מבין הכתבות בארבע שפות שעדיין אין להן תרגול מקושר. השעות לפי שעון ישראל. הכתבות יישארו בארכיון.</p>
      <ol>{data.sourceDeadlines.map(({ host, next, dueSoon }) =>
        <li key={host}>
          <strong><bdi dir="ltr">{host}</bdi></strong>{" · "}
          <time dateTime={next.expires} dir="ltr">{new Date(next.expires).toLocaleString("he-IL", {
            timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short",
          })}</time>
          <br /><a lang="he" href={next.href}>{next.title}</a>
          <br />כתבות ללא תרגול שיצאו ממקור זה בשש השעות הקרובות · {dueSoon}
        </li>
      )}</ol>
    </details>}
    <details id="activity-candidates">
      <summary>כתבות בארבע שפות ללא תרגול מקושר · {data.candidates.length} · מתוכן יצאו ממפת החדשות בשש השעות הקרובות {data.dueSoon}</summary>
      <p>כל כתבה נספרת פעם אחת. הראשונות ברשימה יצאו ראשונות ממפת החדשות. לפני הכנת תרגול בדקו את המקור ואת התאמתו לגיל הלומדים.</p>
      <p>כתבות ללא תרגול מקושר שממתינות להשלמת מהדורות או לבדיקה חוזרת · {data.awaitingEditions}</p>
      {data.candidates.length > 0 && <ol>{data.candidates.map(item =>
        <li key={item.href}>
          {item.withinSixHours && <strong>עד שש שעות במפת החדשות · </strong>}
          <a href={item.href} lang="he">{item.title}</a>{" · "}
          <time dir="ltr" dateTime={item.expires}>{new Date(item.expires).toLocaleString("he-IL", {
            timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short",
          })}</time>
        </li>)}</ol>}
    </details>
    <a href="/sitemaps/recent-news.xml">בדיקת מפת החדשות הציבורית</a>
    {[
      { label: "פעילויות במהדורות שיוצאות מהמפה במועד הקרוב", links: data.leavingActivities },
      { label: "פעילויות במהדורות שיוצאות מהמפה במועד מאוחר יותר", links: data.laterActivities },
    ].map(({ label, links }) => links.length > 0 && <details key={label}>
      <summary>{label} · {links.length}</summary>
      <p>פתחו את התרגיל בשפת המהדורה כדי לבדוק אותו לפני השיתוף. הקישור יישאר זמין גם לאחר היציאה מהמפה.</p>
      <ul>{links.map(link =>
        <li key={link.href}>
          <bdi lang={link.locale}>{LOCALE_NAMES[link.locale]}</bdi>{" · "}
          <a href={link.href} hrefLang={link.locale} lang={link.locale} dir="auto">{link.title}</a>
        </li>)}</ul>
    </details>)}
  </details>;
}

function EditionGaps({ gaps }: Pick<EditionReport, "gaps">) {
  if (!gaps.length) return null;
  const reviews = gaps.filter(gap => gap.needsReview).length;
  return <>
      <h4>תרגומים שדורשים השלמה או בדיקה לאחר תיקון</h4>
      <p>כתבות עם תרגומים שנדרש לבדוק מול הנוסח הנוכחי {reviews} · כתבות ללא רשומת תרגום {gaps.length - reviews}</p>
      <ul>{gaps.map(({ slug, title, missing, needsReview }) => <li key={slug}>
        <strong>{needsReview ? "בדיקת התאמה למקור" : "תרגום ראשון"}</strong>{" "}
        <a href={"/news/" + encodeURIComponent(slug)}><bdi>{title}</bdi></a>
        <span className="missing-editions">חסרים תרגומים לשפות {missing.map((locale, i) => <span key={locale}>
          {i > 0 && " · "}<bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi>
        </span>)}</span>
      </li>)}</ul>
  </>;
}

export function SourceWeek({ report }: { report: EditionReport | null }) {
  if (!report) return <p role="status">נתוני המקורות לשבעת הימים המלאים אינם זמינים כרגע.</p>;
  const days = report.previous.slice().reverse();
  const required = days.reduce((sum, day) => sum + day.supporting.required, 0);
  const matched = days.reduce((sum, day) => sum + day.supporting.matched, 0);
  return <details id="news-source-week" className="daily-editions">
    <summary>תיעוד מקור נוסף בשבעת הימים המלאים האחרונים · {required
      ? `נדרשת בדיקה של ${required - matched} מתוך ${required} כתבות`
      : "אין כתבות שדרשו מקור נוסף"}</summary>
    <p>לפי יום הפרסום בישראל, ללא היום הנוכחי. כל כתבה נספרת פעם אחת גם אם יש לה כמה מהדורות.
      התאמה פירושה ששני המקורות נשמרו עם אותו מזהה בדיקה בעת הפרסום. זמינות הקישורים כעת לא נבדקה בדוח זה.</p>
    {required > 0 && <p>תיעוד תואם לשני המקורות נמצא ב־{matched} מתוך {required} כתבות שדרשו מקור נוסף.</p>}
    <ul>{days.map(({ date, published, supporting }) => <li key={date}>
      <time dateTime={date} dir="ltr">{date}</time>{" · "}
      {!published ? "לא פורסמו כתבות" : !supporting.required ? "אין כתבות שדרשו מקור נוסף" :
        <>תיעוד תואם ב־{supporting.matched} מתוך {supporting.required}
          {supporting.required > supporting.matched && <strong> · לבדיקה לפני שימוש חוזר {supporting.required - supporting.matched}</strong>}
        </>}
    </li>)}</ul>
    <a href={"/admin/growth/export?report=news-sources&day=" + report.date} download>הורדת סיכום יומי של תיעוד המקורות בקובץ CSV</a>
  </details>;
}

export function ActivityWeek({ days, day }: { days: EditionReport["previous"] | null; day?: string }) {
  if (!days) return <p role="status">נתוני התרגול השבועיים אינם זמינים כרגע.</p>;
  const linked = days.reduce((sum, day) => sum + day.linked, 0);
  const complete = days.reduce((sum, day) => sum + day.complete, 0);
  const held = days.reduce((sum, day) => sum + day.gaps.length, 0);
  const skills = weeklyActivitySkills(days);
  const priority = weeklyActivityPriority(days);
  const coverage = weeklyActivityDays(days);
  const sources = weeklyActivitySources(days);
  return <details id="news-activity-week" className="daily-editions">
    <summary>תרגול בכתבות משבעת הימים המלאים האחרונים · {complete - linked} כתבות מוכנות להוספת תרגול</summary>
    <p>לפי תאריך הפרסום בישראל, ללא היום הנוכחי. כל כתבה נספרת פעם אחת לפי מצבה כעת, גם אחרי שיצאה ממפת החדשות.</p>
    <p>עם תרגול מקושר {linked} מתוך {complete} כתבות בארבע שפות · בהמתנה להשלמת מהדורות או לבדיקתן {held}</p>
    <section aria-labelledby="week-activity-days">
      <h4 id="week-activity-days">כיסוי התרגול לפי ימי פרסום</h4>
      {coverage.ready > 0 ? <p>
        ימים עם כתבות בארבע שפות {coverage.ready} · תרגול לכל הכתבות המוכנות {coverage.full} ·
        תרגול לחלקן {coverage.partial} · ללא תרגול {coverage.uncovered.length}
      </p> : <p>אין עדיין כתבות בארבע שפות בתקופה זו.</p>}
      {coverage.excluded > 0 && <p>ימים ללא כתבה מוכנה בארבע שפות שהוצאו מהחישוב {coverage.excluded}</p>}
      {coverage.uncovered.length > 0 && <>
        <p>בחרו יום להוספת התרגול הראשון שלו, מהישן לחדש.</p>
        <ul>{coverage.uncovered.map(date => <li key={date}>
          <a href={"#activity-gap-" + date}>כתבות ללא תרגול ביום <time dir="ltr" dateTime={date}>{date}</time></a>
        </li>)}</ul>
      </>}
    </section>
    {priority && <p>
      ימי פרסום עם כתבות מוכנות ללא תרגול מקושר {priority.daysWithGaps} מתוך {days.length}.{" "}
      <a href={"#activity-gap-" + priority.date}>
        לפער הגדול ביותר · <bdi>{priority.date}</bdi> · מספר כתבות {priority.count}
      </a>
      {priority.tied > 1 && <> · יש {priority.tied} ימים עם אותו פער. הקישור מוביל למוקדם שבהם.</>}
    </p>}
    {sources.length > 0 && <details id="week-activity-sources">
      <summary>כתבות ללא תרגול לפי מקור · {complete - linked} כתבות בארבע שפות</summary>
      <p>כל כתבה נספרת פעם אחת. ימי הפרסום נספרים בנפרד לכל מקור. המקור מזוהה רק אם הקישור בפרסום תואם למקור שנבדק.</p>
      <p>לכל מקור מוצג מספר הכתבות ללא תרגול מתוך כלל הכתבות שלו שפורסמו בארבע השפות באותו שבוע. ימי הפרסום נספרים רק לכתבות ללא תרגול.</p>
      {day && <p>
        <a href={"/admin/growth/export?report=news-activity-gaps&day=" + day} download>
          הורדת פערי תרגול לפי מקור בקובץ CSV
        </a>
        <br />הקובץ כולל רק מקורות עם פערים ואת התאריך המוקדם ביותר של כתבה ללא תרגול בכל מקור.
        כשאין התאמה למקור שנבדק, השדות של שם המקור, סך הכתבות ומספר הכתבות עם תרגול נשארים ריקים.
      </p>}
      <ul>{sources.map(({ host, stories, dates, articles, complete: total }) => <li key={host ?? "unmatched"}>
        <strong>{host ? <bdi dir="ltr">{host}</bdi> : "ללא התאמה למקור שנבדק"}</strong>
        {" · "}כתבות {stories} · ימי פרסום {dates}
        {total !== null && <p>ללא תרגול מקושר {stories} מתוך {total} · עם תרגול {total - stories}</p>}
        <details>
          <summary>פתיחת כתבות ללא תרגול · <bdi>{host ?? "ללא התאמה למקור שנבדק"}</bdi></summary>
          <ul>{articles.map(({ date, href, title }) => <li key={href}>
            <time dateTime={date} dir="ltr">{date}</time>{" · "}
            <a href={href} hrefLang="he"><bdi>{title}</bdi></a>
          </li>)}</ul>
        </details>
      </li>)}</ul>
    </details>}
    {complete > 0 && <section aria-labelledby="week-skill-coverage">
      <h4 id="week-skill-coverage">מיומנויות בתרגול השבועי · {skills.filter(s => s.stories > 0).length} מתוך {skills.length}</h4>
      <p>רק כתבות עם תרגול מקושר וארבע מהדורות מלאות נכללות כאן. כמה כתבות באותו יום נספרות כתאריך פרסום אחד בכל מיומנות.</p>
      <ul>{skills.map(skill => <li key={skill.label}>
        <strong>{skill.label}</strong>{" · "}
        {skill.stories ? <>כתבות {skill.stories} · ימי פרסום {skill.dates}</> : "ללא תרגול מקושר השבוע"}
        {skill.examples.length > 0 && <details>
          <summary>פתיחת תרגילים במיומנות <bdi>{skill.label}</bdi></summary>
          <ul>{skill.examples.map(example => <li key={example.href}>
            <time dir="ltr" dateTime={example.date}>{example.date}</time>{" · "}
            <a href={example.href} hrefLang="he"><bdi>{example.title}</bdi></a>
            <ul>{example.translations.map(({ locale, title, href }) => (
              <li key={locale}>
                <a href={href} hrefLang={locale} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
                  <bdi>{LOCALE_NAMES[locale]} · {title}</bdi>
                </a>
              </li>
            ))}</ul>
          </li>)}</ul>
        </details>}
      </li>)}</ul>
    </section>}
    <ul>{days.map(day => <li key={day.date}>
      <time dir="ltr" dateTime={day.date}>{day.date}</time>{" · "}
      {day.published === 0 ? "לא פורסמו כתבות" : <>
        עם תרגול {day.linked} · ללא תרגול בארבע שפות {day.unlinked.length} · בהמתנה {day.gaps.length}
        {day.unlinked.length > 0 && <details>
          <summary id={"activity-gap-" + day.date}>
            פתיחת הכתבות ללא תרגול מקושר ליום <bdi>{day.date}</bdi>
          </summary>
          <ul>{day.unlinked.map(item => <li key={item.href}>
            <a href={item.href} hrefLang="he"><bdi>{item.title}</bdi></a>
            {" · "}{item.host ? <bdi dir="ltr">{item.host}</bdi> : "ללא התאמה למקור שנבדק"}
          </li>)}</ul>
        </details>}
      </>}
    </li>)}</ul>
  </details>;
}

export function PreviousEditions({ report }: { report: EditionReport }) {
  const published = report.previous.reduce((sum, day) => sum + day.published, 0);
  const complete = report.previous.reduce((sum, day) => sum + day.complete, 0);
  const { daysMet, missingStories, incompleteStories } = report.completion;
  const reviews = report.previous.flatMap(day => day.gaps).filter(gap => gap.needsReview).length;
  const { current, longest, interruption } = editionStreak(report.previous);
  const quietDays = report.previous.filter(day => day.published === 0).length;
  const partialDays = report.previous.filter(day => day.published > 0 && day.published < dailyNewsTarget).length;
  const quietShortfall = quietDays * dailyNewsTarget;
  const oldestGap = report.previous.filter(day => day.complete < day.published).at(-1);
  // Count work per language, including only stories with a published original.
  const work = report.previous.flatMap(day => day.gaps.map(gap => ({ ...gap, date: day.date })));
  return <details className="daily-editions">
    <summary>שבעת הימים הקודמים · תרגומים להשלמה או לבדיקה {report.outstanding}</summary>
    <h4>היעד היומי בכל ארבע השפות</h4>
    <p>ב־{daysMet} מתוך {report.previous.length} ימים היו לפחות {dailyNewsTarget} כתבות עם כל התרגומים.</p>
    <p>רצף עמידה ביעד עד אתמול, בימים {current} · הרצף הארוך בשבוע הנבדק {longest}</p>
    {interruption && <p>
      הפער האחרון היה ב־<a href={`#news-editions-${interruption.date}`}>
        <time dateTime={interruption.date} dir="ltr">{interruption.date.split("-").reverse().join("/")}</time>
      </a>.
      {" "}להשגת היעד באותו יום חסרו {interruption.originals} כתבות מקור
      {" "}והשלמת תרגומים ל־{interruption.translations} כתבות שפורסמו.
    </p>}
    <p>ליעדי הימים המלאים חסרו {missingStories + incompleteStories} כתבות בארבע שפות.
      {" "}מתוכן {missingStories} לא פורסמו ו־{incompleteStories} פורסמו עם תרגומים חסרים או לא מעודכנים.
      {" "}כל כתבה נספרת פעם אחת גם אם חסר לה יותר מתרגום אחד.</p>
    {missingStories > 0 && <details>
      <summary>מתי נוצר הפער של {missingStories} כתבות מקור?</summary>
      <p>ימים ללא פרסום {quietDays} · חסרו {quietShortfall} כתבות.
        {" "}ימים עם פרסום חלקי {partialDays} · חסרו {missingStories - quietShortfall} כתבות.</p>
      <ul>{report.previous.filter(day => day.published < dailyNewsTarget).map(day =>
        <li key={day.date}>
          <time dateTime={day.date} dir="ltr">{day.date.split("-").reverse().join("/")}</time>
          {" "}· פורסמו {day.published} · חסרו {dailyNewsTarget - day.published}
        </li>
      )}</ul>
      <p className="growth-muted">הפירוט מיועד לתכנון ימי הפרסום הבאים. תרגום כתבה קיימת אינו משנה את מספר כתבות המקור באותו יום.</p>
    </details>}
    <h4>כתבות ייחודיות בשבוע האחרון</h4>
    <p>כתבות שפורסמו {published} · בכל ארבע השפות {complete} · כתבות לבדיקה {published - complete}</p>
    {published > complete && <p>מתוך הכתבות לבדיקה, ב־{reviews} יש תרגומים שלא הותאמו לנוסח הנוכחי. ל־{published - complete - reviews} אין רשומת תרגום. הספירה היא לפי כתבה, גם כשחסרות כמה שפות.</p>}
    <p>ימים ללא פרסום {report.previous.filter(day => !day.published).length}
      {oldestGap && <> · המועד המוקדם ביותר עם תרגומים לבדיקה <time dateTime={oldestGap.date} dir="ltr">{oldestGap.date.split("-").reverse().join("/")}</time></>}
    </p>
    <p>כל שורה מתייחסת ליום הפרסום בישראל. הספירה נבדקת מחדש מול הנוסח העדכני. יום ללא כתבות אינו יוצר פער תרגום.</p>
    <p>
      <a href={"/admin/growth/export?report=news-week&day="+report.date} download>הורדת דוח שבעת הימים המלאים לפי יום ושפה בקובץ CSV</a>
      <br />הקובץ כולל גם ימים ללא פרסום. מספר הכתבות והפער ליעד הכתבות חוזרים בכל שפה. לסיכום שבועי של כתבות יש לבחור שפה אחת בלבד.
    </p>
    <h4>עמידה ביעד לפי שפה</h4>
    <p>הפער ליעד הוא סכום החוסרים היומיים ביחס ל־{dailyNewsTarget} כתבות בכל שפה. הספירה לבדיקה כוללת רק תרגומים חסרים או לא מעודכנים של כתבות קיימות. אין לחבר את שני המספרים.</p>
    <ul className="growth-bars weekly-languages" aria-label="פרסום לפי שפה בשבעת הימים המלאים">
      {report.weekly.map(({ locale, editions, daysMet, missing, shortfall }) => <li key={locale}>
        <div>
          <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi>
          <span>פורסמו {editions} · היעד הושג ב־{daysMet} מתוך {report.previous.length} ימים</span>
        </div>
        <div><span>פער ליעד {shortfall}</span><strong>לבדיקה {missing}</strong></div>
      </li>)}
    </ul>
    {report.outstanding > 0 && <>
      <h4>מאיפה להתחיל את עבודת התרגום?</h4>
      <p>פתחו את יום הפרסום המוקדם ביותר בכל שפה כדי להשוות את התרגום למקור העדכני. כתבה אחת יכולה לדרוש עבודה בכמה שפות.</p>
      <ul aria-label="משימות תרגום לפי שפה">
        {report.weekly.map(({ locale }) => {
          const pending = work.filter(gap => gap.missing.includes(locale));
          const first = pending.at(-1);
          if (!first) return null;
          const review = pending.filter(gap => gap.needsReview).length;
          return <li key={locale}>
            <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi>
            {" · "}לתרגום ראשוני {pending.length - review} · להשוואה לאחר עדכון {review}
            {" · "}<a href={`#news-editions-${first.date}`}>ליום הפרסום המוקדם ביותר <time dateTime={first.date} dir="ltr">{first.date.split("-").reverse().join("/")}</time></a>
          </li>;
        })}
      </ul>
    </>}
    <h4>בדיקה לפי יום פרסום</h4>
    {report.previous.map(day => <details key={day.date}>
      <summary id={`news-editions-${day.date}`}>
        <time dateTime={day.date} dir="ltr">{day.date.split("-").reverse().join("/")}</time>
        {" · "}{day.published ? `בכל השפות ${day.complete} מתוך ${day.published} · לבדיקה ${day.missingCopies} תרגומים` : "אין כתבות שפורסמו"}
      </summary>
      <ul className="growth-bars">
        {day.languages.map(({locale, count}) => <li key={locale}>
          <div><bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi><span>פורסמו {count}</span></div>
        </li>)}
      </ul>
      <EditionGaps gaps={day.gaps} />
    </details>)}
  </details>;
}

export function DailyEditions({ report }: { report: EditionReport | null }) {
  if (!report) return <p role="status">נתוני הפרסום לפי שפה אינם זמינים כרגע.</p>;
  const slots = Math.max(0, dailyNewsTarget - report.published);
  const reviews = report.gaps.reduce((total, gap) => total + (gap.needsReview ? gap.missing.length : 0), 0);
  return <details className="daily-editions">
    <summary>כתבות מהיום בכל ארבע השפות · {report.complete} מתוך {dailyNewsTarget}</summary>
    <h4>מה נותר לפרסם היום?</h4>
    <p>כתבות שפורסמו {report.published} · מקומות פנויים עד לתקרה היומית {slots}</p>
    {report.missingCopies > 0 ? <p>
      תחילה השלימו {report.missingCopies} תרגומים עבור {report.gaps.length} כתבות קיימות.
      {" "}לתרגום ראשון {report.missingCopies - reviews} · לבדיקה לאחר שינוי במקור {reviews}.
      {" "}השלמת תרגום אינה תופסת מקום של כתבה חדשה.
    </p> : report.published > 0 && <p>כל הכתבות שפורסמו היום זמינות בארבע השפות.</p>}
    <p>{slots
      ? "פרסמו רק ידיעות חדשות שעברו אימות מקור ובדיקת כפילויות."
      : "מכסת הכתבות להיום מלאה. אפשר להמשיך בתיקונים ובבדיקת תרגומים."}</p>
    <ul className="growth-bars" aria-label="מהדורות שפורסמו היום לפי שפה">
      {report.languages.map(({ locale, count, remaining }) => {
        const pending = report.gaps.filter(gap => gap.missing.includes(locale));
        const corrections = pending.filter(gap => gap.needsReview).length;
        return <li key={locale}>
          <div>
            <a href={localePath(locale, "/news")} hrefLang={locale}>
              <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi>
            </a>
            <span>פורסמו {count} · {remaining ? "חסרות ליעד " + remaining : "היעד הושג"}</span>
            {pending.length > 0 && <>
              <span>תרגומים להשלמה בכתבות קיימות {pending.length}</span>
              <span>תרגום ראשון {pending.length - corrections} · בדיקה לאחר תיקון {corrections}</span>
            </>}
          </div>
        </li>;
      })}
    </ul>
    <EditionGaps gaps={report.gaps} />
    {report.published > 0 && <section aria-labelledby="daily-news-sources">
      <h4 id="daily-news-sources">מאילו אתרים הגיעו הכתבות היום?</h4>
      <p>לכל כתבה נספר אתר מקור אחד, גם כשיש לה ארבע מהדורות. הספירה לפי שם המתחם של המקור הראשי שתואם לאסמכתה השמורה.</p>
      {report.sources.hosts.length > 0 && <ul className="growth-bars">
        {report.sources.hosts.map(({ host, count }) => <li key={host}>
          <div><bdi dir="ltr">{host}</bdi><span>{count} מתוך {report.published}</span></div>
          <div aria-hidden="true" className="growth-bar"><i style={{width: 100 * count / report.published + "%"}} /></div>
        </li>)}
      </ul>}
      {report.supporting.required > 0 && <div id="supporting-receipts">
        <h5>אסמכתאות נוספות לכתבות היום</h5>
        <p>ב־{report.supporting.matched} מתוך {report.supporting.required} כתבות שדרשו מקור נוסף נשמר תיעוד תואם לשני המקורות בעת הפרסום. הספירה אינה בדיקה חוזרת של האתרים כעת.</p>
        {report.supporting.matched < report.supporting.required &&
          <p>יש לבדוק את תיעוד המקורות של {report.supporting.required - report.supporting.matched} כתבות לפני שימוש חוזר.</p>}
      </div>}
      {report.sources.unmatched > 0 && <p>כתבות ללא התאמה למקור ראשי מאומת · {report.sources.unmatched}</p>}
    </section>}
    <p className="growth-muted">הספירה מבוססת על כתבות שפורסמו היום לפי שעון ישראל ועל תרגומים שתואמים לנוסח הנוכחי. הופעה במנועי חיפוש נבדקת בנפרד.</p>
  </details>;
}

export function CatalogSubmissions({ rows }: { rows: ReturnType<typeof newsReceipts>["catalogs"] | null }) {
  if (!rows) return <p role="status">נתוני המסירה של עמודי החדשות אינם זמינים כרגע.</p>;
  const current = rows.map(row => ({
    ...row,
    stale: row.date && row.ack && row.ack.time < row.date ? row.ack.time : null,
    ack: row.date && row.ack && row.ack.time >= row.date ? row.ack : null,
  }));
  const accepted = current.filter(row => row.ack?.status === 200).length;
  const pending = current.filter(row => row.ack?.status === 202).length;
  return <details className="daily-editions">
    <summary>מסירת עמודי החדשות ל־IndexNow · התקבלו {accepted} מתוך {current.length}</summary>
    <p>ממתינים לאימות מפתח {pending} · ללא אישור עדכני {current.length - accepted - pending}</p>
    <p>אישור שקדם לעדכון {current.filter(row => row.stale).length} · ללא תשובה שמורה לעדכון {current.filter(row => row.date && !row.stale && !row.ack).length} · ללא מועד עדכון {current.filter(row => !row.date).length}</p>
    <p>לכל שפה מוצגת התשובה שהתקבלה עבור תאריך העדכון ורשימת הפעילויות הנוכחית בעמוד החדשות. גם לאחר קבלת הבקשה יש לבדוק בנפרד אם העמוד מופיע בתוצאות החיפוש.</p>
    <ul className="growth-bars weekly-languages">
      {current.map(({locale, path, date, ack, stale}) => <li key={locale}>
        <div>
          <a href={path} hrefLang={locale}><bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi></a>
          {date && <time dateTime={date} dir="ltr">{date}</time>}
        </div>
        <div>{ack ? <>
          <span>{ack.status === 202 ? "התקבל וממתין לאימות המפתח (202)" : "הבקשה התקבלה (200)"}</span>
          <time dateTime={ack.time} dir="ltr">{ack.time.slice(0,16).replace("T"," ")} UTC</time>
        </> : stale ? <>
          <span>האישור השמור התקבל לפני העדכון</span>
          <time dateTime={stale} dir="ltr">{stale.slice(0,16).replace("T"," ")} UTC</time>
        </> : <span>{date ? "אין אישור שמור לעדכון הזה" : "אין תאריך עדכון מאושר"}</span>}</div>
      </li>)}
    </ul>
  </details>;
}

export function ActivitySubmissions({ rows, report }: {
  rows: ReturnType<typeof newsReceipts>["activities"] | null;
  report: EditionReport | null;
}) {
  if (!rows || !report) return <p role="status">נתוני המסירה של הפעילויות אינם זמינים כרגע.</p>;
  const byPath = new Map(rows.map(row => [row.path, row]));
  function period(heading: string, articles: EditionReport["previousArticles"]) {
    let unverified = 0;
    const current = articles.flatMap(article => {
      const row = byPath.get(article.path);
      if (!row) return [];
      if (article.revised !== row.date || article.updated.slice(0, row.date.length) > row.date) {
        unverified++;
        return [];
      }
      // An earlier receipt cannot cover a later correction on the same UTC day.
      const ack = row.ack && row.ack.time >= article.updated && row.ack.time >= row.date ? row.ack : null;
      return [{ ...row, ack, published:article.date, stale:!!row.ack && !ack }];
    });
    const warning = unverified > 0 && <p role="status">
      מהדורות לבדיקה חוזרת · {unverified}. תאריך העדכון אינו תואם לגרסת הפעילות.
      המהדורות האלה אינן נכללות בספירת האישורים.
    </p>;
    if (!current.length) return warning
      ? <div><strong>{heading}</strong>{warning}</div>
      : <p>{heading} · אין מהדורות עם פעילות להשוואה.</p>;
    const accepted = current.filter(row => row.ack?.status === 200).length;
    const pending = current.filter(row => row.ack?.status === 202).length;
    return <details className="daily-editions">
      <summary>{heading} · אישורי IndexNow {accepted} מתוך {current.length}{pending > 0 && <> · ממתינים לאימות {pending}</>}</summary>
      {warning}
      <p>התקבלו {accepted} · ממתינים לאימות מפתח {pending} · ללא אישור עדכני {current.length - accepted - pending}</p>
      <p>תאריך הפרסום לפי שעון ישראל. כל מהדורת שפה נספרת בנפרד. הקבלה אינה מאשרת שהכתבה מופיעה בחיפוש.</p>
      {LOCALES.map(locale => {
        const editions = current.filter(row => row.locale === locale);
        if (!editions.length) return null;
        const confirmed = editions.filter(row => row.ack?.status === 200).length;
        const waiting = editions.filter(row => row.ack?.status === 202).length;
        const outdated = editions.filter(row => row.stale).length;
        const missing = editions.filter(row => !row.ack && !row.stale).length;
        return <details key={locale}>
          <summary>
            <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi> · התקבלו {confirmed} מתוך {editions.length}
            {waiting > 0 && <> · ממתינים לאימות מפתח {waiting}</>}
            {outdated > 0 && <> · אישור קודם לעדכון {outdated}</>}
            {missing > 0 && <> · ללא אישור שמור {missing}</>}
          </summary>
          <ul className="growth-bars weekly-languages">
            {editions.map(({path, anchor, title, ack, published, stale}) => <li key={path}>
              <div><a href={path+"#"+anchor} hrefLang={locale}><bdi lang={locale}>{title}</bdi></a></div>
              <div>פורסם <time dateTime={published} dir="ltr">{published.split("-").reverse().join("/")}</time></div>
              {ack ? <div>
                <span>{ack.status === 202 ? "ממתין לאימות מפתח (202)" : "התקבל (200)"}</span>
                <time dateTime={ack.time} dir="ltr">{ack.time.slice(0,16).replace("T"," ")} UTC</time>
              </div> : <div>{stale ? "האישור קדם לעדכון המהדורה" : "אין אישור שמור"}</div>}
            </li>)}
          </ul>
        </details>;
      })}
    </details>;
  }
  return <>
    {period("פעילויות בכתבות היום", report.articles.map(article => ({...article, date:report.date})))}
    {period("פעילויות בשבעת הימים המלאים הקודמים", report.previousArticles)}
  </>;
}

function InspectionTime({ value }: { value: string }) {
  return <time dateTime={value} dir="ltr">{value.slice(0,16).replace("T"," ")} UTC</time>;
}

export function CatalogInspections({ rows }: { rows: Awaited<ReturnType<typeof newsInspections>> | null }) {
  if (!rows) return <p role="status">לא ניתן לקרוא כעת את בדיקות הכתובות של Google.</p>;
  const current = rows.filter(row => row.result?.group === "current").length;
  const failures = rows.filter(row => row.result?.group === "failed").length;
  const older = rows.filter(row => row.result?.group === "older").length;
  const unknown = rows.filter(row => row.result?.group === "unknown").length;
  return <details className="daily-editions">
    <summary>בדיקת עמודי החדשות ב־Google · תיעוד שמור ל־{rows.filter(r => r.result).length} מתוך {rows.length}</summary>
    <p>בדיקה וסריקה אחרי העדכון ב־{current} מתוך {rows.length} עמודי חדשות.</p>
    <p>נתונים קודמים {older} · סדר זמנים לא ידוע {unknown} · בדיקות שנכשלו {failures} · ללא תיעוד {rows.filter(row => !row.result).length}</p>
    <p>התוצאות מתארות את מצב הכתובת בזמן הבדיקה האחרונה ב־Search Console. גם סריקה ביום העדכון אינה מוכיחה שהנוסח החדש נכלל באינדקס. פתיחת הדוח אינה שולחת בקשת בדיקה.</p>
    <ul className="growth-bars weekly-languages news-inspections">
      {rows.map(({locale, path, date, result}) => <li key={locale}>
        <div>
          <a href={path} hrefLang={locale}><bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi></a>
          {date && <span>עדכון <time dateTime={date} dir="ltr">{date}</time></span>}
        </div>
        {result ? <>
          <div><span>בזמן הבדיקה</span><strong>{result.status}</strong></div>
          <div><span>בדיקה</span><InspectionTime value={result.checked} /></div>
          <div><span>סריקה אחרונה</span>{result.crawl ? <InspectionTime value={result.crawl} /> : <span>אין מועד שמור</span>}</div>
          {result.older && <p><strong>הבדיקה או הסריקה קדמה לעדכון העמוד.</strong></p>}
          {result.group === "current" && <p>הבדיקה והסריקה תואמות למועד העדכון האחרון.</p>}
          {result.group === "unknown" && <p>אין די מידע לקבוע אם הסריקה משקפת את העדכון האחרון.</p>}
          {result.group === "failed" && <p>הבדיקה נכשלה. נתוני סריקה מבדיקה קודמת אינם מוצגים.</p>}
          <p>{result.hint}</p>
        </> : <p>אין בדיקה שמורה לכתובת זו במפת האתר הנוכחית.</p>}
      </li>)}
    </ul>
  </details>;
}

const checkGroups = [
  ["failed", "הבדיקה נכשלה"],
  ["missing", "ללא בדיקה שמורה"],
  ["older", "הבדיקה או הסריקה קדמו לעדכון"],
  ["unknown", "אין די מידע להשוואת הזמנים"],
  ["current", "הבדיקה והסריקה מעודכנות"],
] as const;

function StoryChecks({ rows }: { rows: Awaited<ReturnType<typeof editionInspections>> }) {
  // The language prefix varies. The final public slug identifies the shared story.
  const stories = new Map<string, typeof rows>();
  for (const row of rows) {
    const slug = row.path.slice(row.path.lastIndexOf("/") + 1);
    const group = stories.get(slug) ?? [];
    group.push(row);
    stories.set(slug, group);
  }
  const coverage = Array.from(stories, ([slug, editions]) => {
    const missing = LOCALES.filter(locale => !editions.some(row => row.locale === locale));
    const pending = LOCALES.filter(locale => !missing.includes(locale) &&
      !editions.some(row => row.locale === locale && row.group === "current"));
    const original = editions.find(row => row.locale === "he") ?? editions[0];
    const unconfirmed = editions.filter(row => row.group === "current" && !row.confirmed);
    return { slug, original, missing, pending, unconfirmed };
  });
  const gaps = coverage.filter(row => row.missing.length || row.pending.length);
  const unresolved = coverage.filter(row => row.unconfirmed.length);
  const confirmed = coverage.filter(row => !row.missing.length && !row.pending.length && !row.unconfirmed.length);
  return <>
    <h4>עדכניות הבדיקות לפי כתבה</h4>
    <p>בדיקה וסריקה עדכניות בכל ארבע השפות · <strong>{stories.size - gaps.length} מתוך {stories.size}</strong> כתבות.
      {" "}הספירה מתייחסת למועד הבדיקה והסריקה בלבד. היא אינה מעידה על הכללה באינדקס או על התאמת הכתובת הקנונית.</p>
    <p>אישור הכללה באינדקס בכל ארבע השפות · <strong>{confirmed.length} מתוך {stories.size}</strong> כתבות.
      {" "}נדרשות בדיקה וסריקה עדכניות, תוצאת <bdi>PASS</bdi> וכתובת קנונית תואמת בכל שפה.
      היעדר אישור אינו מוכיח שהעמוד הוסר.</p>
    {gaps.length > 0 && <details>
      <summary>כתבות שדורשות השלמה או בדיקה חוזרת · {gaps.length}</summary>
      <ul>
        {gaps.map(({slug, original, missing, pending}) => <li key={slug}>
          <bdi lang={original.locale}>{original.title}</bdi>
          {missing.length > 0 && <div>חסרה מהדורה · {missing.map(l => LOCALE_NAMES[l]).join(" · ")}</div>}
          {pending.length > 0 && <div>ממתינים לבדיקה ולסריקה עדכניות · {pending.map(l => LOCALE_NAMES[l]).join(" · ")}</div>}
        </li>)}
      </ul>
    </details>}
    {unresolved.length > 0 && <details>
      <summary>בדיקות עדכניות ללא אישור לכתובת המהדורה · {unresolved.length} כתבות</summary>
      <ul>{unresolved.map(({ slug, unconfirmed }) => <li key={slug}>
        {unconfirmed.map(row => <div key={row.path}>
          <bdi lang={row.locale}>{row.title}</bdi>
          {" "}· {LOCALE_NAMES[row.locale]} · {row.canonical === "unknown" ? "בחירת הכתובת אינה ידועה" : row.canonical === "different" ? row.status : "אין תוצאה חיובית מפורשת"}
        </div>)}
      </li>)}</ul>
    </details>}
  </>;
}

export function EditionInspections({ rows, day }: { day?: string; rows: Awaited<ReturnType<typeof editionInspections>> | null }) {
  if (!rows) return <p role="status">נתוני הבדיקות של מהדורות היום אינם זמינים כרגע.</p>;
  if (!rows.length) return <p>עדיין אין מהדורות שפורסמו היום לבדיקה.</p>;
  const different = rows.filter(row => row.canonical === "different");
  const same = rows.filter(row => row.canonical === "same").length;
  return <details className="daily-editions">
    <summary>בדיקות Google לכתבות שפורסמו היום · {rows.filter(r => r.checked).length} מתוך {rows.length} מהדורות עם תיעוד</summary>
    {day && <p>
      <a href={"/admin/growth/export?report=news-editions&day="+day} download>
        הורדת בדיקות המהדורות בקובץ CSV · <bdi>{day}</bdi>
      </a>
      <br />יום הפרסום לפי שעון ישראל. זמני הבדיקה והסריקה בקובץ מוצגים לפי UTC. הקובץ משקף את הנתונים השמורים בעת ההורדה.
      <br />בעמודה <bdi>canonical_choice</bdi> מופיע קוד בלבד.
      {" "}<bdi>same</bdi> מציין את כתובת המהדורה, <bdi>different</bdi> מציין כתובת אחרת
      ו־<bdi>unknown</bdi> מציין שאין נתון זמין. הקוד אינו אישור להכללה באינדקס.
    </p>}
    <StoryChecks rows={rows} />
    <h4>בחירת כתובת קנונית לפי הבדיקה השמורה</h4>
    <p>כתובת המהדורה נבחרה ב־{same} מהדורות. כתובת אחרת נבחרה ב־{different.length} מהדורות.
      {" "}אין נתון על הבחירה ב־{rows.length - same - different.length} מהדורות, כולל בדיקות שנכשלו.</p>
    {different.length > 0 && <p>פתחו את השפות המסומנות ובדקו את הכתובת הקנונית ואת הקישורים בין השפות.
      {" "}אם הבדיקה קדמה לתיקון, יש להשוות גם לבדיקה הבאה לפני שינוי העמוד.</p>}
    <ul aria-label="עדכניות הבדיקות לפי מהדורה">
      {checkGroups.map(([key, label]) => (
        <li key={key}>{label} · <strong>{rows.filter(r => r.group === key).length}</strong></li>
      ))}
    </ul>
    <p>כל מהדורה נספרת פעם אחת. גם בדיקה וסריקה עדכניות אינן אישור להכללה באינדקס. פתחו שפה לבדיקת התוצאה של כל כתבה.</p>
    <p>לכל מהדורה מוצגת תוצאת הבדיקה השמורה במועד המצוין. הספירה כוללת גם בדיקות שנכשלו. בדיקה או סריקה שקדמה לעדכון אינה מעידה על הגרסה הנוכחית. היעדר בדיקה אינו מעיד על היעדר הכתבה מהאינדקס.</p>
    {LOCALES.map(locale => {
      const group = rows.filter(r => r.locale === locale);
      if (!group.length) return null;
      const current = group.filter(row => row.group === "current");
      const aligned = current.filter(row => row.canonical === "same").length;
      const changed = current.filter(row => row.canonical === "different").length;
      const conflicts = group.filter(row => row.canonical === "different").length;
      const byTiming = checkGroups.flatMap(([key, label]) =>
        group.filter(row => row.group === key).map(row => ({ ...row, label }))
      );
      return <details key={locale}>
        <summary>
          <bdi lang={locale}>{LOCALE_NAMES[locale]}</bdi> · בדיקה וסריקה עדכניות {current.length} מתוך {group.length}
          {" "}· ללא בדיקה שמורה {group.filter(row => !row.checked).length} מתוך {group.length}
          {conflicts > 0 && <> · כתובת אחרת נבחרה ב־{conflicts} מהדורות</>}
          {group.some(row => row.group === "failed") && <> · בדיקות שנכשלו {group.filter(row => row.group === "failed").length}</>}
          {group.some(row => row.group === "older") && <> · נתונים מלפני העדכון {group.filter(row => row.group === "older").length}</>}
        </summary>
        {current.length > 0
          ? <p>רק במהדורות עם בדיקה וסריקה עדכניות · כתובת תואמת {aligned} · כתובת שונה {changed} · בחירה לא ידועה {current.length - aligned - changed}</p>
          : <p>אין עדיין בדיקה וסריקה עדכניות בשפה זו. אי אפשר להסיק איזו כתובת נבחרה לגרסה הנוכחית.</p>}
        <ul className="growth-bars weekly-languages news-inspections">
          {byTiming.map(({path, title, status, checked, crawl, timing, updated, revised, label}) => <li key={path}>
            <a href={path} hrefLang={locale}><bdi lang={locale}>{title}</bdi></a>
            <div><span>עדכניות</span><strong>{label}</strong></div>
            <div><span>תוצאה שמורה</span><strong>{status}</strong></div>
            {checked && <>
              <div><span>עדכון המהדורה</span>{revised && revised >= updated.slice(0, 10)
                ? <time dateTime={revised} dir="ltr">{revised}</time> : <InspectionTime value={updated} />}</div>
              <div><span>בדיקה</span><InspectionTime value={checked} /></div>
              {crawl && <div><span>סריקה אחרונה</span><InspectionTime value={crawl} /></div>}
              {timing && <p>{timing}</p>}
            </>}
          </li>)}
        </ul>
      </details>;
    })}
  </details>;
}

export async function NewsWindow() {
  const now = new Date();
  const [inspections, receipts, result, editions] = await Promise.all([
    newsInspections().catch(() => null),
    currentSubmissions(),
    currentCandidates(now).catch(() => null),
    newsEditionReport(now).catch(() => null),
  ]);
  const checks = editions ? await editionInspections(editions).catch(() => null) : null;
  return <section id="news-window" aria-labelledby="news-window-title">
    <h3 id="news-window-title">פרסום חדשות ובדיקת מועמדות</h3>
    <CatalogSubmissions rows={receipts?.catalogs ?? null} />
    <ActivitySubmissions rows={receipts?.activities ?? null} report={editions} />
    <CatalogInspections rows={inspections} />
    <PublishedNews pace={editions?.pace ?? null} />
    <DailyEditions report={editions} />
    <RecentEditions data={editions?.recent ?? null} />
    <SourceWeek report={editions ?? null} />
    <ActivityWeek days={editions?.previous ?? null} day={editions?.date} />
    <EditionInspections rows={checks} day={editions?.date} />
    {editions && <PreviousEditions report={editions} />}
    <h4>אילו ידיעות ממתינות לבדיקה כעת?</h4>
    {result ? <Candidates result={result} /> : <p role="status">נתוני המועמדות לחדשות אינם זמינים כרגע.</p>}
  </section>;
}

function Candidates({ result }: { result: Awaited<ReturnType<typeof currentCandidates>> }) {
  const {scanned,atLimit,counts} = result;
  const holds = topicalHoldRows(counts);
  const checks = evidenceRows(counts);
  return <>
    <p>מתוך {scanned} רשומות לבדיקה משבעת הימים האחרונים, {counts.topical} מתאימות לפי הכותרת וכללי התוכן.
      {atLimit && " הבדיקה מוגבלת ל־250 הרשומות האחרונות."} עדיין נדרשים אימות מקור ובדיקת פרסום.</p>
    {counts.topical > 0 && <>
      <p>טרם נבדקו <b>{counts.topicalUnattempted}</b> · מעוכבות <b>{counts.topicalHeld}</b> · במצב אחר <b>{counts.topicalOtherState}</b></p>
      {counts.topicalHeld === counts.topical &&
        <p>כל הידיעות המתאימות מעוכבות. בדקו את סיבות העיכוב לפני ניסיון נוסף.</p>}
      {holds.length > 0 && <ul className="growth-bars" aria-label="סיבות לעיכוב הידיעות המתאימות">
        {holds.map(r=><li key={r.label}><div><span>{r.label}</span><b>{r.count}</b></div></li>)}
      </ul>}
      {checks.length > 0 && <>
        <h4>איפה נעצר אימות המקור?</h4>
        <p className="growth-muted">פירוט מתוך הידיעות המעוכבות באימות המקור. כל ידיעה נספרת פעם אחת לפי הבדיקה האחרונה.</p>
        <ul className="growth-bars" aria-label="שלב עצירת האימות">
          {checks.map(r=><li key={r.label}><div><span>{r.label}</span><b>{r.count}</b></div></li>)}
        </ul>
      </>}
      {result.bySource.length > 0 && (
        <details id="news-held-sources">
          <summary>ידיעות מעוכבות לפי מקור · מספר מקורות {result.bySource.length}</summary>
          <p>המקורות מסודרים לפי מספר הידיעות המעוכבות. בכל מקור נספרות רק הידיעות המתאימות בחלון הבדיקה הנוכחי.</p>
          <p>פירוט בדיקות האימות מתייחס לאותן ידיעות. אין להוסיף אותו לסך העיכובים.</p>
          <ol>
            {result.bySource.map((source, i) => (
              <li key={i}>
                <h5>{source.label}</h5>
                <p>מעוכבות {source.held} מתוך {source.topical} מתאימות</p>
                <ul aria-label="סיבות לעיכוב במקור">
                  {source.reasons.map(row => <li key={row.label}>{row.label} · {row.count}</li>)}
                </ul>
                {source.checks.length > 0 && <>
                  <strong>פירוט בדיקות האימות</strong>
                  <ul>
                    {source.checks.map(row => <li key={row.label}>{row.label} · {row.count}</li>)}
                  </ul>
                </>}
                {source.exhausted > 0 && <p>לאחר מיצוי הניסיון החוזר יש להשוות בין עדכון המקור לעמוד הידיעה ולבדוק את מועד הפרסום ואת התוכן לפני החלטה מערכתית.</p>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </>}
    <p className="growth-muted">הספירה לפי מועד הידיעה. בפירוט שלהלן מוצגים כלל העיכובים לפי מועד ההחלטה, גם אם הידיעה כבר אינה מועמדת.</p>
  </>;
}

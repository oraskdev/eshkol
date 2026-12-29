import { CommunityActivity } from "@/components/learning/CommunityActivity";
import { communityMaterial } from "@/lib/learning/contributions";
import { allAssignmentTopics } from "@/lib/learning/assignments";
import { GroupPractice } from "@/components/learning/GroupPractice";
import { StudyPlan } from "@/components/learning/StudyPlan";
import { grades, readPlan } from "@/lib/learning/plan";
import { findStudio } from "@/lib/learning/studio";
import { findTool } from "@/lib/learning/tool-catalog";
import { gameEntry } from "@/lib/learning/game-index";
import { findWorksheet } from "@/lib/learning/worksheet-catalog";
import { digestEnabled } from "@/lib/email";
import { AccountPrivacy, WeeklyGuide } from "@/components/learning/AccountPrivacy";
import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { AccountControls } from "@/components/learning/AccountControls";
import { JoinPanel } from "@/components/learning/JoinPanel";
import { JoinWhy } from "@/components/learning/JoinWhy";
import { SavedList, type SavedRow } from "@/components/learning/SavedList";
import { googleEnabled } from "@/lib/auth/google";
import { findColoring } from "@/lib/learning/coloring";
import { getT } from "@/lib/i18n/server";
import "@/components/learning/auth.css";
import { LocaleProvider } from "@/lib/i18n/client";
import { gradeLabel } from "@/lib/i18n/grades";
import { accountDict } from "@/lib/i18n/dict/account";
import { learner } from "@/lib/learning/access";
import { prisma } from "@/lib/db";
import { findResource, labels, type Action } from "@/lib/learning/catalog";
import { findGuide } from "@/lib/activity-guides";
export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("האזור שלי") + " | KitaAlef" }, robots: { index: false, follow: false } };
}
type Place = { href: string; title: string; kind: string };
const ARTICLE = /^(magazine|news)-(.+)$/;
/** What a stored key points to. `titles` holds the headlines of the articles on this page. */
function resourceLink(slug: string, titles: Map<string, string>): Place {
  const studio = findStudio(slug),
    tool = findTool(slug),
    game = slug.startsWith("game-") && gameEntry(slug.slice(5)),
    sheet = findWorksheet(slug),
    color = findColoring(slug);
  if (studio) return { href: "/studio/" + studio.slug, title: studio.title, kind: "ערכה" };
  if (tool) return { href: "/tools/" + tool.slug, title: tool.title, kind: "כלי" };
  if (game) return { href: "/games/" + game[0], title: game[1], kind: "משחק" };
  if (sheet) return { href: "/worksheets/" + sheet.slug, title: sheet.title, kind: "דף עבודה" };
  if (color) return { href: "/coloring/" + color.slug, title: color.name, kind: "דף צביעה" };
  const article = ARTICLE.exec(slug);
  if (article)
    return {
      href: "/" + article[1] + "/" + article[2],
      title: titles.get(slug) ?? article[2],
      kind: article[1] === "news" ? "כתבה" : "מדריך",
    };
  const r = findResource(slug);
  return {
    href: (r ? "/learn/" : "/activities/") + slug,
    title: r?.title ?? findGuide(slug)?.title ?? slug,
    kind: r ? "שיעור" : "פעילות",
  };
}
async function articleTitles(keys: string[]) {
  const wanted = [...new Set(keys)].flatMap((k) => { const m = ARTICLE.exec(k); return m ? [{ channel: m[1], slug: m[2] }] : []; });
  if (!wanted.length) return new Map<string, string>();
  const rows = await prisma.publication.findMany({ where: { OR: wanted }, select: { channel: true, slug: true, title: true } });
  return new Map(rows.map((r) => [r.channel + "-" + r.slug, r.title]));
}
export default async function Dashboard() {
  const [a, t] = await Promise.all([learner(), getT()]);
  if (!a)
    return (
      <SiteFrame>
        <section className="library">
          <h1 id="account">{t("האזור שלי")}</h1>
          <p>{t("כאן מחכים החומרים ששמרתם, תוכנית הלמידה והדפים שהורדתם. פותחים חשבון חינמי או נכנסים לחשבון קיים.")}</p>
          <div className="join-layout">
            <JoinWhy />
            <div className="join-card"><JoinPanel next="/dashboard" google={googleEnabled()} startMode="register" /></div>
          </div>
          <p><Link href="/learn">{t("המשך לספרייה בלי חשבון")}</Link></p>
        </section>
      </SiteFrame>
    );
  const [items, recent, received, subscription, privatePlan] =
    await Promise.all([
      prisma.learningItem.findMany({ where: { accountId: a.id } }),
      prisma.learningEvent.findMany({
        where: { accountId: a.id },
        orderBy: { at: "desc" },
        take: 100,
      }),
      prisma.learningDelivery.findMany({
        where: { recipientId: a.id },
        orderBy: { at: "desc" },
      }),
      prisma.learningSubscription.findUnique({
        where: { accountId: a.id },
        select: { accountId: true },
      }),
      prisma.learningPlan.findUnique({ where: { accountId: a.id } }),
    ]);
  const tutorAds = await prisma.tutorAd.count({ where: { ownerId: a.id } });
  const groups = await prisma.learningAssignment.findMany({
    where: { ownerId: a.id },
    select: {
      title: true,
      code: true,
      expiresAt: true,
      _count: { select: { attempts: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const totals = await prisma.learningAttempt.groupBy({
    by: ["assignmentCode"],
    where: { assignmentCode: { in: groups.map((g) => g.code) } },
    _sum: { score: true, total: true },
  });
  const groupsForView = groups.map((g) => {
    const sum = totals.find((t) => t.assignmentCode === g.code)?._sum;
    return {
      title: g.title,
      code: g.code,
      active: g.expiresAt > new Date(),
      count: g._count.attempts,
      mean: sum?.total
        ? Math.round((100 * (sum.score ?? 0)) / sum.total)
        : null,
    };
  });
  const submissions = await prisma.learningContribution.findMany({
    where: { ownerId: a.id },
    select: { material: true, status: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  const plan = readPlan(privatePlan?.data);
  const saved = items.filter((i) => i.saved).map((i) => i.slug);
  const titles = await articleTitles([...items, ...recent, ...received].map((x) => x.slug).concat(plan.entries.map((e) => e.slug)));
  const place = (slug: string) => resourceLink(slug, titles);
  const resources = [
    ...new Set([...saved, ...plan.entries.map((e) => e.slug)]),
  ].map((slug) => ({ slug, ...place(slug) }));
  // The last things used, newest first and each once: the quickest way back in.
  const last = [...new Set(recent.filter((e) => e.slug !== "dashboard").map((e) => e.slug))].slice(0, 6).map((slug) => ({ slug, ...place(slug) }));
  const collection: SavedRow[] = [...items]
    .sort((x, y) => Number(y.saved) - Number(x.saved))
    .map((i) => ({
      slug: i.slug, ...place(i.slug), saved: i.saved,
      note: [i.completed && t("הושלם"), i.rating && t("הדירוג שלי") + " " + i.rating + "/5"].filter(Boolean).join(" · "),
    }));
  const href =
    a.persona === "גננת או גנן"
      ? "/kindergarten"
      : a.persona === "מורה"
        ? "/teachers"
        : a.persona?.includes("סטודנט")
          ? "/students"
          : "/learn";
  const topics = allAssignmentTopics().map((slug) => ({ slug, title: findResource(slug)?.title ?? slug }));
  return (
    <SiteFrame>
      <LocaleProvider locale={t.locale} dict={accountDict(t.locale)}>
      <section className="library my-area">
        <h1 id="account">{t("האזור שלי")}</h1>
        <p className="my-email"><bdi>{a.email}</bdi></p>
        <p className="learn-buttons">
          <Link href={href}>{t("חומרים בשבילי")}</Link>
          <Link href="/worksheets">{t("דפי עבודה")}</Link>
          <Link href="/games">{t("משחקים")}</Link>
          <Link href="/calendars">{t("לוחות שנה")}</Link>
          {(tutorAds > 0 || a.persona === "מורה") && (
            <Link href="/tutors/join">{t(tutorAds ? "מודעת המורה הפרטי שלי" : "פרסום שיעורים פרטיים בחינם")}</Link>
          )}
        </p>
        {last.length > 0 && (
          <>
            <h2>{t("ממשיכים מאיפה שעצרתם")}</h2>
            <ul className="my-cards">
              {last.map((r) => <li key={r.slug}><Link href={r.href}><small>{t(r.kind)}</small><strong dir="auto">{r.title}</strong></Link></li>)}
            </ul>
          </>
        )}
        <h2 id="saved">{t("האוסף וההתקדמות שלי")}</h2>
        {collection.length ? <SavedList rows={collection} /> : (
          <p className="my-empty">
            {t("עוד לא שמרתם כלום. בכל שיעור, דף או משחק יש כפתור ״שמירה באוסף״, והוא יופיע כאן.")}{" "}
            <Link href={href}>{t("לבחירת חומר ראשון")}</Link>
          </p>
        )}
        {digestEnabled() && <WeeklyGuide verified={!!a.verifiedAt} subscribed={!!subscription} />}
        <StudyPlan
          plan={plan}
          grades={grades}
          gradeNames={Object.fromEntries(grades.map((g) => [g, t.locale === "he" || !/[׳״]/.test(g) ? t(g) : gradeLabel(g.replace(/[׳״]/g, ""), t.locale)]))}
          saved={saved}
          resources={resources}
        />
        <GroupPractice
          verified={!!a.verifiedAt}
          groups={groupsForView}
          topics={topics}
        />
        <CommunityActivity
          verified={!!a.verifiedAt}
          topics={topics}
          history={submissions.map((s) => ({
            title: communityMaterial.parse(s.material).title,
            status: s.status,
          }))}
        />
        <h2 id="received">{t("שיתפו איתי")}</h2>
        <p>
          {a.receiveResources ? (
            <>
              {t("קוד קבלה למשאב מהספרייה")} · <b dir="ltr">{a.shareCode}</b>
            </>
          ) : (
            t("קבלת משאבים כבויה. אפשר להפעיל אותה בהגדרות הפרטיות לאחר אימות האימייל.")
          )}
        </p>
        <ul>
          {received.map((i) => {
            const r = place(i.slug);
            return <li key={i.slug}><Link href={r.href}><bdi>{r.title}</bdi></Link></li>;
          })}
        </ul>
        <h2 id="downloads">{t("הורדות ופעילות אחרונה")}</h2>
        {recent.length ? (
          <details>
            <summary>{t("הצגת הרשימה")} ({recent.length})</summary>
            <ul>
              {recent.map((e) => {
                const r = place(e.slug);
                return <li key={e.id}>{t(labels[e.kind as Action] || e.kind)} · <Link href={r.href}><bdi>{r.title}</bdi></Link></li>;
              })}
            </ul>
          </details>
        ) : <p>{t("כאן יופיעו דפים שהורדתם ומשחקים ששיחקתם.")}</p>}
        <h2 id="settings">{t("הגדרות החשבון")}</h2>
        <AccountControls current={a.persona} />
        <AccountPrivacy
          subscribed={!!subscription}
          verified={!!a.verifiedAt}
          receiving={a.receiveResources}
        />
      </section>
      </LocaleProvider>
    </SiteFrame>
  );
}

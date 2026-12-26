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
import { AccountPrivacy } from "@/components/learning/AccountPrivacy";
import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { AccountControls } from "@/components/learning/AccountControls";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { learner } from "@/lib/learning/access";
import { prisma } from "@/lib/db";
import { findResource, labels, type Action } from "@/lib/learning/catalog";
import { findGuide } from "@/lib/activity-guides";
export const metadata = {
  title: "האזור שלי",
  robots: { index: false, follow: false },
};
function resourceLink(slug: string) {
  const studio = findStudio(slug),
    tool = findTool(slug),
    game = slug.startsWith("game-") && gameEntry(slug.slice(5)),
    sheet = findWorksheet(slug);
  if (studio) return { href: "/studio/" + studio.slug, title: studio.title };
  if (tool) return { href: "/tools/" + tool.slug, title: tool.title };
  if (game) return { href: "/games/" + game[0], title: game[1] };
  if (sheet) return { href: "/worksheets/" + sheet.slug, title: sheet.title };
  const article = /^(magazine|news)-(.+)$/.exec(slug);
  if (article)
    return {
      href: "/" + article[1] + "/" + article[2],
      title: "לפרסום ששמרתם · " + article[2],
    };
  const r = findResource(slug);
  return {
    href: (r ? "/learn/" : "/activities/") + slug,
    title: r?.title ?? findGuide(slug)?.title ?? slug,
  };
}
function item(slug: string) {
  const r = resourceLink(slug);
  return <Link href={r.href}>{r.title}</Link>;
}
export default async function Dashboard() {
  const a = await learner();
  if (!a)
    return (
      <SiteFrame>
        <section className="library">
          <h1 id="account">האזור שלי</h1>
          <p>היכנסו כדי לראות חומרים ששמרתם, הורדות ותכנים ששיתפו איתכם.</p>
          <ResourceActions
            slug="dashboard"
            title="חשבון הלמידה"
            available={["account"]}
          />
          <Link href="/learn">המשך לספרייה</Link>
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
  const resources = [
    ...new Set([...saved, ...plan.entries.map((e) => e.slug)]),
  ].map((slug) => ({ slug, ...resourceLink(slug) }));
  const href =
    a.persona === "גננת או גנן"
      ? "/kindergarten"
      : a.persona === "מורה"
        ? "/teachers"
        : a.persona?.includes("סטודנט")
          ? "/students"
          : "/learn";
  return (
    <SiteFrame>
      <section className="library">
        <h1 id="account">האזור שלי</h1>
        <p dir="ltr">{a.email}</p>
        <AccountControls current={a.persona} />
        <AccountPrivacy
          subscribed={!!subscription}
          verified={!!a.verifiedAt}
          receiving={a.receiveResources}
        />
        <p>
          <Link href={href}>חומרים בשבילי</Link> ·{" "}
          <Link href="/calendars">לוחות שנה</Link>
          {(tutorAds > 0 || a.persona === "מורה") && (
            <>
              {" · "}
              <Link href="/tutors/join">
                {tutorAds ? "מודעת המורה הפרטי שלי" : "פרסום שיעורים פרטיים בחינם"}
              </Link>
            </>
          )}
        </p>
        <StudyPlan
          plan={plan}
          grades={grades}
          saved={saved}
          resources={resources}
        />
        <GroupPractice
          verified={!!a.verifiedAt}
          groups={groupsForView}
          topics={allAssignmentTopics().map((slug) => ({
            slug,
            title: findResource(slug)?.title ?? slug,
          }))}
        />
        <CommunityActivity
          verified={!!a.verifiedAt}
          topics={allAssignmentTopics().map((slug) => ({
            slug,
            title: findResource(slug)?.title ?? slug,
          }))}
          history={submissions.map((s) => ({
            title: communityMaterial.parse(s.material).title,
            status: s.status,
          }))}
        />
        <h2 id="saved">האוסף וההתקדמות שלי</h2>
        {items.length ? (
          <ul>
            {items.map((i) => (
              <li key={i.slug}>
                {item(i.slug)} {i.saved && " · נשמר"}{" "}
                {i.rating && " · דירוג " + i.rating} {i.completed && " · הושלם"}
              </li>
            ))}
          </ul>
        ) : (
          <p>כאן יופיעו משאבים ששמרתם ותרגילים שהשלמתם.</p>
        )}
        <h2 id="received">שיתפו איתי</h2>
        <p>
          {a.receiveResources ? (
            <>
              קוד קבלה למשאב מהספרייה · <b dir="ltr">{a.shareCode}</b>
            </>
          ) : (
            "קבלת משאבים כבויה. אפשר להפעיל אותה בהגדרות הפרטיות לאחר אימות האימייל."
          )}
        </p>
        <ul>
          {received.map((i) => (
            <li key={i.slug}>{item(i.slug)}</li>
          ))}
        </ul>
        <h2 id="downloads">הורדות ופעילות אחרונה</h2>
        <ul>
          {recent.map((e) => (
            <li key={e.id}>
              {labels[e.kind as Action] || e.kind} · {item(e.slug)}
            </li>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}

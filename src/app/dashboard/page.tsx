import { findStudio } from "@/lib/learning/studio";
import { findTool } from "@/lib/learning/tool-catalog";
import { puzzle } from "@/lib/learning/puzzle-index";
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
function item(slug: string) {
  const studio = findStudio(slug);
  if (studio)
    return <Link href={"/studio/" + studio.slug}>{studio.title}</Link>;
  const tool = findTool(slug);
  if (tool) return <Link href={"/tools/" + tool.slug}>{tool.title}</Link>;
  const game = slug.startsWith("game-") && puzzle(slug.slice(5));
  if (game) return <Link href={"/games/" + game[0]}>{game[1]}</Link>;
  const sheet = findWorksheet(slug);
  if (sheet)
    return <Link href={"/worksheets/" + sheet.slug}>{sheet.title}</Link>;
  const article = /^(magazine|news)-(.+)$/.exec(slug);
  if (article)
    return (
      <Link href={"/" + article[1] + "/" + article[2]}>
        לפרסום ששמרתם · {article[2]}
      </Link>
    );
  const r = findResource(slug);
  return (
    <Link href={(r ? "/learn/" : "/activities/") + slug}>
      {r?.title || findGuide(slug)?.title || slug}
    </Link>
  );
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
  const [items, recent, received, subscription] = await Promise.all([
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
  ]);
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
        </p>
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

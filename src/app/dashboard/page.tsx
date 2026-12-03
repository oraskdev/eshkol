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
  const article=/^(magazine|news)-(.+)$/.exec(slug);
  if(article)return <Link href={"/"+article[1]+"/"+article[2]}>לפרסום ששמרתם · {article[2]}</Link>;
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
          <h1>האזור שלי</h1>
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
  const [items, recent, received] = await Promise.all([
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
        <h1>האזור שלי</h1>
        <p dir="ltr">{a.email}</p>
        <AccountControls current={a.persona} />
        <p>
          <Link href={href}>חומרים בשבילי</Link> ·{" "}
          <Link href="/calendars">לוחות שנה</Link>
        </p>
        <h2>האוסף וההתקדמות שלי</h2>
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
        <h2>שיתפו איתי</h2>
        <p>
          כדי לקבל חומר מהספרייה, מסרו למשתף את קוד הקבלה שלכם:{" "}
          <b dir="ltr">{a.shareCode}</b>
        </p>
        <ul>
          {received.map((i) => (
            <li key={i.slug}>{item(i.slug)}</li>
          ))}
        </ul>
        <h2>הורדות ופעילות אחרונה</h2>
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

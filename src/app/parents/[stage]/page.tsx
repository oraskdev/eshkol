import { isolateMath } from "@/lib/learning/math-direction";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { FamilyLinks } from "@/components/learning/FamilyLinks";
import { findResource } from "@/lib/learning/catalog";
import { findFamilyStage, familyPath } from "@/lib/learning/family-stages";
import { publicMetadata, SITE } from "@/lib/public-site";
import { prisma } from "@/lib/db";
import { getPublication, publicDate } from "@/lib/editorial/read";
import { GradePlay } from "./GradePlay";
import { firstGradeTracks } from "@/lib/learning/first-grade-play";
import { secondGradeTracks, thirdGradeTracks } from "@/lib/learning/family-practice";
import { preschoolGames } from "@/lib/learning/preschool-play";
import { Checklist } from "./Checklist";

const games = { "1": firstGradeTracks, "2": secondGradeTracks, "3": thirdGradeTracks };

type Props = { params: Promise<{ stage: string }> };

async function resolveStage(params: Props["params"]) {
  const entry = findFamilyStage((await params).stage);
  if (!entry) notFound();
  return entry;
}

export async function generateMetadata({ params }: Props) {
  const entry = await resolveStage(params);
  return publicMetadata(familyPath(entry), entry.title + " | KitaAlef", entry.intro);
}

export default async function Page({ params }: Props) {
  const entry = await resolveStage(params);
  const tracks = entry.grade ? games[entry.grade]
    : entry.slug === "gan-hova" || entry.slug === "gan-trom-hova" ? preschoolGames[entry.slug] : undefined;
  const now = new Date();
  const [guide, news] = await Promise.all([
    getPublication("magazine", entry.edition).catch(() => undefined),
    prisma.publication.findMany({
      where: { channel: "news", status: "PUBLISHED",
        publishedAt: { lte: now, gte: new Date(+now - 30 * 86400000) } },
      select: { title: true, intro: true, slug: true, publishedAt: true },
      orderBy: [{ publishedAt: "desc" }, { slug: "asc" }], take: 300,
    }).catch(() => undefined),
  ]);
  const matches = news?.filter(item => entry.news.test(item.title + " " + item.intro)).slice(0, 3);
  const selected = news?.find(item => item.slug === entry.reading[0]);
  const url = SITE + familyPath(entry);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: entry.title, description: entry.intro,
        url, inLanguage: "he", breadcrumb: { "@id": url + "#path" } },
      { "@type": "BreadcrumbList", "@id": url + "#path", itemListElement:
        [["בית", SITE + "/"], ["הורים", SITE + "/parents"], [entry.label, url]]
          .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
    ],
  };
  return (
    <SiteFrame>
      <article className="familyPage" lang="he" dir="rtl">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
        <nav className="familyTrail" aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/parents">הורים</Link> / {entry.label}
        </nav>
        <header className={tracks ? "familyPlayHeader" : undefined}>
          <div>
            <h1>{isolateMath(entry.title)}</h1>
            <p>{isolateMath(entry.intro)}</p>
            <div className="familyActions">
              {tracks && <a href="#play">למשחקים</a>}
              <a href="#try">{entry.grade ? "לתרגול המשותף" : "לפעילות"}</a>
              <a href="#list">לרשימת הבדיקה</a>
              {["gan-hova", "kita-alef"].includes(entry.slug) && <Link href="/tutors">מורים פרטיים</Link>}
              {entry.grade && <Link href={"/worksheets/grades/" + entry.grade}>דפי עבודה ל{entry.label}</Link>}
            </div>
          </div>
          {tracks ? <GradePlay key={entry.slug} label={entry.label} grade={entry.grade} tracks={tracks} /> : <img src={"/home/" + entry.image + ".webp"} width="420" height="320" alt="" />}
        </header>
        {entry.grade && (
          <nav className="familyActions" aria-label={"תרגול נוסף ל" + entry.label}>
            <Link href={`/worksheets/grades/${entry.grade}/hebrew`}>דפי עבודה בעברית</Link>
            <Link href={`/worksheets/grades/${entry.grade}/math`}>דפי עבודה בחשבון</Link>
            {entry.grade === "1" && <Link href="/learn/number-line-hops-to-twenty#jump-line">ציר המספרים עד 20</Link>}
            {entry.grade === "2" && <Link href="/learn/skip-count-by-fives-ones-digit#jump-line">ספירה בקפיצות של חמש</Link>}
            {entry.grade === "1" && <Link href="/learn/half-quarter-equal-pieces#share-lab">איזה חלק צבוע? חצי ורבע</Link>}
            {entry.grade === "2" && <Link href="/learn/fair-share#share-lab">חלוקת אבנים ומה שנשאר</Link>}
            {entry.grade === "3" && <>
              <Link href="/learn/whole-from-unit-fraction#fraction-groups">מוצאים את השלם לפי קבוצה אחת</Link>
              <Link href="/learn/grade-three-picture-graph-key#graph-builder">בונים תרשים תמונות לפי מקרא</Link>
              <Link href="/learn/grade-three-scaled-bar-comparison#graph-builder">בונים תרשים עמודות ומשווים כמויות</Link>
              <Link href="/learn/grade-three-mosaic-area#compare-rectangles">שטח שונה באותו היקף</Link>
              <Link href="/learn/grade-three-ribbon-perimeter#compare-rectangles">אותו שטח בסרט קצר יותר</Link>
              <Link href="/learn/grade-three-missing-side#compare-rectangles">מגלים את הרוחב החסר</Link>
              <Link href="/learn/three-digit-place-value-zero#exchange-lab">לוח ערך המקום עד אלף</Link>
              <Link href="/learn/column-addition-carry-ten#exchange-lab">מחברים במאונך עם המרה</Link>
              <Link href="/learn/subtraction-borrow-across-zero#exchange-lab">פורטים מאה כשאין עשרות</Link>
            </>}
            {entry.grade === "3" && <Link href="/learn/unit-fractions-bigger-denominator#share-lab">משווים שברים על פסים</Link>}
            {entry.grade === "2" && <Link href="/learn/equal-groups-times-story#group-lab">במשתלה · כפל בקבוצות שוות</Link>}
            {entry.grade === "3" && <Link href="/learn/division-question-units#group-lab">מחלקים זרעים · כמה מגשים וכמה בכל מגש?</Link>}
            {entry.grade === "2" && <Link href="/learn/change-from-twenty-shekels#change-lab">קניות בחנות · עודף מעשרים שקלים</Link>}
            {entry.grade === "3" && <Link href="/learn/change-from-fifty-count-up#change-lab">קניות בחנות · עודף מחמישים שקלים</Link>}
            {entry.grade === "2" && <Link href="/learn/elapsed-minutes-within-hour#minute-lab">שעון מחוגים · כמה דקות עברו?</Link>}
            {entry.grade === "3" && <Link href="/learn/minutes-to-next-hour#minute-lab">כמה דקות נשארו לשעה הבאה?</Link>}
            {entry.grade === "1" && <Link href="/learn/even-odd-pairs#pair-lab">מספרים זוגיים ואי־זוגיים</Link>}
            {entry.grade === "2" && <Link href="/learn/odd-plus-odd-makes-even#pair-lab">מחברים שתי קבוצות לזוגות</Link>}
            {entry.grade === "1" && <Link href="/learn/near-doubles-add-one#equal-rows">חיבור בעזרת תאומים</Link>}
            {entry.grade === "2" && <Link href="/learn/equals-sign-both-sides#equal-rows">מה חסר בשוויון?</Link>}
            {entry.grade === "1" && <Link href="/games/ten-bus">אוטובוס העשר · משחק בחשבון</Link>}
            {entry.grade === "1" && <Link href="/parents/gan-hova">הכנה לכיתה א׳ בגן חובה</Link>}
            {entry.grade === "2" && <Link href="/parents/kita-alef">חזרה על החומר של כיתה א׳</Link>}
            {entry.grade === "3" && <Link href="/parents/kita-bet">חזרה על החומר של כיתה ב׳</Link>}
          </nav>
        )}
        <div className="familyPair">
          <section id="list">
            <h2>{entry.checklist}</h2>
            <Checklist key={entry.slug} items={entry.checks} />
          </section>
          <section id="try">
            <h2>{entry.activity}</h2>
            <ol>{entry.steps.map(step => <li key={step}>{isolateMath(step)}</li>)}</ol>
            <details>
              <summary>{entry.grade ? "פתרון והסבר" : "דוגמה לסיום הפעילות"}</summary>
              <p>{isolateMath(entry.solution)}</p>
            </details>
          </section>
        </div>
        <section className="familyQuestion">
          <h2>{entry.question}</h2>
          <p>{isolateMath(entry.answer)}</p>
        </section>
        <section className="familyLearn">
          <h2>עוד פעילויות לבחירה</h2>
          <div>{entry.lessons.map(slug => {
            const lesson = findResource(slug)!;
            return <Link key={slug} href={"/learn/" + slug}>
              <span>{lesson.subject} · {entry.grade ? entry.label : lesson.band.replace(/([0-9])–([0-9])/, "$1 עד $2")}</span>
              <strong>{isolateMath(lesson.title)}</strong>
            </Link>;
          })}</div>
        </section>
        <div className="familyPair familyReading">
          <section>
            <h2>במגזין להורים</h2>
            {guide && <Link href={"/magazine/" + entry.edition}><strong>{isolateMath(guide.title)}</strong><p>{isolateMath(guide.intro)}</p></Link>}
            <Link href={"/magazine/category/" + (entry.grade ? "elementary" : "kindergarten")}>
              {entry.grade ? "לכל כתבות בית הספר היסודי" : "לכל כתבות הגן והגיל הרך"}
            </Link>
          </section>
          <section>
            <h2>חדשות ועדכונים · {entry.label}</h2>
            {matches?.map(item => item.publishedAt && <Link key={item.slug} href={"/news/" + item.slug}>
              <time dateTime={item.publishedAt.toISOString()}>{publicDate(item.publishedAt)}</time>
              <strong>{item.title}</strong>
            </Link>)}
            {!matches?.length && selected?.publishedAt ? (
              <>
                <p>בחירת המערכת לקריאה של ההורים</p>
                <Link href={"/news/" + selected.slug}>
                  <time dateTime={selected.publishedAt.toISOString()}>{publicDate(selected.publishedAt)}</time>
                  <strong>{selected.title}</strong>
                </Link>
                <p>{entry.reading[1]}</p>
              </>
            ) : !matches?.length && <p>{matches ? "לא נמצאו ידיעות מתאימות ב־30 הימים האחרונים." : "טעינת העדכונים אינה זמינה כרגע."}</p>}
            <Link href="/news">לכל חדשות החינוך</Link>
          </section>
        </div>
        <FamilyLinks current={entry.slug} />
      </article>
    </SiteFrame>
  );
}

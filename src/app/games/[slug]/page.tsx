import { isolateMath } from "@/lib/learning/math-direction";
import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gameEntry, hasStepPuzzle, isArcadeGame } from "@/lib/learning/game-index";
import { publicMetadata, SITE } from "@/lib/public-site";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { PuzzlePlayer } from "@/components/learning/PuzzlePlayer";
import { ArcadeGame } from "@/components/games/ArcadeGame";
import { getT } from "@/lib/i18n/server";
import { arrowOf } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }> };
async function game(params: Props["params"]) {
  const p = gameEntry((await params).slug);
  if (!p) notFound();
  return p;
}
export async function generateMetadata({ params }: Props) {
  const [k, title, desc] = await game(params);
  const t = await getT();
  return publicMetadata(
    "/games/" + k,
    title + " · " + t("משחק למידה") + " | KitaAlef",
    desc,
  );
}
export default async function Page({ params }: Props) {
  const [k, title, desc, topic] = await game(params);
  const t = await getT();
  const arrow = arrowOf(t.locale);
  const arcade = isArcadeGame(k);
  const steps = hasStepPuzzle(k);
  return (
    <SiteFrame>
      <article className="library resource-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LearningResource",
              name: title,
              description: desc,
              url: SITE + "/games/" + k,
              learningResourceType: t("משחק למידה"),
              inLanguage: "he",
              isAccessibleForFree: true,
              teaches: t(topic),
            }).replace(/</g, "\\u003c"),
          }}
        />
        <nav>
          <Link href="/">{t("בית")}</Link> / <Link href="/games">{t("משחקי למידה")}</Link>
        </nav>
        <p>{t(topic)} · {arcade ? t("משחק עם רמות, ניקוד וכוכבים") : t("אתגר ליחיד")}</p>
        <h1>{title}</h1>
        {/* The game comes straight after the heading so the start button is near the top on a phone; the description follows it. */}
        {!arcade && <p>{isolateMath(desc)}</p>}
        {arcade ? <ArcadeGame slug={k} title={title} /> : <PuzzlePlayer slug={k} title={title} />}
        {arcade && <p>{isolateMath(desc)}</p>}
        {arcade && steps && (
          <details className="game-steps">
            <summary>{t("החידה המקורית, צעד אחר צעד")}</summary>
            <p>{t("חידת צעדים קצרה באותו נושא, בלי שעון ובלי לבבות.")}</p>
            <PuzzlePlayer slug={k} title={title} />
          </details>
        )}
        {k === "ten-bus" && (
          <section aria-labelledby="ten-followup">
            <h2 id="ten-followup">{t("מה קורה כשעוברים את העשר?")}</h2>
            <p>{t("אם יש 8 חתולים ועולים 5 ארנבים, רק 2 ארנבים ימצאו מושב. כמה יחכו בחוץ? מתוך 5 עלו 2, לכן 3 מחכים לנסיעה הבאה. יחד יש 13 נוסעים.")}</p>
            <p><Link href="/learn/make-ten-bridge-addition#measurement-practice">{t("תרגול חיבור דרך עשר")}</Link>
              {" · "}<Link href="/learn/subtract-down-through-ten#measurement-practice">{t("תרגול חיסור דרך עשר")}</Link></p>
            <p><Link href="/parents/kita-alef">{t("עוד משחקים לכיתה א׳")}</Link></p>
          </section>
        )}
        <ResourceActions
          slug={"game-" + k}
          title={title}
          available={["share", "save", "report"]}
        />
        <Link href="/games">{t("לכל המשחקים")} {arrow}</Link>
      </article>
    </SiteFrame>
  );
}

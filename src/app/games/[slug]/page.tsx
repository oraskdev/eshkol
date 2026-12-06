import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { puzzle } from "@/lib/learning/puzzle-index";
import { publicMetadata } from "@/lib/public-site";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { PuzzlePlayer } from "@/components/learning/PuzzlePlayer";
import { getT } from "@/lib/i18n/server";
import { arrowOf } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }> };
async function game(params: Props["params"]) {
  const p = puzzle((await params).slug);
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
  return (
    <SiteFrame>
      <article className="library resource-page">
        <nav>
          <Link href="/">{t("בית")}</Link> / <Link href="/games">{t("משחקי למידה")}</Link>
        </nav>
        <p>{t(topic)} · {t("אתגר ליחיד")}</p>
        <h1>{title}</h1>
        <p>{desc}</p>
        <PuzzlePlayer slug={k} title={title} />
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

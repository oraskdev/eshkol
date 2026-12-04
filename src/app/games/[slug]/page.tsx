import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { puzzle } from "@/lib/learning/puzzle-index";
import { publicMetadata } from "@/lib/public-site";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { board, startPuzzle } from "@/lib/learning/puzzle-engine";
type Props = { params: Promise<{ slug: string }> };
async function game(params: Props["params"]) {
  const p = puzzle((await params).slug);
  if (!p) notFound();
  return p;
}
export async function generateMetadata({ params }: Props) {
  const [k, title, desc] = await game(params);
  return publicMetadata(
    "/games/" + k,
    title + " · משחק למידה | KitaAlef",
    desc,
  );
}
export default async function Page({ params }: Props) {
  const [k, title, desc, topic] = await game(params);
  return (
    <SiteFrame>
      <article className="library resource-page">
        <nav>
          <Link href="/">בית</Link> / <Link href="/games">משחקי למידה</Link>
        </nav>
        <p>{topic} · אתגר ליחיד</p>
        <h1>{title}</h1>
        <p>{desc}</p>
        <section className="resource-preview public-sample" aria-label="תצוגה מקדימה">
          <h2>מצב הפתיחה</h2>
          <p style={{ whiteSpace: "pre-line" }}>
            {board(k, startPuzzle(k)).view}
          </p>
        </section>
        <ResourceActions
          slug={"game-" + k}
          title={title}
          available={["play", "share", "save", "report"]}
        />
        <Link href="/games">לכל המשחקים ←</Link>
      </article>
    </SiteFrame>
  );
}

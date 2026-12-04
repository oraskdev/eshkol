import { PrintPreview } from "@/components/learning/PrintPreview";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findStudio } from "@/lib/learning/studio";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { publicMetadata } from "@/lib/public-site";
import { ResourceActions } from "@/components/learning/ResourceActions";
type Props = { params: Promise<{ slug: string }> };
async function read(params: Props["params"]) {
  return findStudio("studio-" + (await params).slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const s = await read(params);
  return publicMetadata("/studio/" + s.slug, s.title + " | KitaAlef", s.intro);
}
export default async function Page({ params }: Props) {
  const s = await read(params);
  return (
    <SiteFrame>
      <article className="library hub-teachers">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/teachers">חדר המורים</Link>
        </nav>
        <header className="hub-banner">
          <p>{s.audience} · סטודיו ליצירה</p>
          <h1>{s.title}</h1>
          <p>{s.intro}</p>
        </header>
        <PrintPreview item={"studio-" + s.slug} title={s.title} />
        <section className="resource-preview">
          <h2>איך משתמשים?</h2>
          <p>{s.preview}</p>
        </section>
        <ResourceActions
          slug={"studio-" + s.slug}
          title={s.title}
          available={["generate", "share", "save", "report"]}
        />
      </article>
    </SiteFrame>
  );
}

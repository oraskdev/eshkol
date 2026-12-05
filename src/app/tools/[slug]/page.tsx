import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findTool } from "@/lib/learning/tool-catalog";
import { publicMetadata } from "@/lib/public-site";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
type Props = { params: Promise<{ slug: string }> };
async function lookup(params: Props["params"]) {
  const t = findTool("tool-" + (await params).slug);
  if (!t) notFound();
  return t;
}
export async function generateMetadata({ params }: Props) {
  const t = await lookup(params);
  return publicMetadata(
    "/tools/" + t.slug,
    t.title + " | KitaAlef",
    t.description,
  );
}
export default async function Page({ params }: Props) {
  const t = await lookup(params);
  return (
    <SiteFrame>
      <article className="library resource-page">
        <nav>
          <Link href="/">בית</Link> / <Link href="/tools">כלים</Link>
        </nav>
        <p>{t.group}</p>
        <h1>{t.title}</h1>
        <p>{t.description}</p>
        <section className="resource-preview public-sample" aria-label="תצוגה מקדימה">
          <h2>איך מחשבים?</h2>
          <p>{t.rule}</p>
          <h3>דוגמה פתורה</h3>
          <dl>
            {t.fields.map(([label, example]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <bdi>{example}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <p>
            <strong>תוצאה · </strong>
            <bdi>{t.calculate(t.fields.map((f) => Number(f[1])))}</bdi>
          </p>
        </section>
        <ResourceActions
          slug={"tool-" + t.slug}
          title={t.title}
          available={["calculate", "share", "save", "report"]}
        />
        {t.lesson && <p><Link href={"/learn/" + t.lesson[0]}>{t.lesson[1]}</Link></p>}
        <Link href="/calculators">למחשבונים נוספים ←</Link>
      </article>
    </SiteFrame>
  );
}

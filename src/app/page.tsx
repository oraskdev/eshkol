import {prisma} from "@/lib/db";
import {LegacyContact} from "@/components/marketing/LegacyContact";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { centers } from "@/lib/learning/catalog";
import { findGuide } from "@/lib/activity-guides";
import { publicMetadata, SITE, OPERATOR, SALES } from "@/lib/public-site";
export const metadata = publicMetadata(
  "/",
  "KitaAlef – כל ישראל לומדת | דפי עבודה ותרגול בחינם",
  "ספריית למידה חופשית בעברית מהגן עד האקדמיה. עיינו בדוגמאות, במשחקים ובלוחות חופשות, ובחרו פעילות או דף עבודה.",
  {
    url: SITE + "/class-islands.webp",
    width: 1600,
    height: 1000,
    alt: "איי ההרפתקה של KitaAlef",
  },
);
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string }>;
}) {
  const old = findGuide((await searchParams).activity);
  if (old) redirect("/custom-apps?activity=" + old.slug + "#contact");
  const latest=await prisma.publication.findMany({where:{channel:"news",status:"PUBLISHED"},orderBy:{publishedAt:"desc"},take:3});
  return (
    <SiteFrame><LegacyContact/>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            url: SITE,
            name: "KitaAlef",
            inLanguage: "he",
            publisher: {
              "@type": "Organization",
              name: "KitaAlef",
              legalName: OPERATOR,
              email: SALES,
              logo: SITE + "/icons/icon-512.png",
            },
          }),
        }}
      />
      <section className="platform-hero">
        <div>
          <h1>כל ישראל לומדת</h1><p>מקום אחד. לכל גיל. בחינם.</p><form className="library-filter" action="/learn"><label>מה תרצו ללמוד?<input name="q" placeholder="נושא או מקצוע"/></label><button>חיפוש</button></form>
          <p>
            דפי עבודה, משחקים וכלים למורים ולגננות. בחרו גיל או נושא והציצו
            בפעילות הבאה שלכם.
          </p>
          <Link className="market-button" href="/learn">
            לספריית הלמידה ←
          </Link>
        </div>
      </section>
      <section className="library">
        <h2>מה תרצו ללמוד היום?</h2><p><Link href="/magazine">למדריכי המגזין</Link> · <Link href="/news">לחדשות החינוך והלמידה</Link></p>
        <div className="center-links">
          {Object.entries(centers).map(([key, [title, description]]) => (
            <Link key={key} href={"/" + key}>
              <strong>{title}</strong>
              <p>{description}</p>
            </Link>
          ))}
        </div>

      <h2>חדשות מהמערכת</h2>{latest.length?latest.map(n=><p key={n.slug}><Link href={"/news/"+n.slug}>{n.title}</Link></p>):<p>טרם פורסמו ידיעות שעברו את בדיקות המקור. <Link href="/news/editorial">איך נבדקות הידיעות?</Link></p>}</section>
    </SiteFrame>
  );
}

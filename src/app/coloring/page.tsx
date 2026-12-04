import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { coloringPages, coloringCategories } from "@/lib/learning/coloring";
import { publicMetadata } from "@/lib/public-site";
import "./coloring.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{topic?:string;q?:string}> }) {
  const base = publicMetadata("/coloring","דפי צביעה לגן להדפסה | KitaAlef","ציורים בקווי מתאר גדולים, עם תצוגה מקדימה ופעילות קצרה לגן. בחרו לפי נושא או חפשו ציור מסוים.");
  return Object.values(await searchParams).some(Boolean) ? {...base, robots:{index:false,follow:true}} : base;
}
export default async function Coloring({ searchParams }: { searchParams: Promise<{topic?:string;q?:string}> }) {
  const { topic, q = "" } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0,100) : "";
  const matches = coloringPages.filter(p => (!topic || p.category === topic) && (p.name+" "+p.category).includes(query));
  return <SiteFrame><article className="library coloring-library">
    <nav aria-label="נתיב ניווט"><Link href="/kindergarten">מרכז הגן</Link> / דפי צביעה</nav>
    <header className="coloring-header"><h1>דפי צביעה לגן</h1><p>בוחרים ציור, פותחים תצוגה מקדימה ומדפיסים דף A4 עם מקום לצבע ולדמיון.</p></header>
    <form action="/coloring" className="library-filter"><label>מה תרצו לצבוע?<input type="search" name="q" defaultValue={query} placeholder="למשל חנוכייה או פיל" /></label><label>נושא<select name="topic" defaultValue={topic || ""}><option value="">כל הנושאים</option>{coloringCategories.map(t=><option key={t}>{t}</option>)}</select></label><button>הצגת ציורים</button></form>
    <p>{matches.length} דפי צביעה{(topic || q) && <> · <Link href="/coloring">לכל הציורים</Link></>}</p>
    {coloringCategories.map(t => { const list=matches.filter(p=>p.category===t);return !!list.length && <section key={t}><h2>{t}</h2><div className="coloring-grid">{list.map(p=><Link key={p.slug} href={"/coloring/"+p.slug} prefetch={false}><img loading="lazy" src={"/coloring-thumbs/"+p.slug+".webp"} alt="" width="200" height="200"/><strong>{p.name}</strong></Link>)}</div></section>; })}
  </article></SiteFrame>;
}

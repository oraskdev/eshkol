import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { coloringPages, coloringCategories } from "@/lib/learning/coloring";
import { MoreItems } from "@/components/learning/MoreItems";
import { publicMetadata } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
import "./coloring.css";
import { NUMBER_LOCALE } from "@/lib/i18n/config";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{topic?:string;q?:string}> }) {
  const base = await localizedMetadata("/coloring", (t) => publicMetadata("/coloring",t("דפי צביעה לגן להדפסה")+" | KitaAlef",t("ציורים בקווי מתאר גדולים, עם תצוגה מקדימה ופעילות קצרה לגן. בחרו לפי נושא או חפשו ציור מסוים.")));
  return Object.values(await searchParams).some(Boolean) ? {...base, robots:{index:false,follow:true}} : base;
}
export default async function Coloring({ searchParams }: { searchParams: Promise<{topic?:string;q?:string}> }) {
  const { topic, q = "" } = await searchParams;
  const t = await getT();
  const nf = new Intl.NumberFormat(NUMBER_LOCALE[t.locale], { useGrouping: false });
  const query = typeof q === "string" ? q.trim().slice(0,100) : "";
  const matches = coloringPages.filter(p => (!topic || p.category === topic) && (p.name+" "+p.category).includes(query));
  // The whole catalogue shows a taste of every subject; a chosen subject or a search shows everything found.
  const shown = topic || query ? Infinity : 6;
  const grid = (list: typeof matches) => <div className="coloring-grid">{list.map(p=><Link key={p.slug} href={"/coloring/"+p.slug} prefetch={false}><img loading="lazy" src={"/coloring-thumbs/"+p.slug+".webp"} alt="" width="200" height="200"/><strong>{p.name}</strong></Link>)}</div>;
  return <SiteFrame><article className="library coloring-library">
    <nav aria-label={t("נתיב ניווט")}><Link href="/kindergarten">{t("מרכז הגן")}</Link> / {t("דפי צביעה")}</nav>
    <header className="coloring-header"><h1>{t("דפי צביעה לגן")}</h1><p>{t("בוחרים ציור, פותחים תצוגה מקדימה ומדפיסים דף A4 עם מקום לצבע ולדמיון.")}</p></header>
    <form action="/coloring" className="library-filter"><label>{t("מה תרצו לצבוע?")}<input type="search" name="q" defaultValue={query} placeholder={t("למשל חנוכייה או פיל")} /></label><label>{t("נושא")}<select name="topic" defaultValue={topic || ""}><option value="">{t("כל הנושאים")}</option>{coloringCategories.map(c=><option key={c} value={c}>{t(c)}</option>)}</select></label><button>{t("הצגת ציורים")}</button></form>
    <p>{nf.format(matches.length)} {t("דפי צביעה")}{(topic || q) && <> · <Link href="/coloring">{t("לכל הציורים")}</Link></>}</p>
    {coloringCategories.map(c => { const list=matches.filter(p=>p.category===c);return !!list.length && <section key={c}><h2>{t(c)}</h2>{grid(list.slice(0,shown))}<MoreItems count={list.length-shown}>{grid(list.slice(shown))}</MoreItems></section>; })}
  </article></SiteFrame>;
}

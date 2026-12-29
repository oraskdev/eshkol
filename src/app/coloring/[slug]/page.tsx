import Link from "next/link";
import {notFound} from "next/navigation";
import {SiteFrame} from "@/components/marketing/SiteFrame";
import {PrintPreview} from "@/components/learning/PrintPreview";
import {ResourceActions} from "@/components/learning/ResourceActions";
import {JoinStrip} from "@/components/learning/JoinStrip";
import {findColoring,coloringPrompt,coloringPages} from "@/lib/learning/coloring";
import {publicMetadata,SITE} from "@/lib/public-site";
import {getT} from "@/lib/i18n/server";
import { arrowOf } from "@/lib/i18n/config";

type Props={params:Promise<{slug:string}>};
async function item(params:Props["params"]){return findColoring("color-"+(await params).slug) ?? notFound();}
// Same text as coloringTitle(p) in Hebrew; the drawing's name stays as written.
const titleOf=(p:{name:string},t:(he:string)=>string)=>p.name+" · "+t("דף צביעה לגן");
export async function generateMetadata({params}:Props){
  const p=await item(params), t=await getT();
  return publicMetadata("/coloring/"+p.slug,titleOf(p,t)+" "+t("להדפסה")+" | KitaAlef",t("ציור של {name} להדפסה ולצביעה בגן.").replace("{name}",p.name)+" "+coloringPrompt(p),{url:SITE+"/coloring-thumbs/"+p.slug+".webp",width:200,height:200,alt:p.name});
}
export default async function Page({params}:Props){
  const p=await item(params), t=await getT(), key="color-"+p.slug, title=titleOf(p,t);
  const arrow=arrowOf(t.locale);
  const peers=coloringPages.filter(q=>q.category===p.category), pos=peers.findIndex(q=>q.slug===p.slug);
  const source="https://github.com/hfg-gmuend/openmoji/blob/d638d9896acc2c850af92ad85ffeaab9d3f8c398/black/svg/"+p.code+".svg";
  return <SiteFrame><article className="library resource-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"LearningResource",name:title,description:coloringPrompt(p),inLanguage:"he",educationalLevel:"גן",learningResourceType:"דף צביעה",url:SITE+"/coloring/"+p.slug,image:SITE+"/coloring-thumbs/"+p.slug+".webp"}).replace(/</g,"\\u003c")}}/>
    <nav aria-label={t("נתיב ניווט")}><Link href="/kindergarten">{t("מרכז הגן")}</Link> / <Link href="/coloring">{t("דפי צביעה")}</Link> / <Link href={"/coloring?topic="+encodeURIComponent(p.category)}>{t(p.category)}</Link></nav>
    <h1>{title}</h1><p>{coloringPrompt(p)}</p>
    <PrintPreview item={key} title={title}/><ResourceActions slug={key} title={title} available={["download","print","share","save"]}/>
    <p>{p.author==="KitaAlef" ? t("איור מקורי של KitaAlef.") : <>{t("איור של")} {p.author} {t("למיזם")} <a href={source}>OpenMoji</a>. {t("עימוד והנחיה בעברית מאת KitaAlef. האיור המעובד זמין ברישיון")} <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</>}</p>
    <Link href={"/coloring/"+peers[(pos+1)%peers.length].slug}>{t("עוד דף צביעה")} · {peers[(pos+1)%peers.length].name} {arrow}</Link>
    <JoinStrip kind="color"/>
  </article></SiteFrame>;
}

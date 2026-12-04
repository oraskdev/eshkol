import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { allPublicPaths } from "@/lib/public-site";
import { clientIp } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import { cleanReferrer,isBot } from "@/lib/visitors";
import { consentCookie } from "@/lib/site-preferences";
import { clientFamily,publicSignals,trafficChannel } from "@/lib/growth/signals";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
  const done=()=>new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
  const ua=req.headers.get("user-agent")??"";
  if(req.cookies.get(consentCookie)?.value!=="allow" || isBot(ua) || req.headers.get("sec-fetch-site")==="cross-site" || Number(req.headers.get("content-length"))>1800)return done();
  if(!rateLimit("growth:"+await clientIp(),100,60000))return done();
  const body=await req.json().catch(()=>null);
  if(!body || typeof body.path!=="string" || body.path.length>135 || !publicSignals.includes(body.kind))return done();
  const valid=allPublicPaths().includes(body.path);
  if(!valid){
    const match=/^\/(news|magazine)\/([a-z0-9-]{1,80})$/.exec(body.path);
    if(!match||!await prisma.publication.findFirst({where:{channel:match[1],slug:match[2],status:"PUBLISHED",publishedAt:{lte:new Date()}},select:{slug:true}}))return done();
  }
  const day=new Date().toISOString().slice(0,10), path=body.path;
  const rows:{kind:string;bucket:string;count:number}[]=[];
  if(body.kind==="entry"){
    const channel=trafficChannel(cleanReferrer(body.ref,req.nextUrl.hostname),typeof body.medium==="string"?body.medium:"");
    rows.push({kind:"entry",bucket:channel,count:1});
    const {browser,os}=clientFamily(ua);rows.push({kind:"browser",bucket:browser,count:1},{kind:"os",bucket:os,count:1});
    const campaigns=(process.env.KITA_ANALYTICS_CAMPAIGNS??"").split(",").filter(s=>/^[A-Za-z0-9_-]{1,48}$/.test(s));
    if(campaigns.includes(body.campaign))rows.push({kind:"campaign",bucket:body.campaign,count:1});
  }else if(body.kind==="navigation"){
    if(!allPublicPaths().includes(body.previous))return done();
    rows.push({kind:"navigation",bucket:body.previous,count:1});
  }else{
    const count=body.kind==="engaged-seconds"?Math.min(60,Math.max(0,Math.floor(Number(body.seconds)||0))):1;
    if(count)rows.push({kind:body.kind,bucket:"all",count});
  }
  await prisma.$transaction(rows.map(({kind,bucket,count})=>prisma.growthSignal.upsert({where:{day_path_kind_bucket:{day,path,kind,bucket}},create:{day,path,kind,bucket,count},update:{count:{increment:count}}})));
  return done();
}

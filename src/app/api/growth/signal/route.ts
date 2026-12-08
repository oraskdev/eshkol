import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isMeasuredPublicPath } from "@/lib/growth/public-measurement";
import { clientIp } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import { cleanReferrer,isBot } from "@/lib/visitors";
import { consentCookie } from "@/lib/site-preferences";
import { clientFamily,publicSignals,trafficChannel,utmToken } from "@/lib/growth/signals";
import { ENTRY_COOKIE,ENTRY_MAX_AGE,encodeEntry } from "@/lib/growth/entry";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
  const done=()=>new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
  const ua=req.headers.get("user-agent")??"";
  if(req.cookies.get(consentCookie)?.value!=="allow" || isBot(ua) || req.headers.get("sec-fetch-site")==="cross-site" || Number(req.headers.get("content-length"))>1800)return done();
  if(!rateLimit("growth:"+await clientIp(),100,60000))return done();
  const body=await req.json().catch(()=>null);
  if(!body || typeof body.path!=="string" || body.path.length>135 || !publicSignals.includes(body.kind))return done();
  if (!await isMeasuredPublicPath(body.path)) return done();
  const day=new Date().toISOString().slice(0,10), path=body.path;
  const rows:{kind:string;bucket:string;count:number}[]=[];
  let entryCookie="";
  if(body.kind==="entry"){
    const source=utmToken(body.source), campaign=utmToken(body.campaign);
    const channel=trafficChannel(cleanReferrer(body.ref,req.nextUrl.hostname),utmToken(body.medium),source);
    rows.push({kind:"entry",bucket:channel,count:1});
    const {browser,os}=clientFamily(ua);rows.push({kind:"browser",bucket:browser,count:1},{kind:"os",bucket:os,count:1});
    if(campaign)rows.push({kind:"campaign",bucket:campaign,count:1});
    if(source)rows.push({kind:"source",bucket:source,count:1});
    // First touch only: an existing entry cookie is never overwritten by later visits.
    if(!req.cookies.get(ENTRY_COOKIE))entryCookie=encodeEntry({channel,source,campaign,landing:path});
  }else if(body.kind==="navigation"){
    if (body.previous === path || !await isMeasuredPublicPath(body.previous)) return done();
    rows.push({kind:"navigation",bucket:body.previous,count:1});
  }else{
    const count=body.kind==="engaged-seconds"?Math.min(60,Math.max(0,Math.floor(Number(body.seconds)||0))):1;
    if(count)rows.push({kind:body.kind,bucket:"all",count});
  }
  await prisma.$transaction(rows.map(({kind,bucket,count})=>prisma.growthSignal.upsert({where:{day_path_kind_bucket:{day,path,kind,bucket}},create:{day,path,kind,bucket,count},update:{count:{increment:count}}})));
  const res=done();
  if(entryCookie)res.headers.append("Set-Cookie",`${ENTRY_COOKIE}=${entryCookie}; Path=/; Max-Age=${ENTRY_MAX_AGE}; HttpOnly; SameSite=Lax${process.env.NODE_ENV==="production"?"; Secure":""}`);
  return res;
}

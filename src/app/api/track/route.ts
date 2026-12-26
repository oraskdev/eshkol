import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { israelDate } from "@/lib/dates";
import { clientIp } from "@/lib/request";
import { cleanReferrer, deviceOf, isBot } from "@/lib/visitors";
import { measuredPublicPath } from "@/lib/growth/public-measurement";
import { consentCookie } from "@/lib/site-preferences";

export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const empty = () => new NextResponse(null, {status:204});
  const ua = req.headers.get("user-agent") ?? "";
  if (req.cookies.get(consentCookie)?.value !== "allow" || isBot(ua)) return empty();
  const ip = await clientIp();
  if (!rateLimit(`track:${ip}`, 1500, 60_000)) return empty();
  const body = await req.json().catch(() => null);
  if (!body || !["view","presence"].includes(body.kind)) return empty();
  const path = await measuredPublicPath(body.path);
  if (!path) return empty();
  const now = new Date();
  const day=israelDate(now).toISOString().slice(0,10);
  const dailyCookie=req.cookies.get("kita_public_day")?.value;
  const valid=!!dailyCookie && dailyCookie.startsWith(day+".") && /^[0-9a-f-]{36}$/.test(dailyCookie.slice(11));
  const visitor=valid?dailyCookie!:day+"."+randomUUID();
  const presence = prisma.visitorPresence.upsert({where:{visitor},create:{visitor,path,lastSeen:now},update:{path,lastSeen:now}});
  if (body.kind === "view") {
    const country = (req.headers.get("cf-ipcountry") || "").toUpperCase();
    const aggregate={day:now.toISOString().slice(0,10),path,kind:"view",bucket:"all"};
    await prisma.$transaction([presence,prisma.growthSignal.upsert({where:{day_path_kind_bucket:aggregate},create:{...aggregate,count:1},update:{count:{increment:1}}}), prisma.pageView.create({data:{
      visitor, path, audience:"public", referrer:cleanReferrer(body.ref, req.nextUrl.hostname),
      device:deviceOf(ua), country:/^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
    }})]);
  } else await presence;
  if (Math.random() < 0.02) await prisma.$transaction([
    prisma.pageView.deleteMany({where:{createdAt:{lt:new Date(now.getTime()-180*864e5)}}}),
    // Parents' messages to tutors are kept for 90 days, as the privacy policy says.
    prisma.tutorContact.deleteMany({where:{createdAt:{lt:new Date(now.getTime()-90*864e5)}}}),
    prisma.visitorPresence.deleteMany({where:{lastSeen:{lt:new Date(now.getTime()-864e5)}}}),
  ]);
  const response=empty();
  if(!valid)response.cookies.set("kita_public_day",visitor,{path:"/api/track",httpOnly:true,secure:req.nextUrl.protocol==="https:",sameSite:"strict",maxAge:86400});
  return response;
}

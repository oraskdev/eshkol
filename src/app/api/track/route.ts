import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { israelDate } from "@/lib/dates";
import { clientIp } from "@/lib/request";
import { cleanReferrer, deviceOf, isBot, visitorHash } from "@/lib/visitors";
import { publicBrowsingPath } from "@/lib/public-site";
import { consentCookie } from "@/lib/site-preferences";

export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const empty = () => new NextResponse(null, {status:204});
  const ua = req.headers.get("user-agent") ?? "";
  if (req.cookies.get(consentCookie)?.value !== "allow" || isBot(ua)) return empty();
  const ip = await clientIp();
  if (!rateLimit(`track:${ip}`, 1500, 60_000)) return empty();
  const body = await req.json().catch(() => null);
  if (!body || !publicBrowsingPath(body.path) || !["view","presence"].includes(body.kind)) return empty();
  const now = new Date();
  const visitor = visitorHash(ip, ua, israelDate(now).toISOString().slice(0,10), process.env.SESSION_SECRET || "dev");
  const presence = prisma.visitorPresence.upsert({where:{visitor},create:{visitor,path:body.path,lastSeen:now},update:{path:body.path,lastSeen:now}});
  if (body.kind === "view") {
    const country = (req.headers.get("cf-ipcountry") || "").toUpperCase();
    await prisma.$transaction([presence, prisma.pageView.create({data:{
      visitor, path:body.path, audience:"public", referrer:cleanReferrer(body.ref, req.nextUrl.hostname),
      device:deviceOf(ua), country:/^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
    }})]);
  } else await presence;
  if (Math.random() < 0.02) await prisma.$transaction([
    prisma.pageView.deleteMany({where:{createdAt:{lt:new Date(now.getTime()-180*864e5)}}}),
    prisma.visitorPresence.deleteMany({where:{lastSeen:{lt:new Date(now.getTime()-864e5)}}}),
  ]);
  return empty();
}

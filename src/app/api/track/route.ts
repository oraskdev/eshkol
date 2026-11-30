import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuth } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { cleanPath, cleanReferrer, deviceOf, isBot, visitorHash } from "@/lib/visitors";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return new NextResponse(null, { status: 204 });
  const ip = await clientIp();
  if (!rateLimit(`track:${ip}`, 1500, 60_000)) return new NextResponse(null, { status: 204 });
  let body: { path?: unknown; ref?: unknown };
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  const path = cleanPath(String(body.path ?? ""));
  if (!path) return new NextResponse(null, { status: 204 });
  const auth = await getAuth();
  const host = req.headers.get("host") ?? "";
  const country = (req.headers.get("cf-ipcountry") || "").toUpperCase();
  await prisma.pageView.create({
    data: {
      path,
      visitor: visitorHash(ip, ua, new Date().toISOString().slice(0, 10), process.env.SESSION_SECRET || "dev"),
      audience: auth ? auth.role : "anon",
      referrer: cleanReferrer(body.ref, host),
      device: deviceOf(ua),
      country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
    },
  });
  // Light housekeeping: keep at most ~6 months of raw rows.
  if (Math.random() < 0.01) await prisma.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 180 * 864e5) } } });
  return new NextResponse(null, { status: 204 });
}

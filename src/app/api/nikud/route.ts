import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { nikudEnabled, vocalize } from "@/lib/nikud";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

let namesCache: { at: number; names: string[] } | null = null;

/** Every personal name in the system — these are masked before vocalising. */
async function protectedNames(): Promise<string[]> {
  if (namesCache && Date.now() - namesCache.at < 60_000) return namesCache.names;
  const [kids, users] = await Promise.all([
    prisma.childProfile.findMany({ select: { firstName: true, lastName: true, nickname: true } }),
    prisma.user.findMany({ select: { displayName: true } }),
  ]);
  const words = [...kids.flatMap((k) => [k.firstName, k.lastName, k.nickname]), ...users.map((u) => u.displayName)]
    .flatMap((n) => (n ?? "").split(/\s+/))
    .filter((w) => w.length >= 2);
  namesCache = { at: Date.now(), names: [...new Set(words)] };
  return namesCache.names;
}

export async function POST(req: Request) {
  if (!nikudEnabled()) return NextResponse.json({ map: {} });
  let texts: unknown;
  try {
    texts = (await req.json())?.texts;
  } catch {
    return NextResponse.json({ map: {} }, { status: 400 });
  }
  if (!Array.isArray(texts)) return NextResponse.json({ map: {} }, { status: 400 });
  const list = texts.filter((t): t is string => typeof t === "string").slice(0, 60);
  const auth = await getAuth();
  const ip = await clientIp();
  // Signed-in class members may trigger new vocalisations freely; anonymous
  // visitors (public pages) get a small budget, then cache-only answers.
  const allowProvider = auth ? rateLimit(`nikud:u:${auth.userId}`, 120, 60_000) : rateLimit(`nikud:ip:${ip}`, 12, 60_000);
  return NextResponse.json({ map: await vocalize(list, allowProvider, await protectedNames()) });
}

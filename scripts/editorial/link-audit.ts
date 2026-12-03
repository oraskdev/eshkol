import type { PrismaClient } from "@prisma/client";
import { PUBLIC_PATHS, SITE } from "../../src/lib/public-site";
// Only public, repository-owned URLs enter the sample. The crawler never carries cookies.
export async function auditPublicLinks(db: PrismaClient, now = new Date()) {
  const day = now.toISOString().slice(0, 10),
    key = "link-audit-" + day;
  if (await db.editorialOpportunity.findUnique({ where: { key } })) return;
  const articles = await db.publication.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: now } },
    select: { channel: true, slug: true },
    orderBy: { slug: "asc" },
  });
  const paths = [
    ...PUBLIC_PATHS,
    ...articles.map((a) => "/" + a.channel + "/" + a.slug),
  ];
  const offset = Math.floor(+now / 86400000) * 12;
  const failures: string[] = [];
  for (let i = 0; i < Math.min(paths.length, 12); i++) {
    const path = paths[(offset + i) % paths.length],
      url = SITE + path;
    try {
      const res = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: {
          "User-Agent":
            "KitaAlef-Public-QA (+https://kitaalef.com/news/editorial)",
        },
      });
      if (
        res.status !== 200 ||
        res.headers.get("x-robots-tag")?.includes("noindex")
      )
        throw Error("HTTP " + res.status);
      const html = await res.text();
      if (
        !html.includes('rel="canonical" href="' + url + '"') &&
        !(path === "/" && html.includes('rel="canonical" href="' + SITE + '"'))
      )
        throw Error("canonical");
    } catch {
      failures.push(path);
    }
  }
  await db.editorialOpportunity.upsert({
    where: { key },
    create: {
      key,
      cluster: "site-health",
      query: day,
      state: failures.length ? "CHECK_LINKS" : "HEALTHY",
      source: SITE + "/sitemap.xml",
      reason: failures.length
        ? failures.join(", ")
        : "Daily rotating sample passed HTTP, robots headers and canonical checks.",
      assessedAt: now,
    },
    update: {},
  });
  if (failures.length)
    console.warn("KitaRadar public link review", day, failures.length);
}

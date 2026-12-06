import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { XMLParser } from "fast-xml-parser";
import { maps } from "../../src/lib/editorial/feeds";
import { SITE } from "../../src/lib/public-site";

const headers = {
  "User-Agent": "KitaAlef-Public-QA (+https://kitaalef.com/news/editorial)",
};
// 5xx while Render switches instances: skip this run quietly; the next run resumes from the saved cursor.
class Transient extends Error {
  constructor(path: string, status: number) {
    super("Transient public route " + path + " HTTP " + status);
  }
}
async function publicRead(url: string) {
  if (new URL(url).origin !== SITE) throw Error("Foreign destination");
  const response = await fetch(url, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (response.status >= 500)
    throw new Transient(new URL(url).pathname, response.status);
  if (
    !response.ok ||
    (/noindex/i.test(response.headers.get("x-robots-tag") ?? "") &&
      !url.endsWith("/progress"))
  )
    throw Error(
      "Unavailable public route " +
        new URL(url).pathname +
        " HTTP " +
        response.status,
    );
  return response.text();
}
const parser = new XMLParser({
  isArray: (name) => name === "sitemap" || name === "url",
});
export async function verifyEditionRelease(db: PrismaClient) {
  const commit = process.env.RENDER_GIT_COMMIT;
  if (!commit || !/^[a-f0-9]{40}$/.test(commit)) return;
  const key = "release-crawl-" + commit;
  const state = await db.editorialOpportunity.findUnique({ where: { key } });
  if (state?.state === "VERIFIED") return;
  const body = await publicRead(SITE + "/api/editorial/progress").catch(
    (error) => {
      if (error instanceof Transient) return null;
      throw error;
    },
  );
  if (body === null) return;
  const progress = JSON.parse(body);
  if (progress.release !== commit) return; // Deployment may be starting before traffic switches.
  // The publisher can add pages during a crawl. Pin this revision's actual
  // sitemap inventory once so a growing catalogue cannot invalidate the cursor.
  const manifestKey = "release-inventory-" + commit;
  let manifest = await db.editorialOpportunity.findUnique({
    where: { key: manifestKey },
    select: { reason: true },
  });
  if (!manifest) {
    const paths = await snapshotPaths().catch((error) => {
      if (error instanceof Transient) return null;
      throw error;
    });
    if (!paths) return;
    await db.editorialOpportunity.createMany({
      data: [
        {
          key: manifestKey,
          cluster: "release-inventory",
          query: commit,
          source: SITE + "/sitemap.xml",
          state: "CAPTURED",
          reason: JSON.stringify(paths),
        },
      ],
      skipDuplicates: true,
    });
    manifest = await db.editorialOpportunity.findUniqueOrThrow({
      where: { key: manifestKey },
      select: { reason: true },
    });
  }
  const ordered = JSON.parse(manifest.reason) as string[];
  const signature = createHash("sha256")
    .update(ordered.join("\n"))
    .digest("hex");
  const saved = state?.reason ? JSON.parse(state.reason) : null;
  let cursor = saved?.signature === signature ? saved.cursor : 0;
  let previous = state?.reason;
  // Store a cursor after each small group. Overlapping workers can repeat reads; a stale worker cannot overwrite progress.
  while (cursor < ordered.length) {
    const end = Math.min(cursor + 12, ordered.length);
    for (let i = cursor; i < end; i++) {
      const address = ordered[i],
        page = await publicRead(address);
      const canonical = /<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/.exec(
        page,
      )?.[1];
      if (
        !canonical ||
        new URL(canonical).href !== new URL(address).href ||
        /<meta\b[^>]*name="robots"[^>]*content="[^"]*\b(?:noindex|none)\b/i.test(
          page,
        )
      )
        throw Error(
          "Public canonical check failed " + new URL(address).pathname,
        );
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    cursor = end;
    const reason = JSON.stringify({
      signature,
      cursor,
      total: ordered.length,
      release: commit,
      ...(end === ordered.length ? { counts: progress.counts } : {}),
    });
    const values = {
      state: cursor === ordered.length ? "VERIFIED" : "RUNNING",
      reason,
      assessedAt: new Date(),
    };
    if (previous === undefined) {
      const claim = await db.editorialOpportunity.createMany({
        data: [
          {
            ...values,
            key,
            cluster: "release-crawl",
            query: commit,
            source: SITE + "/sitemap.xml",
          },
        ],
        skipDuplicates: true,
      });
      if (!claim.count) return;
    } else {
      const claim = await db.editorialOpportunity.updateMany({
        where: { key, reason: previous },
        data: values,
      });
      if (!claim.count) return;
    }
    previous = reason;
  }
  console.log("KitaAlef verified release canonicals", commit, ordered.length);
  console.log(
    "KitaAlef public release inventory",
    JSON.stringify({
      release: commit,
      distinctPublicCanonicals: ordered.length,
      observedAt: progress.asOf,
      counts: progress.counts,
      reviewedEditionsLive: progress.reviewedEditionsLive,
      mappedIntents: progress.mappedIntents,
      registeredNewsSources: progress.registeredNewsSources,
    }),
  );
}

async function snapshotPaths() {
  const index = parser.parse(await publicRead(SITE + "/sitemap.xml"))
    .sitemapindex.sitemap as { loc: string }[];
  const expected = new Set(maps);
  const paths = new Set<string>();
  for (const { loc } of index) {
    const match = /^\/sitemaps\/([a-z-]+?)(?:-[0-9]+)?\.xml$/.exec(
      new URL(loc).pathname,
    );
    if (!match || !maps.includes(match[1]))
      throw Error("Invalid sitemap category");
    expected.delete(match[1]);
    const entries = parser.parse(await publicRead(loc)).urlset.url ?? [];
    for (const row of entries) {
      if (match[1] === "recent-news") continue;
      if (paths.has(row.loc) || new URL(row.loc).origin !== SITE)
        throw Error("Duplicate or foreign canonical");
      paths.add(row.loc);
    }
  }
  if (expected.size || !paths.size) throw Error("Incomplete sitemap index");
  return [...paths].sort();
}

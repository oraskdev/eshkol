import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import { categories } from "@/lib/editorial/categories";
import { SITE } from "@/lib/public-site";

export const dynamic = "force-dynamic";

// This is a read-only acceptance export. Include only real reviews for the
// exact edition currently published, independently reproducible by a public crawler.
export async function GET() {
  const [guides, receipts] = await Promise.all([
    prisma.publication.findMany({
      where: {
        channel: "magazine",
        status: "PUBLISHED",
        version: { startsWith: "edition-assisted-" },
        publishedAt: { lte: new Date() },
      },
      select: { slug: true, category: true, version: true },
      orderBy: { slug: "asc" },
    }),
    prisma.editorialOpportunity.findMany({
      where: { cluster: "assisted-guides", state: "PUBLISHED" },
      select: { canonical: true, reason: true, assessedAt: true },
    }),
  ]);
  const byPath = new Map(receipts.map((row) => [row.canonical, row]));
  const sample = Object.fromEntries(
    Object.keys(categories).map((category) => {
      const eligible = guides.flatMap((g) => {
        if (g.category !== category) return [];
        const path = "/magazine/" + g.slug,
          audit = byPath.get(path);
        if (!audit) return [];
        try {
          const record = JSON.parse(audit.reason);
          if (
            record.version !== g.version ||
            typeof record.review !== "string" ||
            record.review.length < 30
          )
            return [];
          return [
            {
              canonical: SITE + path,
              edition: g.version,
              reviewedAt: audit.assessedAt,
              reviewSha256: createHash("sha256")
                .update(record.review)
                .digest("hex"),
            },
          ];
        } catch {
          return [];
        }
      });
      return [
        category,
        { eligible: eligible.length, sample: eligible.slice(0, 10) },
      ];
    }),
  );
  return Response.json(
    {
      asOf: new Date().toISOString(),
      method:
        "Independent model review of the complete versioned article against its teaching source. Approval requires all six verdicts, including a specific explanatory review. Public edition is independently visible on its canonical article.",
      requirements: [
        "useful",
        "factual",
        "safe",
        "original",
        "solutionsChecked",
        "distinctIntent",
      ],
      categories: sample,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=120",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}

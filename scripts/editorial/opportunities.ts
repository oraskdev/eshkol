import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { PrismaClient } from "@prisma/client";
import mappings from "../../content/seo/mappings.json";

type IntentRow = {
  id: string;
  cluster: string;
  primary: string;
  required_value: string;
  grade?: string;
};
const canonicals: Record<string, string[]> = mappings;

// Weekly assessment is deterministic. Only an explicit, content-checked association becomes MAPPED.
// The source file retains the unmeasured volume and every spelling variant.
export async function assessOpportunities(db: PrismaClient, now = new Date()) {
  return db.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(648726)::text`;
      const raw = readFileSync("content/seo/keyword-research.jsonl", "utf8");
      const revision = createHash("sha256")
        .update(raw)
        .update(JSON.stringify(mappings))
        .digest("hex");
      const key = "assessment-" + revision;
      const marker = await tx.editorialOpportunity.findUnique({
        where: { key },
      });
      if (marker && +now - +marker.assessedAt < 7 * 86400000) return 0;
      const input = raw
        .trim()
        .split("\n")
        .map((s) => JSON.parse(s) as IntentRow);
      const rows = input.map((r) => {
        const target = canonicals[r.id];
        return {
          key: r.id,
          cluster: r.cluster,
          query: r.primary,
          state: target
            ? "MAPPED"
            : r.grade
              ? "CURRICULUM_CHECK"
              : "NEEDS_EVIDENCE",
          reason: target?.[1] ?? r.required_value,
          canonical: target?.[0] ?? null,
          source: "content/seo/keyword-research.jsonl#" + r.id,
          assessedAt: now,
        };
      });
      await tx.editorialOpportunity.createMany({
        data: rows,
        skipDuplicates: true,
      });
      for (const row of rows.filter((r) => r.state === "MAPPED"))
        await tx.editorialOpportunity.updateMany({
          where: {
            key: row.key,
            state: { in: ["CURRICULUM_CHECK", "NEEDS_EVIDENCE", "MAPPED"] },
          },
          data: row,
        });
      await tx.editorialOpportunity.upsert({
        where: { key },
        create: {
          key,
          cluster: "assessment",
          query: "Weekly intent coverage",
          source: "editorial registry",
          reason: "Inventory and mappings revision",
          state: "CHECKED",
          assessedAt: now,
        },
        update: { assessedAt: now },
      });
      return rows.length;
    },
    { timeout: 30000 },
  );
}

// Source-derived opportunities extend the supplied inventory. Unverified news never becomes a guide automatically.
export async function recordDiscovery(
  db: PrismaClient,
  key: string,
  query: string,
  source: string,
  now: Date,
) {
  await db.editorialOpportunity.upsert({
    where: { key: "feed-" + key },
    create: {
      key: "feed-" + key,
      cluster: "official-feed",
      query,
      source,
      state: "NEEDS_EVIDENCE",
      reason:
        "Confirm the event date, rights, audience, existing coverage and an independently useful educational task.",
      assessedAt: now,
    },
    update: {},
  });
}

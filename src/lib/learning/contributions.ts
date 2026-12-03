import { createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { findResource } from "./catalog";
const paragraph = z.string().trim().min(35).max(800);
export const communityMaterial = z.object({
  title: z.string().trim().min(8).max(110),
  credit: z.string().trim().min(2).max(45),
  intro: paragraph,
  method: paragraph,
  example: paragraph,
  check: paragraph,
  resource: z.string().refine((s) => !!findResource(s)),
});
const permission = "original-community-permission-2026-12";
export async function submitContribution(
  account: { id: string; verifiedAt: Date | null },
  input: unknown,
  consent: boolean,
) {
  if (!account.verifiedAt || !consent) return 403;
  const parsed = communityMaterial.safeParse(input);
  if (!parsed.success) return 400;
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${account.id} FOR UPDATE`;
    if (
      (await tx.learningContribution.count({
        where: { ownerId: account.id, status: "PENDING" },
      })) >= 3
    )
      return 429;
    await tx.learningContribution.create({
      data: { ownerId: account.id, material: parsed.data, consent: permission },
    });
    return 201;
  });
}
export async function decideContribution(
  id: string,
  reviewerId: string,
  decision: "approve" | "reject",
  reviewed: boolean,
) {
  if (decision === "approve" && !reviewed) return false;
  return prisma.$transaction(async (tx) => {
    const c = await tx.learningContribution.findUnique({ where: { id } });
    if (!c) return false;
    // Account removal and publication use the same lock order to avoid orphaning a public byline.
    await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${c.ownerId} FOR UPDATE`;
    const claimed = await tx.learningContribution.updateMany({
      where: { id, status: "PENDING", consent: permission },
      data: { status: decision === "approve" ? "APPROVED" : "REJECTED" },
    });
    if (!claimed.count) return false;
    const slug = "community-" + id;
    if (decision === "approve") {
      const m = communityMaterial.parse(c.material),
        version = createHash("sha256")
          .update(JSON.stringify(m))
          .digest("hex")
          .slice(0, 16);
      await tx.publication.create({
        data: {
          slug,
          channel: "magazine",
          category: "teachers",
          title: m.title,
          intro: m.intro,
          resource: m.resource,
          origin: "קהילת KitaAlef · " + m.credit,
          sections: [
            { heading: "מה עושים", text: m.method },
            { heading: "דוגמה", text: m.example },
            { heading: "איך בודקים", text: m.check },
          ],
          evidence: [
            {
              url: "https://kitaalef.com/news/editorial",
              method: "Original contributor permission; manually reviewed",
              retrieved: new Date().toISOString(),
            },
          ],
          status: "PUBLISHED",
          version,
          publishedAt: new Date(),
        },
      });
    }
    await tx.editorialRevision.create({
      data: {
        slug,
        operation: "community-" + decision,
        note: "Authenticated editorial review",
        previous: { reviewerId, consent: permission },
      },
    });
    return true;
  });
}

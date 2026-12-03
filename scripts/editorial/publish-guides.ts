import { PrismaClient } from "@prisma/client";
import { readCatalog } from "./catalog";
const db = new PrismaClient();
async function publish() {
  const rows = readCatalog(),
    now = new Date();
  const existing = await db.publication.findMany({
    where: { channel: "magazine" },
    select: { slug: true, version: true, status: true },
  });
  const edited = new Set(
    (
      await db.editorialRevision.findMany({
        distinct: ["slug"],
        select: { slug: true },
      })
    ).map((row) => row.slug),
  );
  const versions = new Map(existing.map((x) => [x.slug, x]));
  await db.$transaction(
    async (tx) => {
      for (const row of rows) {
        const prior = versions.get(row.slug);
        if (!prior)
          await tx.publication.create({
            data: { ...row, status: "PUBLISHED", publishedAt: now },
          });
        else if (
          prior.status === "PUBLISHED" &&
          prior.version !== row.version &&
          !prior.version.startsWith("edition-") &&
          !edited.has(row.slug)
        )
          await tx.publication.update({ where: { slug: row.slug }, data: row });
      }
    },
    { timeout: 90000 },
  );
  console.log(
    "Magazine verified",
    rows.length,
    "published",
    await db.publication.count({
      where: { channel: "magazine", status: "PUBLISHED" },
    }),
  );
}
publish()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

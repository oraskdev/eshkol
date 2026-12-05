import { afterAll, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { publishEditions, readEditions } from "../scripts/editorial/editions";
import { readCatalog } from "../scripts/editorial/catalog";
import { findResource } from "../src/lib/learning/catalog";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import solutions from "../src/lib/learning/worksheet-answers.json";
import { maps } from "../src/lib/editorial/feeds";
const db = new PrismaClient();
afterAll(() => db.$disconnect());

it("has an explicit editorial decision for each supplied group and original phrase", () => {
  const load = (file: string) =>
    readFileSync("content/seo/" + file, "utf8")
      .trim()
      .split("\n")
      .map((s) => JSON.parse(s));
  const research = load("keyword-research.jsonl");
  const reviews = load("assessments.jsonl");
  expect(reviews.map((r) => [r.id, r.primary, r.variants])).toEqual(
    research.map((r) => [r.id, r.primary, r.variants]),
  );
  expect(new Set(reviews.flatMap((r) => [r.primary, ...r.variants])).size).toBe(
    4739,
  );
  expect(
    reviews.every(
      (r) => r.action && r.rationale && r.variantTreatment && r.evidence.length,
    ),
  ).toBe(true);
  expect(maps).toHaveLength(15);
});

it("keeps the original worked guides and independently checks the new numerical keys", () => {
  const guides = readEditions();
  expect(guides.every((r) => findResource(r.data.resource))).toBe(true);
  const lookup = (slug: keyof typeof solutions) =>
    solutions[slug].map((q) => q.answer);
  expect(lookup("hanging-sculpture")[0]).toBe((8 * 15) / 30 + " ניוטון");
  expect(lookup("balance-mystery")[0]).toBe((150 * 12) / 9 + " גרם");
  expect(lookup("trip-seat-plan")[0]).toBe(Math.ceil(43 / 8) + " רכבים");
  expect(lookup("library-cross-tab")[1]).toBe(String(40 - 24 - (14 - 9)));
  expect(worksheets.find((w) => w.slug === "mirror-map-grid")?.topic).toBe(
    "coordinate-reflection",
  );
  expect(lookup("rebuild-mirror-line")[0]).toContain("y=" + (3 + 9) / 2);
  const original = readCatalog().find((r) => r.slug === "credit-average")!;
  expect(
    guides
      .find((r) => r.slug === original.slug)
      ?.data.sections.slice(0, original.sections.length),
  ).toEqual(original.sections);
});

it("resumes approved editions after a restart and leaves held, edited or conflicting articles alone", async () => {
  const rows = readEditions(),
    slugs = rows.map((r) => r.slug);
  const clear = async () => {
    await db.editorialOpportunity.deleteMany({
      where: { key: { in: slugs.map((s) => "edition-" + s) } },
    });
    await db.publication.deleteMany({ where: { slug: { in: slugs } } });
  };
  await clear();
  try {
    const base = readCatalog().find((r) => r.slug === "credit-average")!;
    const publishedAt = new Date("2025-01-01T00:00:00Z");
    await db.publication.create({
      data: { ...base, status: "PUBLISHED", publishedAt },
    });
    const paused = rows.find((r) => r.slug === "choose-the-denominator")!;
    await db.publication.create({
      data: { ...paused.data, slug: paused.slug, status: "REVIEW_REQUIRED" },
    });
    const applied = (
      await Promise.all([publishEditions(db), publishEditions(db)])
    ).flat();
    expect(new Set(applied).size).toBe(applied.length);
    expect(applied).toContain(base.slug);
    expect(applied).not.toContain(paused.slug);
    expect(await publishEditions(db)).toEqual([]);
    expect(
      (await db.publication.findUniqueOrThrow({ where: { slug: base.slug } }))
        .publishedAt,
    ).toEqual(publishedAt);
  } finally {
    await clear();
  }
}, 120_000); // publishes every repository edition twice; grows with the guide library.

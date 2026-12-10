import { afterAll, beforeEach, expect, it } from "vitest";
import { prisma, resetDb } from "./helpers";
import { measuredPublicPath } from "@/lib/growth/public-measurement";
// @ts-expect-error The Pulse integration is JavaScript.
import { periodReport, readReport } from "@/lib/growth/portfolio-pulse.js";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it("accepts published language URLs and rolls other public translations up to their content path", async () => {
  for (const locale of ["en", "ar", "ru"]) {
    expect(await measuredPublicPath("/" + locale)).toBe("/" + locale);
    expect(await measuredPublicPath("/" + locale + "/russian")).toBe("/" + locale + "/russian");
    expect(await measuredPublicPath("/" + locale + "/worksheets")).toBe("/worksheets");
    expect(await measuredPublicPath("/" + locale + "/parent")).toBeNull();
  }
  for (const path of ["/admin", "/en/learn/nonexistent-test-page", "/en?email=private", "/en/en"]) {
    expect(await measuredPublicPath(path)).toBeNull();
  }
});

it("includes stored library, localized and published article traffic in both Pulse reports", async () => {
  const createdAt = new Date(Date.now() - 3600_000);
  const article = { channel: "news", category: "general", title: "Test", intro: "Test",
    sections: [], resource: "", origin: "test", evidence: [], version: "test", publishedAt: createdAt };
  await prisma.publication.createMany({data: [
    { ...article, slug: "live-test-story", status: "PUBLISHED" },
    { ...article, slug: "draft-test-story", status: "DRAFT" },
  ]});
  const paths = ["/", "/en", "/ru/russian", "/worksheets/kindergarten-puppet-name-parcels",
    "/learn/paper-stack-thickness", "/news/live-test-story", "/news/draft-test-story", "/parent", "/en/admin"];
  await prisma.pageView.createMany({data: paths.map((path,i) => ({
    path, visitor: "test-" + (i % 5), createdAt, audience: "public",
  }))});
  expect(await readReport()).toMatchObject({visitors: 5, pageviews: 6});
  const report = await periodReport("7d");
  expect(report).toMatchObject({visitors: 5, pageviews: 6, previousVisitors: 0,
    search: { visitors: 5, pageviews: 6 }});
  expect(report.search.pages).toContainEqual({label: "/worksheets", visitors: 1, pageviews: 1});
  expect(report.search.daily.reduce((n:number, row:{pageviews:number}) => n + row.pageviews, 0)).toBe(6);
});

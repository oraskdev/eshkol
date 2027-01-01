import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { supportingVersion } from "../scripts/editorial/education-news";
import { supportingReceipts } from "../src/lib/growth/news-edition-report";
import { newsAuthor, publicationVariants, newsCopy } from "../src/lib/editorial/news-editions";
import { findResource } from "../src/lib/learning/catalog";
import notices from "../content/news/education-notices.json";
import art from "../content/news/art/versions.json";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const slugs = [
  "milwaukee-music-ai", "winnipeg-halftime-score", "colby-season-diary",
  "exeter-honours-reading", "georgia-degree-path", "utah-attention-diary",
  "milwaukee-lake-evidence", "washu-award-timeline", "exeter-atlas-headlines",
  "utah-evidence-stages",
];
const batch = slugs.map(slug => notices.find(n => n.slug === slug)!);

it("requires the reviewed supporting text and binds its receipt to the primary version", () => {
  const source = {
    url: "https://example.org/programme", title: "Radio & music",
    paragraphHashes: [digest("First source paragraph."), digest("Another sentence.")],
  };
  const html = '<title>Radio &amp; music</title><link rel="canonical" href="https://example.org/programme">' +
    "<p>First source paragraph.</p><p>Another sentence.</p>";
  const version = supportingVersion("one", source, html);
  expect(version).toMatch(/^[a-f0-9]{64}$/);
  expect(supportingVersion("two", source, html)).not.toBe(version);
  for (const changed of ["Radio", "programme", "First", "Another"]) {
    expect(supportingVersion("one", source, html.replace(changed, "changed"))).toBeNull();
  }
  expect(supportingVersion("one", { ...source, paragraphHashes: [] }, html)).toBeNull();
});

it("counts pairs of matching publication receipts without returning links or evidence", () => {
  const n = batch[0];
  const claimHash = digest("review");
  const first = { url: n.url, claimHash };
  const second = { url: n.supportingSource!.url, claimHash };
  const report = (evidence: unknown) => supportingReceipts([{ slug: n.slug, evidence }]);
  expect(report([first, second, second])).toEqual({ required: 1, matched: 1 });
  for (const invalid of [null, [second], [first, first], [first, { ...second, claimHash: digest("old") }],
    [first, { ...second, url: second.url + "?private" }], [{ url: n.url }, { url: second.url }]]) {
    expect(report(invalid)).toEqual({ required: 1, matched: 0 });
  }
  expect(supportingReceipts([])).toEqual({ required: 0, matched: 0 });
  expect(supportingReceipts(batch.map(({ slug }) => ({ slug, evidence: [] })))).toEqual({ required: 5, matched: 0 });
});

it("links ten independently sourced originals to forty matching editions and teaching resources", () => {
  expect(new Set(batch.map(r => r.url)).size).toBe(10);
  expect(newsAuthor).toBe("KitaAlef Team");
  const titles = new Set<string>();
  for (const n of batch) {
    expect(findResource(n.resource), n.slug).toBeTruthy();
    expect(Object.hasOwn(art, n.slug)).toBe(true);
    expect(n.markers.length).toBeGreaterThan(0);
    expect(n.verifiedParagraphHashes).toHaveLength(n.markers.length);
    const variants = publicationVariants({ ...n, channel: "news" });
    expect(variants).toHaveLength(4);
    for (const copy of variants) titles.add(copy.title);
  }
  expect(titles.size).toBe(40);
});

it("keeps the scholarship example distinct from real awards in all four editions", () => {
  const n = notices.find(row => row.slug === "utah-scholarship-questions")!;
  expect(notices.filter(row => row.url === n.url)).toHaveLength(1);
  expect(findResource(n.resource)).toBeTruthy();
  expect(n.verifiedParagraphHashes).toHaveLength(3);
  const editions = publicationVariants({ ...n, channel: "news" });
  expect(editions).toHaveLength(4);
  for (const copy of editions) {
    const body = JSON.stringify(newsCopy(n, copy.language)!.sections).replace(/[, ]/g, "");
    expect(body).toMatch(/מומצאים|fictional|افتراضية|условные/);
    expect(body.match(/\d{4}/g)?.map(Number)).toEqual([8000, 5000, 2000, 8000 - 5000 - 2000, 8000 - 5000]);
  }
});

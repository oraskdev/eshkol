import { afterAll, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { submitIndexNow, indexNowKey } from "../scripts/editorial/indexnow";

const db = new PrismaClient();
afterAll(() => db.$disconnect());
const commit = "a".repeat(40);

function site(urls: string[], release = commit) {
  const posts: { urlList: string[]; key: string }[] = [];
  const fetcher = (async (url: string, init?: RequestInit) => {
    if (url === "https://www.bing.com/indexnow") {
      posts.push(JSON.parse(String(init?.body)));
      return new Response("", { status: 200 });
    }
    if (url.endsWith("/api/editorial/progress")) return Response.json({ release });
    if (url.endsWith("/sitemap.xml"))
      return new Response('<sitemapindex><sitemap><loc>https://kitaalef.com/sitemaps/pages.xml</loc></sitemap></sitemapindex>');
    if (url.endsWith("/sitemaps/pages.xml"))
      return new Response("<urlset>" + urls.map((u) => `<url><loc>${u}</loc></url>`).join("") + "</urlset>");
    throw Error("unexpected " + url);
  }) as typeof fetch;
  return { posts, fetcher };
}

it("sends each sitemap URL once per release, only after the release serves traffic", async () => {
  await db.editorialOpportunity.deleteMany({ where: { key: "indexnow-sent" } });
  expect(indexNowKey()).toMatch(/^[a-f0-9]{32}$/);
  const a = ["https://kitaalef.com/", "https://kitaalef.com/hanukkah"];
  const early = site(a, "b".repeat(40));
  expect(await submitIndexNow(db, early.fetcher, commit)).toBeNull();
  expect(early.posts).toEqual([]);

  const switching = (async () => new Response("", { status: 502 })) as unknown as typeof fetch;
  expect(await submitIndexNow(db, switching, commit)).toBeNull(); // switchover 502 is not a failure

  const flaky = site(a);
  const sitemap502 = (async (url: string, init?: RequestInit) =>
    url.endsWith("/sitemap.xml") ? new Response("", { status: 502 }) : flaky.fetcher(url, init)) as typeof fetch;
  expect(await submitIndexNow(db, sitemap502, commit)).toBeNull(); // sitemap 502 mid-switchover: retry later
  expect(flaky.posts).toEqual([]);

  const first = site(a);
  expect(await submitIndexNow(db, first.fetcher, commit)).toBe(2);
  expect(first.posts[0].urlList).toEqual(a);
  expect(await submitIndexNow(db, first.fetcher, commit)).toBeNull(); // same release: nothing

  const next = site([...a, "https://kitaalef.com/worksheets/grades/1"]);
  expect(await submitIndexNow(db, next.fetcher, "c".repeat(40))).toBeNull(); // new release not serving yet
  const live = site([...a, "https://kitaalef.com/worksheets/grades/1"], "c".repeat(40));
  expect(await submitIndexNow(db, live.fetcher, "c".repeat(40))).toBe(1);
  expect(live.posts[0].urlList).toEqual(["https://kitaalef.com/worksheets/grades/1"]);
  await db.editorialOpportunity.deleteMany({ where: { key: "indexnow-sent" } });
});

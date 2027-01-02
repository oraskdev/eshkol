import { afterAll, expect, it, vi } from "vitest";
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

it("announces one freshly published URL right away and never throws", async () => {
  const { announceUrl, announcePublication } = await import("../scripts/editorial/indexnow");
  const posts: { urlList: string[]; key: string; host: string }[] = [];
  const ok = (async (url: string, init?: RequestInit) => {
    expect(url).toBe("https://www.bing.com/indexnow");
    posts.push(JSON.parse(String(init?.body)));
    return new Response("", { status: 202 });
  }) as typeof fetch;
  expect(await announceUrl("/news/education-abc", ok, commit)).toBe(true);
  expect(posts[0].urlList).toEqual(["https://kitaalef.com/news/education-abc"]);
  expect(posts[0].host).toBe("kitaalef.com");
  expect(posts[0].key).toBe(indexNowKey());
  expect(await announceUrl("/news/x", ok, undefined)).toBe(false); // not a release build
  expect(await announceUrl("https://example.org/news/x", ok, commit)).toBe(false); // foreign host
  const down = (async () => {
    throw Error("network down");
  }) as unknown as typeof fetch;
  expect(await announceUrl("/news/x", down, commit)).toBe(false);
  const refused = (async () => new Response("", { status: 403 })) as unknown as typeof fetch;
  expect(await announceUrl("/news/x", refused, commit)).toBe(false);
  expect(posts.length).toBe(1);
  // Without a release commit in the environment the publish hook is a no-op.
  expect(await announcePublication("news", "education-abc", ok)).toBe(false);
});

it("announces all reviewed editions in one request and drops stale translations", async () => {
  const { announceNewsEditions } = await import("../scripts/editorial/indexnow");
  const { default: notices } = await import("../content/news/education-notices.json");
  const { default: translations } = await import("../content/news/editions.json");
  const row = notices.find(n => Object.hasOwn(translations, n.slug))!;
  const posts: string[][] = [];
  const capture: typeof fetch = async (_, init) => {
    posts.push(JSON.parse(String(init?.body)).urlList);
    return new Response(null, { status: 202 });
  };
  expect(await announceNewsEditions(row, capture, commit)).toBe(true);
  expect(await announceNewsEditions({ ...row, intro: "correction" }, capture, commit)).toBe(true);
  expect(await announceNewsEditions({ ...row, slug: "../admin" }, capture, commit)).toBe(false);
  const path = "/news/" + row.slug;
  expect(posts).toEqual([
    ["", "/ar", "/en", "/ru"].map(prefix => "https://kitaalef.com" + prefix + path),
    ["https://kitaalef.com" + path],
  ]);
});

it("reannounces a known lesson once when its reviewed edit reaches the live sitemap", async () => {
  const key = "indexnow-sent";
  const url = "https://kitaalef.com/learn/independent-events-at-least-one";
  const hash = (await import("node:crypto")).createHash("sha256").update(url).digest("hex").slice(0,12);
  await db.editorialOpportunity.deleteMany({where:{key}});
  try {
    const first = site([url]);
    expect(await submitIndexNow(db,first.fetcher,commit)).toBe(1);
    const posts: string[][] = [];
    async function send(c: string, date: string, status = 200) {
      const fake = site([], c);
      const fetcher: typeof fetch = async (input, init) => {
        if (String(input).endsWith("/sitemaps/pages.xml")) {
          const row = "<url><loc>"+url+"</loc><lastmod>"+date+"</lastmod></url>";
          return new Response("<urlset>"+row+row+"<url><loc>"+url+"?private=1</loc></url></urlset>");
        }
        if (String(input) === "https://www.bing.com/indexnow") {
          posts.push(JSON.parse(String(init?.body)).urlList);
          return new Response(null,{status});
        }
        return fake.fetcher(input,init);
      };
      return submitIndexNow(db,fetcher,c);
    }
    expect(await send("b".repeat(40),"2026-12-16")).toBe(0);
    expect(posts).toHaveLength(0);
    const c = "c".repeat(40);
    await expect(send(c,"2026-12-17",429)).rejects.toThrow("IndexNow HTTP 429");
    const saved = () => db.editorialOpportunity.findUniqueOrThrow({where:{key}});
    expect(JSON.parse((await saved()).reason)).toEqual([hash]);
    expect(await send(c,"2026-12-17",202)).toBe(1);
    expect(await send("d".repeat(40),"2026-12-17")).toBe(0);
    expect(posts).toEqual([[url],[url]]);
    expect(JSON.parse((await saved()).reason)).toEqual([hash,expect.stringMatching(/^r:/)]);
  } finally {
    await db.editorialOpportunity.deleteMany({where:{key}});
  }
});

it.each([200,202])("records HTTP %i for current catalog edits only and preserves receipts on idle releases", async status => {
  const { catalogReceipts, newsCatalogs, indexNowStateKey:key } = await import("../src/lib/growth/news-catalog-receipts");
  const paths = ["/news","/ar/news","/en/news","/ru/news","/news/editorial","/news/old-article"];
  const urls = paths.map(p => "https://kitaalef.com"+p);
  await db.editorialOpportunity.deleteMany({where:{key}});
  const posts: string[][] = [];
  const saved = () => db.editorialOpportunity.findUniqueOrThrow({where:{key}});
  async function send(c:string, result:number, stale:boolean) {
    const fake = site([],c.repeat(40));
    const fetcher: typeof fetch = async (url, init) => {
      if (String(url).endsWith("/sitemaps/pages.xml")) {
        const xml = urls.map((url,i) => {
          const date = stale && i === 0 ? "2026-12-19" : newsCatalogs.find(row=>row.path===paths[i])?.date ?? "2026-12-14";
          return "<url><loc>"+url+"</loc><lastmod>"+date+"</lastmod></url>";
        }).join("");
        return new Response("<urlset>"+xml+xml+"</urlset>");
      }
      if (String(url) === "https://www.bing.com/indexnow") {
        posts.push(JSON.parse(String(init?.body)).urlList);
        return new Response(null,{status:result});
      }
      return fake.fetcher(url,init);
    };
    return submitIndexNow(db,fetcher,c.repeat(40));
  }
  try {
    expect(await submitIndexNow(db,site(urls).fetcher,commit)).toBe(6);
    const initial = (await saved()).reason;
    expect(catalogReceipts(initial).every(r=>!r.ack)).toBe(true);
    await expect(send("b",429,true)).rejects.toThrow("429");
    expect((await saved()).reason).toBe(initial);
    expect(await send("b",status,true)).toBe(3);
    expect(catalogReceipts((await saved()).reason).map(r=>r.ack?.status)).toEqual([undefined,status,status,status]);
    expect(await send("c",status,false)).toBe(1);
    const confirmed=(await saved()).reason;
    expect(catalogReceipts(confirmed).every(r=>r.ack?.status===status)).toBe(true);
    expect(await send("d",status,false)).toBe(0);
    expect((await saved()).reason).toBe(confirmed);
    expect(posts).toEqual([urls.slice(1,4),urls.slice(1,4),[urls[0]]]);
  } finally {
    await db.editorialOpportunity.deleteMany({where:{key}});
  }
});

it.each(["york-documentation-study", "carolina-award-average-bound", "marquette-views-users-sessions", "milwaukee-credentials-count", "leeds-winter-study-access", "georgia-grow-back-campus-design", "science-fair-alumni-grid-questions"])(
  "submits a reviewed classroom addition once for %s with a separate catalog revision", async slug => {
  const { newsReceipts, activityEditions, newsCatalogs, indexNowStateKey:key } = await import("../src/lib/growth/news-catalog-receipts");
  const { createHash } = await import("node:crypto");
  const path = "/en/news/" + slug;
  const url = "https://kitaalef.com" + path;
  const catalog = "https://kitaalef.com/en/news";
  const date = activityEditions.find(row => row.path === path)!.date;
  const catalogDate = newsCatalogs.find(row => row.path === "/en/news")!.date!;
  const urls = [catalog,url,"https://kitaalef.com/en/news/other"];
  await db.editorialOpportunity.deleteMany({where:{key}});
  try {
    expect(await submitIndexNow(db,site(urls).fetcher,commit)).toBe(3);
    const saved = () => db.editorialOpportunity.findUniqueOrThrow({where:{key}});
    const old = JSON.parse((await saved()).reason);
    old.push("r:"+createHash("sha256").update(catalog+"#"+catalogDate).digest("hex").slice(0,12));
    await db.editorialOpportunity.update({where:{key},data:{reason:JSON.stringify(old)}});
    const posts: string[][] = [];
    function send(letter:string, lastmod:string, status:number) {
      const release = letter.repeat(40);
      const fake = site([],release);
      const fetcher: typeof fetch = async (input,init) => {
        if (String(input).endsWith("/sitemaps/pages.xml")) {
          const xml = [...urls,url,url+"?draft=1"].map(u =>
            "<url><loc>"+u+"</loc><lastmod>"+(u===catalog ? catalogDate : lastmod)+"</lastmod></url>").join("");
          return new Response("<urlset>"+xml+"</urlset>");
        }
        if (String(input)==="https://www.bing.com/indexnow") {
          posts.push(JSON.parse(String(init?.body)).urlList);
          return new Response(null,{status});
        }
        return fake.fetcher(input,init);
      };
      return submitIndexNow(db,fetcher,release);
    }
    expect(await send("b","2026-12-18",200)).toBe(1);
    const before = (await saved()).reason;
    await expect(send("c",date,429)).rejects.toThrow("429");
    expect((await saved()).reason).toBe(before);
    expect(await send("c",date,202)).toBe(1);
    expect(await send("d",date,200)).toBe(0);
    expect(posts).toEqual([[catalog],[url],[url]]);
    const final = (await saved()).reason;
    expect(JSON.parse(final)).toEqual(expect.arrayContaining(old));
    expect(newsReceipts(final).activities.filter(row => row.ack)).toMatchObject([{path,ack:{status:202}}]);
  } finally {
    await db.editorialOpportunity.deleteMany({where:{key}});
  }
});

it("only records grade revisions with matching live lastmod, after a successful response", async () => {
  const { gradeCollections, newsReceipts, indexNowStateKey: key } = await import("../src/lib/growth/news-catalog-receipts");
  const grade = gradeCollections.find(row => row.path === "/worksheets/grades/1")!;
  const parents = [4, 5, 6].map(n => "/worksheets/grades/" + n);
  const expected = [grade.path, ...parents.flatMap(p => [p, p + "/study-skills"])];
  const revisions = new Map(gradeCollections.map(row => [row.path, row.date]));
  const urls = [...expected, ...parents.map(p => p + "/statistics"),
    "/worksheets/grades/1/measurement", "/worksheets/unrelated"].map(p => "https://kitaalef.com" + p);
  const clean = () => db.editorialOpportunity.deleteMany({ where: { key } });
  const saved = async () => (await db.editorialOpportunity.findUniqueOrThrow({where: {key}})).reason;
  const live = (release: string, date: string | null, status: number) => {
    const mock = site(urls, release);
    const fetcher = (async (url: string, init?: RequestInit) => {
      if (url.endsWith("/sitemaps/pages.xml")) return new Response("<urlset>" +
        urls.map(u => `<url><loc>${u}</loc><lastmod>${date ?? revisions.get(new URL(u).pathname) ?? "2026-12-29"}</lastmod></url>`).join("") + "</urlset>");
      const res = await mock.fetcher(url, init);
      return init?.method === "POST" ? new Response("", {status}) : res;
    }) as typeof fetch;
    return {fetcher, posts: mock.posts};
  };
  await clean();
  try {
    expect(await submitIndexNow(db, site(urls).fetcher, commit)).toBe(urls.length);
    const second = "b".repeat(40);
    expect(await submitIndexNow(db, live(second, "2026-12-29", 200).fetcher, second)).toBe(0);
    const prior = await saved();
    const third = "c".repeat(40);
    await expect(submitIndexNow(db, live(third, null, 429).fetcher, third)).rejects.toThrow("429");
    expect(await saved()).toBe(prior);
    const ok = live(third, null, 202);
    expect(await submitIndexNow(db, ok.fetcher, third)).toBe(expected.length);
    expect(ok.posts[0].urlList).toEqual(urls.slice(0, expected.length));
    const received = newsReceipts(await saved()).grades.filter(r => r.ack?.status === 202);
    expect(received.map(r => r.path)).toEqual(expected);
    expect(newsReceipts(await saved()).grades.find(r => r.path === grade.path)?.ack?.status).toBe(202);
    const next = "d".repeat(40);
    expect(await submitIndexNow(db, live(next, null, 200).fetcher, next)).toBe(0);
  } finally {
    await clean();
  }
});

it("submits a worksheet edit once, only when the public sitemap matches the revision", async () => {
  const { worksheetEdits } = await import("../src/lib/learning/measurement-revisions");
  const path = "/worksheets/estimate-then-measure-cm-n6";
  const urls = [path, "/worksheets/number-line-jumps"].map(p => "https://kitaalef.com" + p);
  await db.editorialOpportunity.deleteMany({ where: { key: "indexnow-sent" } });
  const initial = site(urls);
  await submitIndexNow(db, initial.fetcher, commit);
  expect(initial.posts[0].urlList).toEqual(urls);
  async function submit(letter: string, date: string, status: number) {
    const release = letter.repeat(40);
    const mock = site(urls, release);
    const fetcher = (async (url: string, init?: RequestInit) => {
      if (url.endsWith("/sitemaps/pages.xml")) {
        return new Response("<urlset>" + urls.map(u =>
          `<url><loc>${u}</loc><lastmod>${date}</lastmod></url>`).join("") + "</urlset>");
      }
      if (url === "https://www.bing.com/indexnow" && status !== 200) return new Response("", { status });
      return mock.fetcher(url, init);
    }) as typeof fetch;
    await submitIndexNow(db, fetcher, release);
    return mock.posts.map(post => post.urlList);
  }
  const date = worksheetEdits[path]!;
  expect(await submit("b", new Date(Date.parse(date) - 1).toISOString(), 200)).toEqual([]);
  await expect(submit("c", date, 503)).rejects.toThrow("IndexNow HTTP 503");
  expect(await submit("c", date, 200)).toEqual([[urls[0]]]);
  expect(await submit("d", date, 200)).toEqual([]);
});

it("names every revised lesson in bounded receipts for a single successful request", async () => {
  const { default: examples } = await import("../src/lib/learning/applied-computing.json");
  const { measurementRevisions } = await import("../src/lib/learning/measurement-revisions");
  const paths = Object.keys(examples).map(slug => "/learn/" + slug);
  const urls = paths.map(p => "https://kitaalef.com" + p);
  const release = "b".repeat(40);
  const mock = site(urls, release);
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const receipts = () => log.mock.calls
    .filter(([label]) => label === "IndexNow lesson revisions")
    .map(([,json]) => JSON.parse(json));
  let available = false;
  const fetcher = (async (url: string, init?: RequestInit) => {
    if (url.endsWith("/sitemaps/pages.xml")) {
      return new Response("<urlset>" + urls.map((u,i) =>
        `<url><loc>${u}</loc><lastmod>${measurementRevisions[paths[i]]}</lastmod></url>`).join("") + "</urlset>");
    }
    if (!available && url === "https://www.bing.com/indexnow") return new Response("", {status:503});
    return mock.fetcher(url, init);
  }) as typeof fetch;
  try {
    await db.editorialOpportunity.deleteMany({ where: { key: "indexnow-sent" } });
    await submitIndexNow(db, site(urls).fetcher, commit);
    await expect(submitIndexNow(db, fetcher, release)).rejects.toThrow("IndexNow HTTP 503");
    expect(receipts()).toEqual([]);
    available = true;
    await submitIndexNow(db, fetcher, release);
    await submitIndexNow(db, fetcher, release);
    expect(mock.posts.map(p => p.urlList)).toEqual([urls]);
    expect(receipts()).toEqual([0,20].map(offset => ({
      commit: release, status:200, count:paths.length, offset, paths:paths.slice(offset,offset+20),
    })));
  } finally {
    log.mockRestore();
    await db.editorialOpportunity.deleteMany({ where: { key: "indexnow-sent" } });
  }
});

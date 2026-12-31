import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import notices from "../content/news/education-notices.json";
import { noticeVersion } from "../scripts/editorial/education-news";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { RecentEditions } from "@/app/(national)/admin/growth/NewsWindow";

vi.mock("server-only", () => ({}));

function fixture(source: string) {
  const n = notices.find(row => row.source === source)!;
  const text = "Reviewed classroom announcement";
  const notice = { ...n, sourceTitle: "A new course", markers: [text],
    verifiedParagraphHashes: [createHash("sha256").update(text).digest("hex")] };
  return {
    notice,
    page: (heading: string, dates: string) =>
      `<link rel="canonical" href="${n.url}">${dates}<main>${heading}<p>${text}</p></main>`,
  };
}

it("requires matching linked Hawaiian article and page dates, headline and reviewed text", () => {
  const { notice: n, page } = fixture("press-hawaii-edu");
  const id = n.url + "#webpage";
  const article = { "@type": "Article", "@id": n.url + "#article", headline: n.sourceTitle,
    mainEntityOfPage: { "@id": id }, datePublished: n.announcedAt };
  const web = { "@type": "WebPage", "@id": id, url: n.url, datePublished: n.announcedAt };
  const html = (nodes: unknown[]) => page("<h1>A new course</h1>",
    `<script type="application/ld+json">${JSON.stringify({"@graph":nodes})}</script>`);
  const valid = html([article, web]);
  expect(noticeVersion(n, valid)).toBeTruthy();
  for (const invalid of [html([article]), html([article, web, web]),
    html([article,{...web,datePublished:"2026-01-01T00:00:00Z"}]),
    html([{...article,headline:"Correction"},web]), html([{...article,mainEntityOfPage:null},web]),
    valid.replace("Reviewed", "Updated"), valid.replace("#article", "#other"),
    valid.replace("<main>", '<meta property="article:published_time" content="invalid"><main>')])
    expect(noticeVersion(n, invalid)).toBeNull();
});

it("checks Utah's article time and distinguishes the site banner from the headline", () => {
  const { notice:n, page } = fixture("press-attheu-utah-edu");
  const ts = Date.parse(n.announcedAt) / 1000;
  const html = page(`<h1>A new course</h1><time class="timeago" datetime="${ts}"></time>`,
    '<h1>@theU</h1><meta property="og:title" content="A new course - @theU">');
  expect(noticeVersion(n, html)).toBeTruthy();
  expect(noticeVersion(n, html.replace(String(ts),String(ts+1)))).toBeNull();
  expect(noticeVersion(n, html.replace(" - @theU",""))).toBeNull();
});

it("requires a single matching Teva article title despite the search heading", () => {
  const {notice:n, page} = fixture("press-teva-org-il");
  const h = '<h1 class="heading__big">A new course</h1>';
  const html = page('<h1 class="sr-only">תוצאות חיפוש</h1>'+h,
    `<meta property="og:title" content="A new course | החברה להגנת הטבע"><meta property="article:published_time" content="${n.announcedAt}">`);
  expect(noticeVersion(n, html)).toBeTruthy();
  expect(noticeVersion(n, html.replace(h,h+h))).toBeNull();
  expect(noticeVersion(n, html.replace(h,""))).toBeNull();
  expect(noticeVersion(n, html.replace("A new course |", "Other |"))).toBeNull();
});

it("counts editions at the exact elapsed 48-hour boundary, including ties and corrections", () => {
  const now = new Date("2026-10-26T02:00:00Z");
  const past = (hours: number) => new Date(+now - hours * 3600000);
  const slugs = ["clemson-historian-flag", "manoa-followup-student-study", "clemson-solar-commute",
    "hilo-hawaiian-word", "hawaii-agriculture-grants", "utah-enamel-sample", "colby-senate-archive"];
  const paper = (index:number, hours:number) => ({
    ...notices.find(n => n.slug === slugs[index])!, channel:"news", publishedAt:past(hours),
  });
  const report = recentEditions(now,[paper(0,48),paper(1,48),{...paper(2,42),title:"Correction"},
    paper(3,48.001),paper(4,-1),{...paper(5,1),channel:"magazine"},{...paper(6,1),publishedAt:null}]);
  expect(report).toMatchObject({stories:3,editions:9,next:now.toISOString(),limited:false});
  for(const row of report.languages) expect(row).toMatchObject({count:row.locale==="he"?3:2,expiring:2});
  const html = renderToStaticMarkup(createElement(RecentEditions,{data:report}));
  expect(html).toContain("/sitemaps/recent-news.xml");
  expect(report.editionHolds).toMatchObject([{
    href: "/news/clemson-solar-commute", needsReview: true, expires: past(-6).toISOString(),
  }]);
  const review = html.match(/<details id="recent-edition-holds">[\s\S]*?<\/details>/)?.[0];
  expect(review).toContain("Correction");
  expect(html.replace(review!, "")).not.toContain("Correction");
  expect(recentEditions(now,[]).next).toBeNull();
  expect(renderToStaticMarkup(createElement(RecentEditions,{data:null}))).toContain('role="status"');
});

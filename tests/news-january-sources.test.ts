import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import notices from "../content/news/education-notices.json";
import { noticeVersion } from "../scripts/editorial/education-news";

function example(announcedAt: string, wall: string, visible: string) {
  const url = "https://www.elon.edu/u/news/" + wall.slice(0, 10).replaceAll("-", "/") + "/example/";
  const paragraph = "Six students received awards.";
  const n = {
    ...notices.find(n => n.source === "press-elon-edu")!,
    url, announcedAt, sourceTitle: "University news", markers: ["students"],
    verifiedParagraphHashes: [createHash("sha256").update(paragraph).digest("hex")],
  };
  const html = `<link rel="canonical" href="${url}">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${n.sourceTitle}">
    <meta property="og:article:published_time" content="${wall}">
    <main><h1>${n.sourceTitle}</h1>
      <p class="header-byline--published-date">${visible}</p><p>${paragraph}</p></main>`;
  return { n, html };
}

test("Elon wall time agrees with the feed instant in winter and summer", () => {
  const { n, html } = example("2026-12-30T15:41:59.000Z", "2026-12-30 10:41:59", "December 30, 2026");
  expect(noticeVersion(n, html)).toBeTruthy();
  const summer = example("2026-07-02T03:30:00Z", "2026-07-01 23:30:00", "July 1, 2026");
  expect(noticeVersion(summer.n, summer.html)).toBeTruthy();
  for (const altered of [
    html.replace("Six", "Five"), html.replace("December 30", "December 31"),
    html.replace("10:41", "11:41"), html.replace("University news", "Other news"),
    html.replace(n.url, n.url + "other/"), html + '<meta property="og:url" content="' + n.url + '">',
    html.replace("10:41", "11:41") + `<meta property="article:published_time" content="${n.announcedAt}">`,
  ]) expect(noticeVersion(n, altered)).toBeNull();
});

test("both occurrences of an ambiguous local publication hour stay held", () => {
  for (const utc of ["05", "06"]) {
    const { n, html } = example(`2026-11-01T${utc}:30:00Z`, "2026-11-01 01:30:00", "November 1, 2026");
    expect(noticeVersion(n, html)).toBeNull();
  }
});

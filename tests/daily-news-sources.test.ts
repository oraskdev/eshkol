import { expect, it } from "vitest";
import { dailyNewsSources } from "../src/lib/growth/news-edition-report";
import notices from "../content/news/education-notices.json";
import { publicationVariants } from "../src/lib/editorial/news-editions";
import { findResource } from "../src/lib/learning/catalog";

const slugs = [
  "qasemi-pharmacy-theory", "maui-preschool-books", "utah-stream-cities",
  "gardner-degree-share", "utah-ski-steering", "hilo-geography-boards",
  "utah-two-guitars", "utah-sardinia-recipes", "meiji-cultural-return", "hawaii-research-list",
];
const rows = slugs.map(slug => notices.find(n => n.slug === slug)!);
it("counts original reports once regardless of alternate editions and secondary evidence", () => {
  const stories = rows.map(row => {
    expect(publicationVariants({ ...row, channel: "news" })).toHaveLength(4);
    expect(findResource(row.resource)).toBeTruthy();
    expect(row.markers.length).toBe(row.verifiedParagraphHashes.length);
    return { slug: row.slug, evidence: [{url:"https://other.invalid/"},{url:row.url},{url:row.url}] };
  });
  expect(dailyNewsSources(stories)).toEqual({unmatched:0, hosts:[
    {host:"attheu.utah.edu",count:5}, {host:"www.hawaii.edu",count:4}, {host:"www.qsm.ac.il",count:1},
  ]});
});
it("keeps unmatched stories in the denominator and never echoes unreviewed links", () => {
  expect(dailyNewsSources([])).toEqual({hosts:[],unmatched:0});
  expect(dailyNewsSources([
    { slug: rows[0].slug, evidence: [null, {url: rows[1].url}] },
    { slug: rows[0].slug, evidence: [{url: rows[0].url + "?draft=private"}] },
    { slug: "unknown", evidence: [{url:rows[1].url}] },
    { slug: rows[1].slug, evidence: null },
  ])).toEqual({hosts:[],unmatched:4});
});

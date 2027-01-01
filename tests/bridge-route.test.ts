import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { BridgeRoute, bridgeDistances } from "../src/components/editorial/BridgeRoute";
import { bridgeRouteTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { GradeResponses } from "../src/app/(national)/admin/growth/GradeSubmissions";
import { gradeCollections, catalogAck, newsReceipts } from "../src/lib/growth/news-catalog-receipts";
import notices from "../content/news/education-notices.json";

vi.mock("server-only", () => ({}));
const original = notices.find(n => n.slug === "berkeley-virtual-city-route")!;
const now = new Date("2026-12-31T12:00:00Z");
const row = { ...original, channel: "news", publishedAt: new Date(+now - 47 * 3600_000) };

// Walk the street grid independently of the formula in the interactive.
function distance(target: number, crossings: number[]) {
  const queue = [[0,2,0]], seen = new Set<number>();
  for (const [x,y,steps] of queue) {
    if (x === 3 && y === target) return steps;
    if (seen.has(10*x+y)) continue;
    seen.add(10*x+y);
    for (const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
      if (a < 0 || a > 3 || b < 1 || b > 4) continue;
      if (x+a === 3 && !crossings.includes(y)) continue;
      queue.push([a,b,steps+1]);
    }
  }
  throw Error("No route");
}

it("matches shortest paths through the grid with either bridge closed or both open", () => {
  for (const destination of [1,2,3,4]) for (const closure of [0,1,4]) {
    const shortest = distance(destination, [1,4].filter(c => c !== closure));
    expect(bridgeDistances(destination, closure)).toEqual({
      top: distance(destination, [1]), bottom: distance(destination, [4]),
      shortest, extra: shortest - distance(destination, [1,4]),
    });
  }
});

it.each(LOCALES)("presents a translated bridge problem and respects corrections in %s", locale => {
  const html = renderToStaticMarkup(createElement(BridgeRoute, {locale}));
  expect(html).toContain(bridgeRouteTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(2);
  expect(html).toMatch(/<strong>[^<]+<bdi>6<\/bdi>/);
  expect(html).toMatch(/<summary>.*D3.*<\/summary><p>.*6/);
  expect(matchNews(row, locale, bridgeRouteTitle[locale])?.slug).toBe(row.slug);
  const links = recentEditions(now, [row]).leavingActivities;
  expect(links.find(link => link.locale === locale)?.href).toBe(localePath(locale, "/news/" + row.slug) + "#bridge-route");
  expect(recentEditions(now, [{...row, sections: []}]).leavingActivities).toEqual([]);
});

it("prioritizes missing and pending receipts without changing the shared ledger", () => {
  const [a, b] = gradeCollections;
  const rows = newsReceipts(JSON.stringify([
    a.marker, catalogAck(a.marker, 200, new Date(a.date)),
    b.marker, catalogAck(b.marker, 202, new Date(b.date)),
  ])).grades;
  const order = rows.map(r => r.path);
  const html = renderToStaticMarkup(createElement(GradeResponses, {rows}));
  const links = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  expect(links.slice(-2)).toEqual([order[1],order[0]]);
  expect(links.slice(0,-2).sort()).toEqual(order.slice(2).sort());
  expect(rows.map(r => r.path)).toEqual(order);
});

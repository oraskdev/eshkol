import { expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { collectSearchRows } from "../src/lib/editorial/search-console";
const origin = "https://kitaalef.com";
const paths = new Set(["/learn/median", "/tools/median"]);
const group = (path: string) => path.split("/")[1];
it("ignores private paths, foreign hosts, search URLs and out-of-registry queries", () => {
  const keys = (path: string, term: string) => ({
    keys: [path, term],
    position: 4,
    impressions: 10,
    clicks: 2,
  });
  const rows = [
    keys(origin + "/learn/median", "median"),
    keys(origin + "/tools/median", "median"),
    keys(origin + "/learn/median", "someone's name"),
    keys(origin + "/admin", "median"),
    keys("https://example.org/learn/median", "median"),
    keys(origin + "/learn/median?q=a", "median"),
  ];
  const metrics = collectSearchRows(
    rows,
    "queries",
    paths,
    new Map([["median", "KW1"]]),
    group,
  );
  expect(metrics.multiple).toEqual([
    {
      keyword: "KW1",
      paths: [
        ["/learn/median", 10],
        ["/tools/median", 10],
      ],
    },
  ]);
});
it("sums page rows per sitemap group with impression-weighted positions", () => {
  const totals = collectSearchRows(
    [{ keys: [origin + "/learn/median"], clicks: 2, impressions: 10, position: 4 }],
    "pages",
    paths,
    new Map(),
    group,
  ).totals;
  expect(totals).toEqual([{ path: "learn", clicks: 2, impressions: 10, positionSum: 40 }]);
});

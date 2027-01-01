import { afterEach, expect, it, vi } from "vitest";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { PUBLIC_PATHS } from "../src/lib/public-site";
import { prisma } from "../src/lib/db";
import {
  indexXML,
  mapXML,
  sitemapFiles,
  sitemapPageSize,
} from "../src/lib/editorial/feeds";
afterEach(() => vi.restoreAllMocks());
it("retains existing filenames and creates an ordinary child only across the size boundary", () => {
  for (const count of [0, 1, sitemapPageSize]) {
    expect(sitemapFiles({ magazine: count })).toContain("magazine");
    expect(sitemapFiles({ magazine: count })).not.toContain("magazine-2");
  }
  expect(
    sitemapFiles({
      news: sitemapPageSize + 1,
      magazine: 2 * sitemapPageSize + 1,
    }),
  ).toEqual(
    expect.arrayContaining([
      "news-2",
      "magazine-2",
      "magazine-3",
      "recent-news",
    ]),
  );
});
it("uses the published inventory in the index and serves a disjoint, ordered overflow page", async () => {
  vi.spyOn(prisma.publication, "groupBy").mockResolvedValue([
    { channel: "magazine", _count: { _all: sitemapPageSize + 1 } },
  ] as never);
  const now = new Date("2026-12-03T10:00:00Z");
  expect(await (await indexXML(now)).text()).toContain(
    "/sitemaps/magazine-2.xml",
  );
  const lookup = vi
    .spyOn(prisma.publication, "findMany")
    .mockResolvedValue([
      {
        slug: "overflow-guide",
        channel: "magazine",
        title: "Guide",
        publishedAt: now,
        updatedAt: now,
      },
    ] as never);
  expect(await (await mapXML("magazine-2", now)).text()).toContain(
    "/magazine/overflow-guide",
  );
  expect(lookup.mock.calls[0][0]).toMatchObject({
    where: {
      channel: "magazine",
      status: "PUBLISHED",
      publishedAt: { lte: now },
    },
    skip: sitemapPageSize,
    take: sitemapPageSize,
    orderBy: [{ slug: "asc" }],
  });
  lookup.mockResolvedValue([]);
  expect((await mapXML("magazine-3", now)).status).toBe(404);
  for (const file of [
    "news-1",
    "news-02",
    "recent-news-2",
    "unknown",
    "site-2",
  ])
    expect((await mapXML(file, now)).status).toBe(404);
});
it("assigns each static canonical to one ordinary child and repeats only recent archive news", async () => {
  const dated = new Date("2026-12-03T10:00:00Z");
  const lookup = vi
    .spyOn(prisma.publication, "findMany")
    .mockResolvedValue([
      {
        slug: "news-example",
        channel: "news",
        title: "A & B",
        publishedAt: dated,
        updatedAt: dated,
      },
    ] as never);
  const files = sitemapFiles({}).filter(
    (m) => !["magazine", "news", "recent-news", "languages"].includes(m),
  );
  const xml = await Promise.all(
    files.map(async (name) => (await mapXML(name)).text()),
  );
  const actual = xml.flatMap((x) =>
    Array.from(
      x.matchAll(/<loc>https:\/\/kitaalef\.com([^<]+)<\/loc>/g),
      (m) => m[1],
    ),
  );
  expect(actual.sort()).toEqual([...PUBLIC_PATHS].sort());
  expect(new Set(actual).size).toBe(actual.length);
  const recent = await (await mapXML("recent-news", dated)).text();
  expect(recent).toContain("A &amp; B");
  expect(lookup.mock.calls.at(-1)?.[0]).toMatchObject({
    take: 1000,
    where: {
      publishedAt: { gte: new Date(+dated - 48 * 3600000), lte: dated },
    },
  });
});

it("exposes the editorial modification date for revised measurement material across builds", async () => {
  // Isolate the manual revision dates from published cards in other fixtures.
  vi.spyOn(prisma.publication, "findFirst").mockResolvedValue(null);
  vi.spyOn(prisma.publication, "findMany").mockResolvedValue([]);
  // Each build has one document per sitemap. Check every URL against that same document.
  const documents = new Map<string, string>();
  for (const [map, path, lastmod] of [
    ["worksheets", "/worksheets/hanukkah-story-kg", "2026-12-28"],
    ["learning", "/learn/story-clue-garden", "2026-12-28"],
    ["learning", "/learn/kindergarten-story-word-from-action", "2026-12-28"],
    ["learning", "/learn/story-ending-change", "2026-12-27"],
    ["learning", "/learn/rhythm-in-names", "2026-12-27"],
    ["learning", "/learn/listen-start-end", "2026-12-27"],
    ["learning", "/learn/listen-copy-turn", "2026-12-27"],
    ["learning", "/learn/pause-and-beat", "2026-12-27"],
    ["worksheets", "/worksheets/story56-tracks", "2026-12-27"],
    ["worksheets", "/worksheets/story56-tent", "2026-12-27"],
    ["worksheets", "/worksheets/story56-bell", "2026-12-27"],
    ["worksheets", "/worksheets/story56-letter", "2026-12-27"],
    ["worksheets", "/worksheets/story56-puppet", "2026-12-27"],
    ["worksheets", "/worksheets/story56-boat", "2026-12-27"],
    ["worksheets", "/worksheets/story56-shade", "2026-12-27"],
    ["worksheets", "/worksheets/story56-parade", "2026-12-27"],
    ["worksheets", "/worksheets/story56-cake", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-station", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-rain", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-zoo", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-kitchen", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-steps", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-snake", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-drum", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-window", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-sea", "2026-12-27"],
    ["worksheets", "/worksheets/sound34-hare", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-bee", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-duck", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-lift", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-cat", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-soup", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-drip", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-horse", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-wind", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-clock", "2026-12-27"],
    ["worksheets", "/worksheets/listen23-train", "2026-12-27"],
    ["learning", "/learn/join-a-refrain", "2026-12-27"],
    ["learning", "/learn/act-out-one-word", "2026-12-27"],
    ["learning", "/learn/choose-a-story-ending", "2026-12-27"],
    ["worksheets", "/worksheets/story23-bear-gate", "2026-12-27"],
    ["worksheets", "/worksheets/story23-wind-hat", "2026-12-27"],
    ["worksheets", "/worksheets/story23-tiny-truck", "2026-12-27"],
    ["worksheets", "/worksheets/story23-rain-boots", "2026-12-27"],
    ["worksheets", "/worksheets/story23-snail-awake", "2026-12-27"],
    ["worksheets", "/worksheets/story23-pillow-bakery", "2026-12-27"],
    ["worksheets", "/worksheets/story23-blanket-tug", "2026-12-27"],
    ["worksheets", "/worksheets/story23-garden-pick", "2026-12-27"],
    ["worksheets", "/worksheets/story23-kitten-ride", "2026-12-27"],
    ["worksheets", "/worksheets/story23-quiet-light", "2026-12-27"],
    ["learning", "/learn/retell-three-moments", "2026-12-27"],
    ["learning", "/learn/why-in-a-story", "2026-12-27"],
    ["learning", "/learn/voices-in-a-story", "2026-12-27"],
    ["worksheets", "/worksheets/story34-paper-boat", "2026-12-27"],
    ["worksheets", "/worksheets/story34-moon-window", "2026-12-27"],
    ["worksheets", "/worksheets/story34-breakfast-knock", "2026-12-27"],
    ["worksheets", "/worksheets/story34-mittens", "2026-12-27"],
    ["worksheets", "/worksheets/story34-wet-bench", "2026-12-27"],
    ["worksheets", "/worksheets/story34-rolling-apple", "2026-12-27"],
    ["worksheets", "/worksheets/story34-sleeping-puppy", "2026-12-27"],
    ["worksheets", "/worksheets/story34-empty-chair", "2026-12-27"],
    ["worksheets", "/worksheets/story34-red-paint", "2026-12-27"],
    ["worksheets", "/worksheets/story34-echo-hill", "2026-12-27"],
    ["learning", "/learn/notice-one-more", "2026-12-27"],
    ["learning", "/learn/inside-and-outside", "2026-12-27"],
    ["learning", "/learn/compare-two-sizes", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-bunny-bus", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-laundry-line", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-window-birds", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-picnic-bowls", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-nesting-cups", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-duck-pond", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-toy-ferry", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-towel-beds", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-foam-towers", "2026-12-27"],
    ["worksheets", "/worksheets/toddler-math-box-doors", "2026-12-27"],
    ["learning", "/learn/five-in-two-groups", "2026-12-27"],
    ["learning", "/learn/repeat-a-pattern-in-motion", "2026-12-27"],
    ["learning", "/learn/length-same-start", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-folding-fingers", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-blanket-hide", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-two-garages", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-five-flowerpots", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-tap-and-wave", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-two-quiet-one-loud", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-shape-train", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-paper-runway", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-block-path-gaps", "2026-12-27"],
    ["worksheets", "/worksheets/math-play-pencil-measure", "2026-12-27"],
    ["learning", "/learn/count-once-at-preschool", "2026-12-27"],
    ["learning", "/learn/more-less-by-pairing", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-sleepy-bears", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-clap-echo", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-laundry-basket", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-five-parking-places", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-picnic-plates", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-books-spread-out", "2026-12-27"],
    ["worksheets", "/worksheets/play-count-hat-shop", "2026-12-27"],
    ["learning", "/learn/story-pause-and-predict", "2026-12-27"],
    ["learning", "/learn/two-events-retell", "2026-12-27"],
    ["worksheets", "/worksheets/tell-drum-pause", "2026-12-27"],
    ["worksheets", "/worksheets/tell-puddle-boot", "2026-12-27"],
    ["worksheets", "/worksheets/tell-puppet-knock", "2026-12-27"],
    ["worksheets", "/worksheets/tell-wind-hat", "2026-12-27"],
    ["worksheets", "/worksheets/tell-sock-pair", "2026-12-27"],
    ["worksheets", "/worksheets/tell-block-bridge", "2026-12-27"],
    ["worksheets", "/worksheets/tell-paper-boat", "2026-12-27"],
    ["worksheets", "/worksheets/road6-routes", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-map-key", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-stop-line", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-missing-distance", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-attention", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-poster", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/road6-message-test", "2027-01-01T09:16:57.135Z"],
    ["learning", "/learn/safer-school-route", "2027-01-01T09:16:57.135Z"],
    ["learning", "/learn/reaction-and-braking", "2027-01-01T09:16:57.135Z"],
    ["learning", "/learn/road-safety-campaign", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/grades/6/road-safety", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/grades/6", "2027-01-01T09:16:57.135Z"],
    ["worksheets", "/worksheets/bike-light-check-table-four-bikes-g3", "2026-12-23"],
    ["learning", "/learn/floating-boat-payload", "2026-12-10"],
    ["tools", "/tools/displaced-volume-per-object", "2026-12-05"],
    ["site", "/about", "2026-12-29"],
    ["games", "/games", "2026-12-29"],
    ["site", "/news", "2026-12-31T19:46:24.471Z"],
    ["languages", "/ar/news", "2026-12-31T19:46:24.471Z"],
    ["languages", "/en/news", "2026-12-31T19:46:24.471Z"],
    ["languages", "/ru/news", "2026-12-31T19:46:24.471Z"],
    ["site", "/stock-market-for-kids", "2026-12-14"],
    ["languages", "/ru/stock-market-for-kids/charts", "2026-12-14"],
    ["languages", "/ar/stock-market-for-kids", "2026-12-14"],
    ["languages", "/en/stock-market-for-kids", "2026-12-14"],
    ["parents", "/parents/gan-prati", "2026-12-14"],
    ["worksheets", "/worksheets/layered-cube-exhibit", "2026-12-14"],
    ["learning", "/learn/merging-sources-grade-eight", "2026-12-15"],
    ["worksheets", "/worksheets/synthesis-crossing", "2026-12-15"],
    ["learning", "/learn/critical-headlines-grade-nine", "2026-12-15"],
    ["learning", "/learn/map-routes-grade-four", "2026-12-15"],
    ["learning", "/learn/reading-sequence-grade-two", "2026-12-15"],
    ["learning", "/learn/grade-three-picture-graph-key", "2026-12-16"],
    ["learning", "/learn/grade-three-scaled-bar-comparison", "2026-12-16"],
    ["worksheets", "/worksheets/plot-bicycles", "2026-12-16"],
    ["worksheets", "/worksheets/plot-notebooks", "2026-12-16"],
    ["worksheets", "/worksheets/plot-cookies", "2026-12-16"],
    ["worksheets", "/worksheets/plot-orchard", "2026-12-16"],
    ["worksheets", "/worksheets/plot-tickets", "2026-12-16"],
    ["worksheets", "/worksheets/plot-studio", "2026-12-16"],
    ["worksheets", "/worksheets/plot-warehouse", "2026-12-16"],
    ["worksheets", "/worksheets/plot-trail", "2026-12-16"],
    ["worksheets", "/worksheets/plot-watering", "2026-12-16"],
    ["worksheets", "/worksheets/plot-festival", "2026-12-16"],
    ["learning", "/learn/habitat-needs-evidence", "2026-12-16"],
    ["learning", "/learn/habitat-change-solutions", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-snail", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-reed", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-seedling", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-tadpole", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-nectar", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-meadow", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-crossing", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-shade", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-puddle", "2026-12-16"],
    ["worksheets", "/worksheets/habitat-nest", "2026-12-16"],
    ["learning", "/learn/weather-season-chart", "2026-12-16"],
    ["learning", "/learn/weather-climate-regions", "2026-12-16"],
    ["worksheets", "/worksheets/weather-rain", "2026-12-16"],
    ["worksheets", "/worksheets/weather-wind", "2026-12-16"],
    ["worksheets", "/worksheets/weather-thermometer", "2026-12-16"],
    ["worksheets", "/worksheets/weather-clouds", "2026-12-16"],
    ["worksheets", "/worksheets/weather-gauges", "2026-12-16"],
    ["worksheets", "/worksheets/weather-coasts", "2026-12-16"],
    ["worksheets", "/worksheets/weather-seasons", "2026-12-16"],
    ["worksheets", "/worksheets/weather-islands", "2026-12-16"],
    ["worksheets", "/worksheets/weather-fog", "2026-12-16"],
    ["worksheets", "/worksheets/weather-snow", "2026-12-16"],
    ["learning", "/learn/motion-repeat-pattern", "2026-12-17"],
    ["learning", "/learn/pushes-in-balance", "2026-12-17"],
    ["worksheets", "/worksheets/motion-swing", "2026-12-17"],
    ["worksheets", "/worksheets/motion-bowl", "2026-12-17"],
    ["worksheets", "/worksheets/motion-beacon", "2026-12-17"],
    ["worksheets", "/worksheets/motion-train", "2026-12-17"],
    ["worksheets", "/worksheets/motion-wheel", "2026-12-17"],
    ["worksheets", "/worksheets/motion-cart", "2026-12-17"],
    ["worksheets", "/worksheets/motion-ribbons", "2026-12-17"],
    ["worksheets", "/worksheets/motion-sail", "2026-12-17"],
    ["worksheets", "/worksheets/motion-track", "2026-12-17"],
    ["worksheets", "/worksheets/motion-fair", "2026-12-17"],
    ["learning", "/learn/moon-earth-orbit-model", "2026-12-17"],
    ["learning", "/learn/planet-order-map", "2026-12-17"],
    ["worksheets", "/worksheets/grades/3/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/4/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/5/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/6/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/7/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/8/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/grades/9/astronomy", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-buttons", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-stations", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-window", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-repair", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-actors", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-gaps", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-route", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-proof", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-pairs", "2026-12-17"],
    ["worksheets", "/worksheets/sky3-signals", "2026-12-17"],
    ["learning", "/learn/animal-group-survival", "2026-12-17"],
    ["learning", "/learn/plant-growth-evidence", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-alarm", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-crumb", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-shelter", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-watch", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-pond", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-ruler", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-leaves", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-labels", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-repeat", "2026-12-17"],
    ["worksheets", "/worksheets/bio3-diary", "2026-12-17"],
    ["worksheets", "/worksheets/grades/3/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/4/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/5/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/6/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/7/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/8/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/9/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/10/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/11/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/12/biology", "2026-12-17"],
    ["worksheets", "/worksheets/grades/3/science", "2026-12-19"],
    ["learning", "/learn/map-compass-neighbours", "2026-12-17"],
    ["learning", "/learn/map-symbols-and-keys", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-post", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-detour", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-meeting", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-water", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-island", "2026-12-17"],
    ["worksheets", "/worksheets/geo3-keys", "2026-12-17"],
    ["worksheets", "/worksheets/grades/3/geography", "2026-12-17"],
    ["learning", "/learn/material-property-clues", "2026-12-19"],
    ["learning", "/learn/shapes-of-matter", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-locker", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-harbour", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-thermometer", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-containers", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-rice", "2026-12-19"],
    ["worksheets", "/worksheets/chem3-tilt", "2026-12-19"],
    ["worksheets", "/worksheets/grades/3/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/7/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/8/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/9/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/10/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/11/chemistry", "2026-12-19"],
    ["worksheets", "/worksheets/grades/12/chemistry", "2026-12-19"],
    ["learning", "/learn/mixtures-after-rest", "2026-12-20"],
    ["learning", "/learn/closed-mixture-mass", "2026-12-20"],
    ["worksheets", "/worksheets/chem4-layers", "2026-12-20"],
    ["worksheets", "/worksheets/chem4-grains", "2026-12-24"],
    ["worksheets", "/worksheets/chem4-sieve", "2026-12-20"],
    ["worksheets", "/worksheets/chem4-jar", "2026-12-20"],
    ["worksheets", "/worksheets/chem4-cap", "2026-12-20"],
    ["worksheets", "/worksheets/chem4-tray", "2026-12-20"],
    ["worksheets", "/worksheets/grades/4/chemistry", "2026-12-20"],
    ["learning", "/learn/separate-by-property", "2026-12-20"],
    ["learning", "/learn/find-dissolved-solids", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-magnet", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-mesh", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-float", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-crystals", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-residue", "2026-12-20"],
    ["worksheets", "/worksheets/chem5-drops", "2026-12-20"],
    ["worksheets", "/worksheets/grades/5/chemistry", "2026-12-20"],
    ["learning", "/learn/identify-mixtures-grade-six", "2026-12-20"],
    ["worksheets", "/worksheets/chem6-labels", "2026-12-20"],
    ["worksheets", "/worksheets/chem6-depth", "2026-12-20"],
    ["worksheets", "/worksheets/chem6-salinity", "2026-12-20"],
    ["worksheets", "/worksheets/grades/6/chemistry", "2026-12-20"],
    ["learning", "/learn/waves-crest-spacing", "2026-12-21"],
    ["learning", "/learn/motion-energy-evidence", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-peaks", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-amplitude", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-float", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-cart", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-collision", "2026-12-21"],
    ["worksheets", "/worksheets/physics4-warmth", "2026-12-21"],
    ["worksheets", "/worksheets/grades/4/physics", "2026-12-21"],
    ["learning", "/learn/gravity-local-down", "2026-12-22"],
    ["learning", "/learn/shadow-tracks-in-the-yard", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-globe", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-toss", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-plumb", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-compass", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-cloud", "2026-12-22"],
    ["worksheets", "/worksheets/physics5-chalk", "2026-12-22"],
    ["worksheets", "/worksheets/grades/5/physics", "2026-12-22"],
    ["learning", "/learn/driveway-stop-and-check", "2026-12-22"],
    ["learning", "/learn/parking-lot-walk-together", "2026-12-22"],
    ["learning", "/learn/booster-seat-until-eight", "2026-12-22"],
    ["learning", "/learn/helmet-fit-eyes-ears-mouth", "2026-12-22"],
    ["worksheets", "/worksheets/road3-gate", "2026-12-22"],
    ["worksheets", "/worksheets/road3-clues", "2026-12-22"],
    ["worksheets", "/worksheets/road3-route", "2026-12-22"],
    ["worksheets", "/worksheets/road3-lost", "2026-12-22"],
    ["worksheets", "/worksheets/helmet-three-checks-n36", "2026-12-22"],
    ["worksheets", "/worksheets/helmet-fix-it-cases-n36", "2026-12-22"],
    ["worksheets", "/worksheets/booster-family-cards-n36", "2026-12-22"],
    ["worksheets", "/worksheets/booster-short-trip-n36", "2026-12-22"],
    ["worksheets", "/worksheets/booster-seat-true-false-t19", "2026-12-22"],
    ["worksheets", "/worksheets/bike-helmet-fit-check-game-t22", "2026-12-22"],
    ["worksheets", "/worksheets/grades/3/road-safety", "2026-12-22"],
    ["learning", "/learn/crosswalk-clear-view", "2026-12-22"],
    ["learning", "/learn/intersection-turning-traffic", "2026-12-22"],
    ["learning", "/learn/bike-lights-reflect", "2026-12-22"],
    ["worksheets", "/worksheets/road4-view", "2026-12-22"],
    ["worksheets", "/worksheets/road4-detour", "2026-12-22"],
    ["worksheets", "/worksheets/road4-turns", "2026-12-22"],
    ["worksheets", "/worksheets/road4-signal", "2026-12-22"],
    ["worksheets", "/worksheets/bike-light-colors-check-n13", "2026-12-22"],
    ["worksheets", "/worksheets/reflector-flashlight-test-n13", "2026-12-22"],
    ["worksheets", "/worksheets/bike-lights-detective-t18", "2026-12-22"],
    ["worksheets", "/worksheets/grades/4/road-safety", "2026-12-22"],
    ["learning", "/learn/school-bus-boarding", "2026-12-22"],
    ["learning", "/learn/school-bus-safe-exit", "2026-12-22"],
    ["worksheets", "/worksheets/road5-boarding", "2026-12-22"],
    ["worksheets", "/worksheets/road5-waiting", "2026-12-22"],
    ["worksheets", "/worksheets/road5-exit", "2026-12-22"],
    ["worksheets", "/worksheets/road5-lost-item", "2026-12-22"],
    ["worksheets", "/worksheets/grades/5/road-safety", "2026-12-22"],
    ["learning", "/learn/test-prep-split-over-days", "2026-12-23"],
    ["learning", "/learn/spaced-repetition-self-testing-schedule", "2026-12-23"],
    ["learning", "/learn/hebrew-month-lengths-molad", "2026-12-23"],
    ["learning", "/learn/graphs-grade-two", "2026-12-16"],
    ["worksheets", "/worksheets/chart-bakery", "2026-12-16"],
    ["worksheets", "/worksheets/chart-kites", "2026-12-16"],
    ["worksheets", "/worksheets/chart-rain", "2026-12-16"],
    ["worksheets", "/worksheets/chart-boats", "2026-12-16"],
    ["worksheets", "/worksheets/chart-mural", "2026-12-16"],
    ["worksheets", "/worksheets/chart-sprouts", "2026-12-16"],
    ["worksheets", "/worksheets/chart-museum", "2026-12-16"],
    ["worksheets", "/worksheets/chart-bookshelf", "2026-12-16"],
    ["worksheets", "/worksheets/chart-relay", "2026-12-16"],
    ["worksheets", "/worksheets/chart-lanterns", "2026-12-16"],
    ["learning", "/learn/data-groups-grade-one", "2026-12-16"],
    ["worksheets", "/worksheets/sort-shoes", "2026-12-16"],
    ["worksheets", "/worksheets/sort-seeds", "2026-12-16"],
    ["worksheets", "/worksheets/sort-library", "2026-12-16"],
    ["worksheets", "/worksheets/sort-picnic", "2026-12-16"],
    ["worksheets", "/worksheets/sort-drum", "2026-12-16"],
    ["worksheets", "/worksheets/sort-bus", "2026-12-16"],
    ["worksheets", "/worksheets/sort-ribbons", "2026-12-16"],
    ["worksheets", "/worksheets/sort-birds", "2026-12-16"],
    ["worksheets", "/worksheets/sort-vote", "2026-12-16"],
    ["worksheets", "/worksheets/sort-buttons", "2026-12-16"],
    ["learning", "/learn/argument-writing-grade-six", "2026-12-16"],
    ["worksheets", "/worksheets/argue-shade", "2026-12-16"],
    ["worksheets", "/worksheets/argue-library-hours", "2026-12-16"],
    ["worksheets", "/worksheets/argue-quiet-map", "2026-12-16"],
    ["worksheets", "/worksheets/argue-orchard", "2026-12-16"],
    ["worksheets", "/worksheets/argue-audio-archive", "2026-12-16"],
    ["worksheets", "/worksheets/argue-duet", "2026-12-16"],
    ["worksheets", "/worksheets/argue-pond", "2026-12-16"],
    ["worksheets", "/worksheets/argue-book-ending", "2026-12-16"],
    ["worksheets", "/worksheets/argue-notebook", "2026-12-16"],
    ["worksheets", "/worksheets/argue-market", "2026-12-16"],
    ["worksheets", "/worksheets/argue-photo-credit", "2026-12-16"],
    ["learning", "/learn/fact-or-opinion-grade-five", "2026-12-16"],
    ["worksheets", "/worksheets/read-fair-camera", "2026-12-16"],
    ["worksheets", "/worksheets/read-clock-memory", "2026-12-16"],
    ["worksheets", "/worksheets/read-lunch-review", "2026-12-16"],
    ["worksheets", "/worksheets/read-play-dialogue", "2026-12-16"],
    ["worksheets", "/worksheets/read-seedling-notes", "2026-12-16"],
    ["worksheets", "/worksheets/read-bus-route", "2026-12-16"],
    ["worksheets", "/worksheets/read-river-name", "2026-12-16"],
    ["worksheets", "/worksheets/read-repair-count", "2026-12-16"],
    ["worksheets", "/worksheets/read-poem-voice", "2026-12-16"],
    ["worksheets", "/worksheets/read-sports-sign", "2026-12-16"],
    ["learning", "/learn/editing-for-readers-grade-four", "2026-12-15"],
    ["worksheets", "/worksheets/edit-radio", "2026-12-15"],
    ["worksheets", "/worksheets/edit-seed-library", "2026-12-15"],
    ["worksheets", "/worksheets/edit-lost-scarf", "2026-12-15"],
    ["worksheets", "/worksheets/edit-quiet-hours", "2026-12-15"],
    ["worksheets", "/worksheets/edit-two-entrances", "2026-12-15"],
    ["worksheets", "/worksheets/edit-photo-caption", "2026-12-15"],
    ["worksheets", "/worksheets/edit-demo-order", "2026-12-15"],
    ["worksheets", "/worksheets/edit-book-poll", "2026-12-15"],
    ["worksheets", "/worksheets/edit-tiny-theatre", "2026-12-15"],
    ["worksheets", "/worksheets/edit-water-station", "2026-12-15"],
    ["learning", "/learn/reading-evidence-grade-three", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-small-stage", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-lost-label", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-quiet-map", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-spare-page", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-two-posters", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-faded-path", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-door-sign", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-sound-jar", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-twin-letters", "2026-12-15"],
    ["worksheets", "/worksheets/evidence-last-bus", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-puppet-show", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-silent-bell", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-lunch-bags", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-garden-shifts", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-folding-map", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-station-meeting", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-blue-window", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-library-cart", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-torn-comic", "2026-12-15"],
    ["worksheets", "/worksheets/sequence-name-list", "2026-12-15"],
    ["learning", "/learn/reading-clues-grade-one", "2026-12-15"],
    ["worksheets", "/worksheets/reading-red-thread", "2026-12-15"],
    ["worksheets", "/worksheets/reading-rain-clock", "2026-12-15"],
    ["worksheets", "/worksheets/reading-sand-trail", "2026-12-15"],
    ["worksheets", "/worksheets/reading-bread-note", "2026-12-15"],
    ["worksheets", "/worksheets/reading-seed-window", "2026-12-15"],
    ["worksheets", "/worksheets/reading-spare-chair", "2026-12-15"],
    ["worksheets", "/worksheets/reading-boat-bridge", "2026-12-15"],
    ["worksheets", "/worksheets/reading-tap-code", "2026-12-15"],
    ["worksheets", "/worksheets/reading-page-leaf", "2026-12-15"],
    ["worksheets", "/worksheets/reading-two-baskets", "2026-12-15"],
    ["learning", "/learn/grid-distance-grade-six", "2026-12-15"],
    ["worksheets", "/worksheets/survey-relay", "2026-12-15"],
    ["worksheets", "/worksheets/survey-ridge", "2026-12-15"],
    ["worksheets", "/worksheets/survey-water", "2026-12-15"],
    ["worksheets", "/worksheets/survey-plots", "2026-12-15"],
    ["worksheets", "/worksheets/survey-ferry", "2026-12-15"],
    ["worksheets", "/worksheets/survey-owls", "2026-12-15"],
    ["worksheets", "/worksheets/survey-shadow", "2026-12-15"],
    ["worksheets", "/worksheets/survey-museum", "2026-12-15"],
    ["worksheets", "/worksheets/survey-dig", "2026-12-15"],
    ["worksheets", "/worksheets/survey-post", "2026-12-15"],
    ["learning", "/learn/grid-references-grade-five", "2026-12-15"],
    ["worksheets", "/worksheets/atlas-station", "2026-12-15"],
    ["worksheets", "/worksheets/compass-orchard", "2026-12-15"],
    ["worksheets", "/worksheets/headline-ballot", "2026-12-15"],
    ["learning", "/learn/reading-claims-evidence", "2026-12-14"],
    ["worksheets", "/worksheets/evidence-library", "2026-12-14"],
    ["learning", "/learn/competitive-market-welfare", "2026-12-14"],
    ["worksheets", "/worksheets/market-printing", "2026-12-14"],
    ["learning", "/learn/weekday-clues", "2026-12-14"],
    ["worksheets", "/worksheets/weekday-keys", "2026-12-14"],
    ["learning", "/learn/calendar-month-lengths", "2026-12-14"],
    ["worksheets", "/worksheets/months-mosaic", "2026-12-14"],
    ["learning", "/learn/days-between-dates", "2026-12-14"],
    ["parents", "/parents/kita-alef", "2026-12-15"],
    ["parents", "/parents/kita-bet", "2026-12-15"],
    ["parents", "/parents/kita-gimel", "2026-12-15"],
    ["learning", "/learn/half-quarter-equal-pieces", "2026-12-15"],
    ["learning", "/learn/fair-share", "2026-12-17"],
    ["learning", "/learn/unit-fractions-bigger-denominator", "2026-12-15"],
    ["learning", "/learn/near-doubles-add-one", "2026-12-14"],
    ["learning", "/learn/equals-sign-both-sides", "2026-12-17"],
    ["learning", "/learn/number-line-hops-to-twenty", "2026-12-17"],
    ["learning", "/learn/skip-count-by-fives-ones-digit", "2026-12-14"],
  ]) {
    for (const day of ["2026-12-05", "2027-02-03"]) {
      const key = day + "/" + map;
      let body = documents.get(key);
      if (body === undefined) {
        body = await (await mapXML(map, new Date(day))).text();
        documents.set(key, body);
      }
      expect(body).toContain(path + "</loc><lastmod>" + lastmod + "</lastmod>");
    }
  }
});

it("lists the Arabic and English versions of translated pages with every hreflang alternate", async () => {
  const xml = await (await mapXML("languages")).text();
  expect(xml).toContain("<loc>https://kitaalef.com/ar</loc>");
  expect(xml).toContain("<loc>https://kitaalef.com/en</loc>");
  expect(xml).toContain("<loc>https://kitaalef.com/ru</loc>");
  expect(xml).toContain('hreflang="ru" href="https://kitaalef.com/ru"');
  // The Russian hub for new immigrants is fully translated, so it is listed in every language.
  expect(xml).toContain("<loc>https://kitaalef.com/ru/russian</loc>");
  expect(xml).toContain('hreflang="ru" href="https://kitaalef.com/ru/russian"');
  expect(xml).toContain('hreflang="he" href="https://kitaalef.com/russian"');
  expect(xml).toContain('hreflang="he" href="https://kitaalef.com/"');
  expect(xml).toContain('hreflang="x-default" href="https://kitaalef.com/"');
  expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
});

it("gives Hebrew source pages the same sitemap links as their translations", async () => {
  const hebrew = await (await mapXML("site")).text();
  const versions = await (await mapXML("languages")).text();
  const entries = (xml: string) => Object.fromEntries([...xml.matchAll(/<url><loc>(.*?)<\/loc>(.*?)<\/url>/g)]
    .map(([, url, row]) => [url, row.match(/<xhtml:link[^>]*\/>/g) ?? []]));
  const source = entries(hebrew);
  for (const [url, links] of Object.entries(entries(versions))) {
    expect(links).toHaveLength(5);
    expect(source[url.replace(/\.com\/(en|ar|ru)(\/|$)/, ".com/")]).toEqual(links);
  }
  expect(source["https://kitaalef.com/about"]).toEqual([]);
});

it("dates news hubs from the newest eligible card in each language, even after corrections", async () => {
  // Exercise the case where the card is newer than every reviewed catalog edit.
  const latest = Math.max(...["/news", "/en/news", "/ar/news", "/ru/news"]
    .map(path => Date.parse(measurementRevisions[path]!)));
  const publishedAt = new Date(latest + 60_000);
  const now = new Date(latest + 120_000);
  const { default: notices } = await import("../content/news/education-notices.json");
  const card = notices.find(n => n.slug === "vermont-writing-technology")!;
  const original = vi.spyOn(prisma.publication, "findFirst").mockResolvedValue({publishedAt: now} as never);
  const copies = vi.spyOn(prisma.publication, "findMany")
    .mockResolvedValueOnce(Array.from({length:20}, (_, i) => ({
      ...card, slug: i ? "pending-" + i : card.slug, title: "Corrected", publishedAt: now,
    })) as never)
    .mockResolvedValueOnce([{...card, publishedAt}] as never);
  const site = await (await mapXML("site", now)).text();
  const translations = await (await mapXML("languages", now)).text();
  const where = {channel:"news", status:"PUBLISHED", publishedAt:{lte:now}};
  expect(original).toHaveBeenCalledWith(expect.objectContaining({where}));
  expect(copies).toHaveBeenLastCalledWith(expect.objectContaining({where, cursor:{slug:"pending-19"}, skip:1}));
  expect(site).toContain("/news</loc><lastmod>" + now.toISOString());
  for (const lang of ["en", "ar", "ru"]) {
    expect(translations).toContain("/" + lang + "/news</loc><lastmod>" + publishedAt.toISOString());
  }
});

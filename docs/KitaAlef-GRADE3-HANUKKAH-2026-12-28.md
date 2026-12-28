# Grade 3 Hanukkah reading · December 28, 2026

[PR 775](https://github.com/oraskdev/eshkol/pull/775) reached production and handoff by regular merge `832d3c4665e8a25e7c4e621143b3eae84f1b774d`. Render deployment `dep-dcpdb80m7kps73amst90` went live at 21:48 UTC. The public progress response matched. Both branches began at `3e40b913`, with five evidence files beyond the previous live release `ffd55e65`. Conflicting Grade 6 [PR 724](https://github.com/oraskdev/eshkol/pull/724) remains separate.

## What changed for readers

The [Hebrew story worksheet](https://kitaalef.com/worksheets/hanukkah-story-of-the-holiday) keeps its URL. A short passage now appears with the questions. Children draw and label the find, order three events, correct an exhibit caption and explain how the story would change if the oil had been sufficient for eight days at the outset. The [Grade 3 lesson](https://kitaalef.com/learn/hanukkah-one-jar-eight-days) replaces the connection to [preschool candle counting](https://kitaalef.com/learn/hanukkiah-candles-each-night).

The [passage in Shabbat 21b.10](https://www.sefaria.org/Shabbat.21b.10) is presented as a rabbinic account. The Hebrew source text, title and description matched across checks. [Answer checks](../tests/hanukkah-story.test.ts) distinguish one jar, one expected day, eight days of lighting and the decision the following year. The sequence is ב, ג, א.

The first draft retained the old Grades 1–3 label. Testing showed that the new lesson would introduce two unsupported groups with one worksheet each. The revised inference activity and lesson are both Grade 3. Live Grade 1 and 2 holiday filters returned no cards. The Grade 3 filter returned ten canonical URLs at each of the four levels, with the same ten in their union. No new worksheet URL or eligibility group was added.

## Independent production count

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,081 standalone URLs. The age-matched-source-v1 policy counts 7,069 in eligible groups. Excluding general preschool labels leaves 7,028. Even the subset of 6,528 eligible static printables with distinct task sets and specific age assignments passes every group. The full static catalog has 25,804 task records.

| Measure | Passed | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Age, subject and named difficulty | 2,484 / 2,484 | 1,052 | 0 |
| Unique URL union across difficulties | 621 / 621 | 116 | 0 |

The [age and subject report](../content/completion/worksheet-eligible-status.json) separates 2,150 curriculum-assessment pairs from the denominator. Recounting distinct prompts at each level also gave a minimum of ten. We checked 131 live filtered views covering all 116 unions at the minimum and the three additional groups below.

For every eligible pair, a published source lesson was checked across 272 distinct lesson URLs. A separate check asks whether each static worksheet's own linked lesson covers its age. Grade 3 holidays now passes that check at all four levels. There are 44 links to review, 37 with disjoint ages and seven with partial overlap. All 44 link both ways. Grades 7–9 English reading still fall below ten at four levels each under this narrower static check, which excludes additional nonstatic application papers. Review Grade 7 first. The diagnostic does not change eligibility.

## Print, access and discovery

- TypeScript, 2,145 tests in 199 files, the production build and the [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52386743484) passed. All 13,158 local worksheet PDF footers and 6,579 first-page QR codes decoded to the expected canonical URLs.
- Both two-page signed originals were checked with isolated accounts on the production build. Owner access returned 200, another account 403 and guests 401. Downloads had no-store and noindex. Live action and file checks returned 401 to guests. Authenticated production downloads remain unverified because no production test account was available.
- The public worksheet preview matched the build byte for byte. The lesson preview differed slightly in raster values. Both lesson images measured 839 × 1,186 and showed the same content and watermark. Both public preview codes resolved to the right pages.
- All three pages fit at 320, 390, 430, 768 and 1,440 px. Automated main-content accessibility checks at the extremes found no violations. The 36 contrast checks requiring review measured at least 5.46 to 1. Preview retry, keyboard zoom, focus return, the guest dialog and installed app navigation to stage one passed.
- All three public pages had canonical metadata and December 28 sitemap dates. Filter results were noindex. Discovery checked all 15 current child sitemaps. The homepage matched 2,118 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

## Search follow-up

On December 28 at 22:22 UTC, the existing release worker verified 13,089 canonical URLs for this commit. IndexNow logged two submissions. One revision receipt names /learn/hanukkiah-candles-each-night and records HTTP 200. The other path was unidentified. Neither the revised worksheet nor its new lesson has an individual submission receipt.

The December 28 Search Console job logged nine sitemap submissions at 11:25 UTC. The last observed inspection job at 02:50 UTC checked two URLs and reported 7,138 of 13,075 indexed in its inventory. Both preceded this deployment. Authenticated Bing Webmaster reporting was unavailable.

[Release evidence](../content/completion/worksheet-832d3c46-live.json) carries 2,363 active paths, including the three checked here, and 286 additional unresolved paths for the existing quota-limited workflow. No individual Google or Bing indexing verdict was verified for these changes.

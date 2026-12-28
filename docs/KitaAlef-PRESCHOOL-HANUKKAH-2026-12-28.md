# Preschool stories for ages 5–6 · December 28, 2026

[PR 771](https://github.com/oraskdev/eshkol/pull/771) reached production and handoff by regular merge `eed9fe223e3d23fc47fe36ca02b214fd7147026a`. Render deployment `dep-dcp809942hec73e8tu2g` went live at 15:43 UTC. Both branches started at `8b421d1d`, five evidence files beyond the previous live release `d79fa7ba`. [PR 724](https://github.com/oraskdev/eshkol/pull/724) remains open with conflicts and was excluded. No queue, private access, worker or billing changes.

## What changed for children

[Which instrument played behind the screen?](https://kitaalef.com/worksheets/hanukkah-story-kg) keeps its existing address. An adult reads one Hebrew story in four parts. Children can point, speak or mime. First they identify Omer as the singer and Noa as the player. They then find both objects with bells. A round shape and bells identify the hoop. After the switch, a round shape without bells identifies the drum. The answer key explains why the stick fails the shape test. The regression test independently enumerates each object's shape and sound.

The new [two-clue lesson](https://kitaalef.com/learn/story-clue-garden) link is reciprocal. The [former lesson](https://kitaalef.com/learn/kindergarten-story-word-from-action) remains public without the old backlink. The [Department for Education programme](https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study/national-curriculum-in-england-english-programmes-of-study) supports oral inference and prediction for [Year 1, ages 5–6](https://www.gov.uk/national-curriculum). The original Hebrew story uses these skills. The first fetch matched the source digest. The second HTML response differed in bytes but had identical normalized main text.

## Coverage and remaining curriculum work

Independent counts from [production coverage](https://kitaalef.com/api/learning/worksheet-coverage) and the [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) at 15:44 UTC used only age-matched-source-v1. All 7,081 standalone URLs were unique. The eligible set contained 7,069, including 7,028 after dropping generic preschool matches.

| Check | Passed | Exactly ten |
| --- | ---: | ---: |
| Eligible subject, age and level | 2,484 of 2,484 | 1,052 |
| All levels combined by distinct URL | 621 of 621 | 116 |

The separate static check also passed with 6,528 participating papers, distinct task arrays and at least ten different prompts at every eligible level. All 272 source lessons checked for the 621 pairs showed their recorded age band. Keep the 2,150 unsupported or unmapped pairs in [curriculum assessment](../content/completion/worksheet-eligible-status.json) until evidence supports promotion.

For שפה וסיפור at גן 5–6 the public filters returned 20, 20, 23 and 20 results, with 23 unique URLs across levels. General preschool materials account for the additional results. Exactly ten age-specific URLs appeared at each level and in their union. All ten now link to exact-age story lessons, up from nine.

A separate check of each static worksheet's own lesson found 55 age links for review, including 48 with disjoint age ranges and seven with partial overlap. Requiring the exact band on each linked topic leaves 20 level groups below ten across five pairs. Review preschool 5–6 English next, then Grade 3 holidays and Grades 7–9 English reading. The static check excludes the seven additional application sheets documented in the [previous report](KitaAlef-HEBREW-STORY-ORDER-2026-12-28.md). These link reviews do not change the approved denominator.

## Verification

- The production build, 2,137 tests across 197 files and the [browser and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52323052829) passed. Live checks covered RTL layouts at 320, 390, 430, 768 and 1,440 px, keyboard preview, retry, focus return and the signed-out save gate. The installed app opened stage 1. Axe reported no main-region violations. Computed colors for the flagged contrast checks gave a minimum ratio of 5.46 to 1.
- The live worksheet WebP matched the local first page byte for byte. Both live lesson preview QR codes resolved to the correct lesson. The former lesson's raster differed slightly with the same visible text, watermark and footer. The local static audit decoded all 13,158 PDF footers and 6,579 preview codes and checked branding. This run independently solved the four revised tasks.
- Both production guest requests returned 401. An isolated production build served the actual signed worksheet and lesson PDFs to their owners with no-store and noindex. Guests received 401 and another account received 403. No authenticated production test account was available.
- The index and 14 child sitemaps passed. All three edited pages returned 200 with self-canonicals, indexable directives, relevant titles, headings and descriptions and December 28 modification dates. Filter variants stayed noindex and canonicalized to the worksheet catalog. The five homepage links and counts agreed with the catalogs and sitemaps at 2,109 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

## Search follow-up

Search Console recorded nine sitemap submissions at 11:25 UTC and two URL inspections at 02:50 UTC. The pre-release aggregate was 7,138 of 13,075 indexed. No per-page Google or Bing verdict was available for the three changed URLs. The service had no Bing reporting key. Keep 2,342 active paths and 298 other unresolved URLs in the [dated evidence](../content/completion/worksheet-eed9fe22-live.json) for the existing quota-limited workflow.

At 16:18 UTC the release crawler verified 13,080 public canonicals for this commit. IndexNow returned HTTP 200 for the two lesson revisions at 16:18 UTC. The runner tracks individual revisions for lessons and supplied no separate receipt for the existing worksheet URL. Submission alone does not establish indexing.

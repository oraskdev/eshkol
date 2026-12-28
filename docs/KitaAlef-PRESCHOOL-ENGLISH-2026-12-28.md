# English listening for ages 5–6 · December 28, 2026

[PR 773](https://github.com/oraskdev/eshkol/pull/773) reached both production and handoff by regular merge `874ab6804174119842d29e55b2ce3bb575c60b8b`. Render deployment `dep-dcpaoja9lscs73e1d89g` went live at 18:51 UTC. The public progress endpoint confirmed the release. Both branches had started at `bb31ea50`, five evidence files ahead of the previous live release `d5b058d7`. Conflicting Grade 6 [PR 724](https://github.com/oraskdev/eshkol/pull/724) remains separate.

## What children can do

Ten existing Hebrew printables now use spoken English, movement and objects. An adult reads the cues. Children can respond without reading English. Each paper has four different tasks with an answer and an explanation for each. Two reading tags were removed. All ten remain under English for גן 5–6, with the same worksheet addresses.

- [Listening and movement](https://kitaalef.com/learn/preschool-english-actions) links to [the door](https://kitaalef.com/worksheets/en-entrance-door), [clapping](https://kitaalef.com/worksheets/en-orders-clap), [bear and fox](https://kitaalef.com/worksheets/en-people-bear), [placing a toy](https://kitaalef.com/worksheets/en-place-toy) and [changing a song](https://kitaalef.com/worksheets/en-time-song).
- [Listening for clues](https://kitaalef.com/learn/preschool-english-clues) links to [the lost hat](https://kitaalef.com/worksheets/en-lost-hat), [two balls](https://kitaalef.com/worksheets/en-contrast-balls), [choosing fruit](https://kitaalef.com/worksheets/en-choice-fruit), [a picnic invitation](https://kitaalef.com/worksheets/en-missing-picnic) and [identifying a pet](https://kitaalef.com/worksheets/en-evidence-pet).

The two new lessons replace links to Grades 4–6. The [British Council early years course](https://www.britishcouncil.sg/english-courses/kids-teens/early-years) covers ages 3–6. Its normalized paragraphs matched before and after deployment despite differences in the HTML. [British Council guidance for families](https://learnenglishkids.britishcouncil.org/parents/helping-your-child/how-start-teaching-kids-english-home) describes games and routines with familiar objects. [Independent answer expectations](../tests/preschool-english-listening.test.ts) cover the 40 prompts and both lesson practice keys.

## Live coverage and remaining work

The [coverage response](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,081 distinct standalone worksheet URLs. Under `age-matched-source-v1`, 7,069 participate, including 7,028 after excluding general preschool papers. The independent check using only 6,528 eligible static printables with distinct task sets also passed. There were 25,804 task records across the full static catalog.

| Measure | Passed | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible age, subject and named level | 2,484 / 2,484 | 1,052 | 0 |
| All levels combined by distinct URL | 621 / 621 | 116 | 0 |

A separate public HTML check matched 135 filtered views against the API by exact URL set. It covered all 116 groups at the minimum, plus the unions and all four levels for the four pairs flagged below. Grade 3 holidays returned ten per level. Grades 7–9 English reading returned 10, 10, 17 and 10 for each grade.

Every level in the [preschool English catalog](https://kitaalef.com/worksheets?band=%D7%92%D7%9F+5%E2%80%936&subject=%D7%90%D7%A0%D7%92%D7%9C%D7%99%D7%AA) returned the same 13 unique URLs as the all-levels view, including three existing Arabic-language activities. Each revised card linked to the requested stage. Filter responses pointed to the catalog canonical and carried noindex.

All 621 pairs have age-matched evidence across 272 checked live lesson pages. The 38 corrected lesson labels matched public structured data. Keep the 2,150 unsupported or unmapped pairs in [curriculum assessment](../content/completion/worksheet-eligible-status.json) outside the target.

The separate review of each worksheet’s own lesson found **45 links requiring attention**, down from [55](KitaAlef-PRESCHOOL-HANUKKAH-2026-12-28.md). All 45 links work both ways. In 38 cases the ages are disjoint and seven overlap only partly. Requiring the linked lesson itself to cover the exact age leaves 16 static level groups below ten. Grade 3 holidays has nine per level. English reading in Grades 7, 8 and 9 has zero qualifying static sheets per level under this additional check. It excludes the seven application sheets recorded in the earlier audit. Review Grade 3 holidays next. Keep the approved eligibility rule unchanged.

## Print, access and discovery

- The production build and 2,141 tests in 198 files passed, as did [Chromium CI](https://github.com/oraskdev/eshkol/actions/runs/52356907439/job/161938629030). All 6,579 static previews and all 13,158 PDF page footers decoded to their canonical URLs.
- Ten live first-page watermarked previews matched the build byte for byte. Side-by-side review of the two lesson previews showed the same content, watermark and QR footer despite small raster differences. Each live preview QR matched its destination.
- Live guest requests for actions and files returned 401 for all twelve resources. With no authenticated production test account, the isolated production build supplied the signed originals. Each returned 200 for its owner, 403 across accounts and 401 for guests. Each two-page PDF had the correct footer codes and the response carried no-store and noindex. Authenticated production downloads remain unverified.
- All 22 pages fit at 320, 390, 430, 768 and 1,440 px in RTL. Main-content axe runs at the two extremes found no violations. The 340 contrast checks requiring review had computed ratios of at least 5.46 to 1, including a conservative watermark bound. Keyboard navigation, retry, dialog dismissal and focus return passed on the sample. The installed PWA opened the selected stage and the guest gate.
- The ten sheets, two new lessons and ten formerly linked lessons returned 200 with self-canonicals, metadata and December 28 sitemap dates. Discovery passed all 15 child sitemaps. The homepage matched the catalogs with 2,114 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

## Search follow-up

At 19:25:53 UTC the existing release job verified 13,085 public canonical URLs for this commit. At 19:25:56 UTC IndexNow logged two submissions. The aggregate log does not identify their paths or distinguish HTTP 200 from 202. No individual worksheet submission was confirmed.

The December 28 Search Console log recorded nine sitemap submissions at 11:25 UTC. The last observed quota-limited inspection job at 02:50 UTC checked two URLs and reported 7,138 of 13,075 indexed across its inventory. Both runs preceded this deployment. No Bing reporting key was available.

[Release evidence](../content/completion/worksheet-874ab680-live.json) carries 2,357 active paths and 288 additional unresolved URLs, including all 22 checked paths in the active set. Keep them for the existing inspection workflow. No individual Google or Bing indexing verdict was verified for these changes.

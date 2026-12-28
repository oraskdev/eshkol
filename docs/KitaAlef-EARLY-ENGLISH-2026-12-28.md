# English listening for Grades 1–3 · December 28, 2026

[PR 767](https://github.com/oraskdev/eshkol/pull/767) reached both branches by regular merge. Render deployment `dep-dcp2q8bbc2fs7392tcc0` went live at 09:49 UTC. The public progress endpoint confirmed `aa5e8b911086db11d41955ddc1a242a06e4263d2` again at 10:25 UTC. [Release evidence](../content/completion/worksheet-aa5e8b91-live.json) includes page metadata, reviewed task digests, print checks, source links and outstanding paths. Conflicting Grade 6 PR 724 remains open and excluded.

## What changed for families

Children can now [listen and act](https://kitaalef.com/learn/english-listen-and-act) or [identify an object from spoken clues](https://kitaalef.com/learn/english-listen-for-clues) with an adult. Each lesson links to five existing printables, replacing links to Grades 4–6 lessons. The ten retained URLs now offer 40 Hebrew tasks with answers and reasoning across four levels. Understanding can be shown by pointing, using objects or speaking. Removed the two reading-specific labels from these oral activities. English remains eligible for all three grades. The subjects eligible in each band and all counts are unchanged.

[British Council guidance](https://learnenglishkids.britishcouncil.org/parents/helping-your-child/how-start-teaching-kids-english-home) supports short sessions, games and household objects. The [course age range](https://learnenglishkids.britishcouncil.org/parents/courses) gives primary-age context. The activities are original. Two reads of the guidance returned identical normalized article text despite varying HTML.

The public filters showed the following distinct English URLs. Every view included the ten revised worksheets. Each level linked its corresponding task. Filter URLs stayed noindex with a collection canonical.

| Grade | Basic | Intermediate | Application | Extension | Unique union |
|---|---:|---:|---:|---:|---:|
| [1](https://kitaalef.com/worksheets/grades/1/english) | 10 | 10 | 11 | 10 | 11 |
| [2](https://kitaalef.com/worksheets/grades/2/english) | 17 | 17 | 18 | 17 | 18 |
| [3](https://kitaalef.com/worksheets/grades/3/english) | 26 | 26 | 30 | 26 | 30 |

## Independent coverage and remaining work

The [API](https://kitaalef.com/api/learning/worksheet-coverage) matched the [sitemap](https://kitaalef.com/sitemaps/worksheets.xml) for 7,081 standalone URLs. Under age-matched-source-v1 all 2,484 difficulty cells and 621 unique URL unions passed. Exactly 1,052 cells and 116 unions are at ten. The [full matrix](../content/completion/worksheet-eligible-status.json) keeps 2,150 unsupported combinations in curriculumReviewByBand. No wildcards count.

The exact-band recount used 7,028 URLs. Restricting it further to 6,528 eligible static papers with distinct task arrays still met every minimum. Each cell also had at least ten distinct level prompts. The structural check covered 25,804 task records. The new answer tests compare each changed answer against its expected action or inference. Historical correctness still needs item-level review.

All 272 selected lesson pages displayed the expected band, supporting all 621 eligible pairs. Five still lack direct worksheet links in their main HTML. Among 6,579 static papers, 57 reciprocal lesson links need age review, down from 67. Fifty have no grade overlap and seven have partial overlap. The evidence lists each affected URL. Requiring every paper’s own lesson to cover the selected age as an additional diagnostic leaves 28 cells below ten across seven pairs. Review Grade 1 Hebrew comprehension, preschool 5–6 story and English, Grade 3 holidays and Grades 7–9 English comprehension. Check the actual tasks before reassigning any ages.

## Print, accessibility and search

The [production build and browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52264481447) passed. Local checks decoded all 13,158 worksheet PDF footer codes and all 6,579 first-page preview codes. All ten revised watermarked previews matched live bytes. The two lesson previews differed slightly in raster output but displayed the expected material and decoded to the correct lesson. The live guest action and file requests returned 401. In the isolated build the twelve signed downloads returned 401 for guests, 403 for another account and 200 for the owner with no-store and noindex. All 24 page footers decoded correctly. No authorized production account was available for signed downloads.

All ten papers, both lessons and three hubs fit at 320, 390, 430, 768 and 1440 px. Main-content axe checks at both extremes found no violations. Automated contrast checks remained incomplete on some controls and overlays. The sample text preview used dark RGB (20,39,70) on white with an 8% watermark. Even a black overlay at that opacity leaves over 9.6 to 1 contrast on the measured text. Keyboard preview, retry at 320 px, Escape focus return, sign-in gate and installed Chromium stage navigation passed on the sample.

Discovery checked 15 child sitemaps including the 48-hour feed and all 25 changed canonicals with December 28 dates. Homepage links matched 2,106 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The release crawl verified 13,077 canonicals at 10:22 UTC. IndexNow acknowledged 12 URLs at 10:23 UTC and named ten revised workshop lessons. The other two paths were not identified in the receipt. The runner only tracks dated learning revisions under /learn/. No per-worksheet acknowledgement or Bing reporting key was available.

The latest observed Search Console submission covered nine sitemaps on December 27 at 10:49 UTC. The December 28 02:50 UTC inspection log reported two inspections and a sitewide 7,138 of 13,075 indexed before deployment. Individual verdicts remain unknown. Retain the 2,301 earlier paths plus the 25 checked here and another 301 unresolved paths after deduplication. Keep existing quotas and job limits.

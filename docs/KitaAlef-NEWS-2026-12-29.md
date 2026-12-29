# Education news and weekly coverage · December 29, 2026

**10 distinct stories, 40 public editions, zero missing translations.** The Jerusalem publication day began at 22:00 UTC on December 28. [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news) each list 104 distinct stories, including ten from today. [Dated checks and unresolved URLs](../content/completion/news-dec29-live.json) · [Operations tracker](../content/completion/master-operations.json)

## Reconciliation and releases

Production and handoff started together at `062dd09c`, six evidence files beyond live `832d3c46`. The initial RSS and sitemap comparison found 94 stories per archive and no December 29 editions or translation gaps. No daily-news55 PR was open. The conflicting worksheet work in PR 724 stays with its owner. Both releases used regular merges and the existing Render queue.

| Change | Production commit | Render live time in UTC | Reports today | Editions today | Stories per archive |
| --- | --- | --- | ---: | ---: | ---: |
| [776](https://github.com/oraskdev/eshkol/pull/776) · [CI](https://github.com/oraskdev/eshkol/actions/runs/52403328342) | `83e84705` | December 28 23:26:01 | 7 | 28 | 101 |
| [777](https://github.com/oraskdev/eshkol/pull/777) · [CI](https://github.com/oraskdev/eshkol/actions/runs/52409992960) | `aa44fd15` | December 29 00:10:03 | 10 | 40 | 104 |

The first release exposed stale December 28 dates on all four archive sitemap entries. Archive dates now use the later of the recorded revision and the newest public card. The translated versions skip outdated translations, including an entire first page of corrected originals in the regression test. The four production dates matched the latest card at 00:12:23.645 UTC. No worker, budget, rollback or worksheet edits.

## Public reports

Readers can use the activities to check a percentage, compare time intervals, distinguish a research plan from a result or evaluate a source. The feed review covered Israeli and international publishers. UNCG and WashU were already registered and joined the education selection under the same verification rules. None of the selected titles matched the ten Israeli trend phrases. Source snapshots, release IDs, original URLs and checks are in the evidence.

- [Berkeley researchers map West Oakland air pollution in 150-metre squares](https://kitaalef.com/en/news/berkeley-oakland-air-grid) · [Original source](https://news.berkeley.edu/2026/12/28/tackling-air-pollution-on-a-human-scale-in-west-oakland-and-beyond/)
- [Clemson looks back at its first veterinary class moving from lectures to practice](https://kitaalef.com/en/news/clemson-first-veterinary-term) · [Original source](https://news.clemson.edu/harvey-s-peeler-jr-college-of-veterinary-medicine-2026-year-in-review/)
- [Clemson revisits a 500-student internship goal as career director prepares to retire](https://kitaalef.com/en/news/clemson-internship-goal) · [Original source](https://news.clemson.edu/neil-burton-retirement/)
- [Colby’s video review puts an open question about algae on screen](https://kitaalef.com/en/news/colby-algae-research-film) · [Original source](https://news.colby.edu/story/2026-a-year-in-videos/)
- [Exeter outlines a year of observation in a four-year research project](https://kitaalef.com/en/news/exeter-observation-timeframe) · [Original source](https://news.exeter.ac.uk/faculty-of-health-and-life-sciences/participants-wanted-for-project-using-digital-twin-approach-to-help-young-people-with-mental-illness/)
- [School budget reporting puts a 15 percent insurance increase in context](https://kitaalef.com/en/news/hechinger-school-insurance-percent) · [Original source](https://hechingerreport.org/rising-health-care-costs-are-breaking-school-budgets/)
- [Three young researchers ask Michael Woodford how to choose a question](https://kitaalef.com/en/news/stockholm-student-research-choices) · [Original source](https://www.societyforscience.org/blog/michael-woodford-and-the-moment-the-nobel-prize-sank-in/)
- [UNCG reports shorter processing times for international student forms](https://kitaalef.com/en/news/uncg-document-wait) · [Original source](https://www.uncg.edu/news/two-awards-recognize-adwoa-arhins-impact-on-international-enrollment/)
- [Vermont writing class compares a mural with an AI portrait](https://kitaalef.com/en/news/vermont-writing-technology) · [Original source](https://hechingerreport.org/deepfakes-privacy-fears-misinformation-how-schools-are-teaching-students-to-understand-ais-risks/)
- [WashU physicist receives five years of support to study light and magnetism](https://kitaalef.com/en/news/washu-light-magnetism) · [Original source](https://source.washu.edu/2026/12/wang-receives-early-career-award/)

Checks included recovering a starting budget of 200 from 230 divided by 1.15, finding that 12 months cover a quarter of 48 months, and dividing 875,000 by five for a mean of 175,000 without assuming equal payments. The nearest ends of the processing ranges are four days apart. That calculation concerns paperwork and cannot establish a visa wait.

## Verification

- All 40 public articles returned 200 and passed canonical, indexing directive, title, summary, copy, citation, language, reciprocal hreflang and archive link checks. Both the visible author and NewsArticle author read KitaAlef Team. Each title search found its edition and the filtered results were noindex.
- RSS and both news maps agreed on the ten stories per language. At 00:14 UTC the regular news map held 416 URLs and the rolling 48-hour map held 120. Dates matched structured data. The 40 public watermarked WebP files matched the local renders in four sizes per story. All 13 candidate illustrations are original vectors.
- Discovery checked 44 paths and all 15 current child sitemaps. The homepage and catalogs agreed on 2,118 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.
- Chromium rendered the saved production HTML with styles and fonts at 320, 390, 430, 768 and 1,440 px. No horizontal overflow, missing main image alt attribute or duplicate main heading appeared. All 40 A4 PDF exports yielded readable text by extraction. This does not certify physical printing.
- Live JavaScript checks covered all four archives and the four WashU editions at 320 and 1,440 px. Automated WCAG A/AA checks on main content reported zero violations. The Hebrew controls flagged for contrast review used decorative spans with measured CSS ratios from 5.46 to 7.36.
- TypeScript, production build, 2,147 tests across 199 files and both CI browser runs passed. The final suite reran after a test ran against earlier code during development. The build prepared protected originals and previews for 6,979 existing printables. No new worksheet credit.

## National dashboard and outstanding checks

The private News panel shows the current and longest streaks in the last seven completed Jerusalem days, with a link to the most recent interruption and separate counts for missing originals and incomplete translations. Today is excluded and outdated translations lose credit. A synthetic week with one complete day yesterday and six earlier gaps returned one for both streaks.

All 14 live anonymous checks redirected to sign-in with noindex and no CSV. Local guest, classroom administrator and teacher requests received no metrics or exports. Only the national super-admin received the private no-store CSV. A stale weekly export returned 409. Checked five date selections and five viewport widths locally. Authenticated production roles, end-to-end report delivery and alerts remain unverified. The existing jobs logged completion. GA4 returned api-disabled.

The public progress API reported 2,246 guides, 2,118 lessons, 7,081 worksheets, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,094 public pages excluding news. All numerical targets passed. Separate item-level work remains on exercise variety, language review, play checks, protected printing, accessibility and provider verification.

The age-matched-source-v1 recount intersected the API with 7,081 distinct worksheet sitemap URLs. All 2,484 eligible difficulty cells and all 621 unions reached ten. Exactly 1,052 cells have only ten. Leave 2,150 unsupported pairs in curriculum assessment. The [previous age review](KitaAlef-GRADE3-HANUKKAH-2026-12-28.md) still lists 44 worksheet-to-lesson links to check, 37 with disjoint grades and seven with partial overlap. The worksheet track owns those changes.

## Holds and December 30 leads

Render received HTTP 403 on publisher robots checks for `qasemi-family-conversation` and `qasemi-arabic-mural`. The fetch for `beit-berl-adult-learning` failed. Their twelve candidate paths and 48 earlier withheld paths were absent from both news maps. Keep the holds for revalidation within the source window. The daily cap is full. No future stories were scheduled.

Review these leads again for dates, relevance, source agreement, rights, corrections and duplicates before considering publication.

- [How can measurements suggest what extinct mammals ate?](https://attheu.utah.edu/research/carbon-clues-how-we-can-improve-our-knowledge-of-extinct-mammal-diets/) — Timestamp mismatch.
- [Identify evidence in an undergraduate research journal.](https://www.elon.edu/u/news/2026/12/28/new-elon-journal-issue-explores-political-communication-and-artificial-intelligence/) — Timestamp mismatch.
- [Distinguish a workforce grant from job placements.](https://www.hawaii.edu/news/2026/12/27/usda-agriculture-federal-grants/) — Timestamp mismatch.
- [Compare points, wins and games in college athletics. Require a genuine educational angle.](https://www.ucf.edu/news/ucf-football-scores-big-bowl-win-over-minnesota/) — Awaiting editorial relevance review.

## Search follow-up

All ten story pings received HTTP 200 from IndexNow, each naming four public paths. Release-wide counts can overlap those pings. No separate archive submission was confirmed.

- PR 776 · Verified 13,117 canonical URLs at 2026-12-29T00:00:10 UTC. IndexNow logged 28 URLs at 2026-12-29T00:00:12 UTC.
- PR 777 · Verified 13,129 canonical URLs at 2026-12-29T00:43:41 UTC. IndexNow logged 12 URLs at 2026-12-29T00:43:44 UTC.
- 2026-12-28T11:25:27 UTC · Search Console sitemap resubmit submitted 9 sitemap(s)
- 2026-12-29T00:08:57 UTC · SEO coverage done 145 inspected 39 IndexNow 7147/13117 indexed

No article-specific Google inspection result or authenticated Bing report was available. Preserve 2,403 active paths, including the four catalogs and 40 editions, plus 286 additional unresolved URLs for the existing quota-limited workflow. Exclude held content. Prioritize new pages and pages with many impressions and few clicks. Submission alone cannot establish indexing or traffic.

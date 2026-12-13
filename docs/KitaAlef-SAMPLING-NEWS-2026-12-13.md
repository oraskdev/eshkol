# News publication and sampling lessons

## What reached readers

The [Hebrew census story](https://kitaalef.com/news/library-of-congress-census-punch-cards) was published at 2026-12-13T00:28:32+00:00. We matched the [Library of Congress teaching resource](https://blogs.loc.gov/teachers/2026/12/helping-students-investigate-data-and-democracy-with-holleriths-punch-cards-and-census-visualizations/) to its official feed, date and three paragraphs. A modified paragraph failed the local verification check. We checked all three Hebrew sections, the canonical URL, source and lesson links, RSS entry, images and both news sitemap entries in production. The feed returned 4 stories. This confirms one publication. Ongoing delivery, editorial holds and provider receipts still require follow-up.

The national dashboard now shows the time of the latest public news story in Israel time separately from the latest scan. A day without publication triggers a recommendation to check verification and review. Only published stories with a publication time no later than the current time count. The age always refers to the current feed even when an administrator chooses a historical range.

## Two new middle school activities

- [Projecting a count from a sample](https://kitaalef.com/learn/sample-count-projection) covers random selection, complementary counts and estimates for the unobserved part of the population.
- [Range of estimates](https://kitaalef.com/learn/repeated-sample-range) compares repeated samples. Students can change the third draw and observe when a new extreme changes the range.

Both lessons use [Grade 7 Statistics and Probability, 7.SP.A.1–2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=50). Independent arithmetic checks cover 24 worked problems, both quizzes and the worked examples. Both signed lesson PDFs passed the download, page content, watermark, preview and 16 QR checks. We used existing QA accounts for the live downloads and quizzes. Exclude those actions from audience analysis.

## Verification

[Handoff](https://github.com/oraskdev/eshkol/pull/446) · [Production](https://github.com/oraskdev/eshkol/pull/447) · [Build and PWA](https://github.com/oraskdev/eshkol/actions/runs/49043016991/job/150853688126) · [Production branch checks](https://github.com/oraskdev/eshkol/actions/runs/49044318933/job/150857885910) · [Detailed receipts](../content/completion/sampling-news-live.json)

Render release 9ff083b3393b69120004749b3dfe4719030232a6 became live at 2026-12-13T00:28:32.364696Z. Our progress monitor saw 5 non-200 responses during rollout. Those observations cannot measure how many people encountered errors.

TypeScript and 1,260 local tests passed. Chromium checked 320, 390, 430, 768 and 1440 px, keyboard controls, resets and overflow. Automated accessibility checks covered the lesson activities at 390 px. Isolated role checks covered the dashboard and export, including empty, stale and fresh publication fixtures, scheduled items, drafts and Google reporting failures. Production checks cover guest restrictions only. Signed-in production admin results and manual accessibility review remain open.

The sitemap index, 14 content sitemaps and language sitemap passed validation. This establishes crawl eligibility. Search indexing and audience growth remain unconfirmed.

## Acceptance counts

At 2026-12-13T00:29:29.378Z, production reported 2,238 guides, 2,028 lessons, 1,020 explanations, 301 tools and games, 300 calendar and institution pages, 10,480 public pages excluding news and 2,553 accepted worked exercises. Another 47,447 exercises remain. Of 2,548 eligible worksheet cells, 1,316 have fewer than ten catalogue URLs. Print acceptance and cohort review stay with the worksheet automation.

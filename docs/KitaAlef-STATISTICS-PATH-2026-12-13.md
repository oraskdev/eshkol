# A seven-lesson Hebrew statistics sequence

## Finding the next activity

The [learning library](https://kitaalef.com/learn) now offers a sequence for grades 7–9 on its first unfiltered Hebrew page. The links start with drawing a random sample, continue through projection, range, mean and median, then introduce spread and comparisons between groups. Each lesson identifies its current position. The last lesson ends the sequence. All seven remain accessible directly. No new account or tracking is needed.

We confirmed the entry point and the links in the public HTML of all seven lessons. Chromium opened the list with the keyboard, followed its first lesson, and confirmed that a filtered search omitted the sequence. Search traffic and retention changes still need measurement.

## Two new lessons

- [Mean absolute deviation](https://kitaalef.com/learn/mean-absolute-distance) lets students move four observations without moving the mean. The worked example tests what happens when a new observation lies at the center.
- [Comparing means](https://kitaalef.com/learn/compare-means-by-spread) uses two dot plots on the same scale. Students can change the difference between the centers and check which waiting times appear in both groups.

Both activities link to the [four-value calculator](https://kitaalef.com/tools/mean-absolute-deviation-four). We verified [Grade 7 Statistics and Probability, 7.SP.B.3–4](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=50). Independent arithmetic checks cover 24 original problems, two quizzes and both worked examples. Both protected lesson PDFs passed content, watermark, preview and 16 QR checks. The live downloads and quizzes used existing QA accounts. Exclude those actions from audience analysis.

## Verification

[Handoff](https://github.com/oraskdev/eshkol/pull/449) · [Production](https://github.com/oraskdev/eshkol/pull/450) · [Build and PWA](https://github.com/oraskdev/eshkol/actions/runs/49048054060/job/150870153544) · [Production branch checks](https://github.com/oraskdev/eshkol/actions/runs/49049295650/job/150874201634) · [Detailed receipts](../content/completion/statistics-path-live.json)

Render release 27b84edbd37f9cd4ebff14539d0697902d3ed735 became live at 2026-12-13T01:24:06.739252Z. Our progress monitor saw 10 non-200 responses during rollout. Those observations cannot measure how many people encountered errors.

TypeScript and 1,263 local tests passed. Chromium checked 320, 390, 430, 768 and 1440 px, keyboard controls, resets and overflow. Automated accessibility checks covered both activities at 390 px and the expanded library sequence. Isolated role checks covered the dashboard and export, including empty, stale and fresh publication fixtures, scheduled items, drafts and Google reporting failures. Production checks cover guest restrictions only. Signed-in production admin results and manual accessibility review remain open.

The sitemap index, 14 content sitemaps and language sitemap passed validation. This establishes crawl eligibility. Search indexing and audience growth remain unconfirmed.

## Acceptance counts

At 2026-12-13T01:25:08.420Z, production reported 2,238 guides, 2,030 lessons, 1,022 explanations, 301 tools and games, 300 calendar and institution pages, 10,482 public pages excluding news and 2,577 accepted worked exercises. Another 47,423 exercises remain. Of 2,548 eligible worksheet cells, 1,316 have fewer than ten catalogue URLs. Print acceptance and cohort review stay with the worksheet automation.

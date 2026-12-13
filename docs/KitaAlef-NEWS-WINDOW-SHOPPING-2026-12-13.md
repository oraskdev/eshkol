# Current news holds and shopping maths

## Why the news totals can differ

The national dashboard now separates two questions. Which education stories are still under consideration, and how many decisions to hold a story were recorded recently?

The new section uses the same sources, headline rules and seven-day event window as the existing publisher. It considers up to 250 of the most recent review records, then matches decisions by record key. Unattempted stories, holds and other states appear separately. The view warns when every matching story is on hold. This is an initial screen. Further editorial checks still apply. The existing history uses the date of the decision, so it can include stories outside the current event window.

The panel returns counts and fixed labels. It neither retries a story nor starts publication. Candidate titles, raw reasons and article text stay out of this panel. The public news feed contained 4 published items at the check. The latest was dated 2026-12-13T00:28:32+00:00.

In an isolated test, five records entered the window. Four passed the topic filter, including two on hold, one unattempted and one in another state. The fixture also tested a record outside the window, an excluded source, an unrelated hold, an empty window and a window where every matching story was held. These are synthetic counts. The signed-in national test account received 200 for the dashboard and CSV. A classroom admin received 404 and 403. Live guest checks confirmed redirects, private cache policy and indexing restrictions on both routes.

## Shopping maths for grades 7–9

The Hebrew [library](https://kitaalef.com/learn) previously had no direct anchors to either activity on its unfiltered first page. The updated library links to both lessons in Hebrew, English, Arabic and Russian. Translated labels identify the Hebrew activities. The links are omitted when filtering results. These are two updated lesson URLs.

[Unit prices](https://kitaalef.com/learn/unit-price-best-buy) compares 500 g and 750 g bags using equal total weights. Three 12 shekel bags cost the same as two 18 shekel bags. Students switch to a kilogram pack, adjust the price and find the new break-even point. Worked tasks include mixed pack sizes, unusable items and delivery charges. See [British Columbia Mathematics 8](https://curriculum.gov.bc.ca/curriculum/mathematics/8/core).

[Original prices](https://kitaalef.com/learn/reverse-percentage-original-price) shows how to recover the whole when only the discounted part is known. For an original price of 160 shekels, a discount of 25% leaves 120 and a discount of 40% leaves 96. Students also distinguish delivery fees from discounts and reverse successive reductions. See [British Columbia Mathematics 7](https://curriculum.gov.bc.ca/curriculum/mathematics/7/core).

Each existing lesson gained 12 original Hebrew problems and worked solutions. Independent checks enumerated package combinations and applied promotions forward. The accepted exercise count rose from 2,901 to 2,925. The sliders and links add no lessons, tools or explanation credits.

## Release evidence

[Handoff](https://github.com/oraskdev/eshkol/pull/467) · [Production](https://github.com/oraskdev/eshkol/pull/468) · [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/49084668498/job/150987281989) · [Production branch checks](https://github.com/oraskdev/eshkol/actions/runs/49085764735/job/150990715611) · [Receipts](../content/completion/news-window-shopping-live.json)

Render release ba84aa9de086f91e35c11f51bf03932c907950a0 became live at 2026-12-13T08:29:18.008623Z. Our progress monitor observed seven HTTP 502 responses from 08:27:39 through 08:29:17 UTC during deployment. The next sample returned 200 at 08:29:35 UTC. These observations cannot measure how many visitors encountered errors.

TypeScript and 1,289 tests passed. Browser checks covered the library, price changes, keyboard interaction, reset and overflow at widths of 320, 390, 430, 768 and 1440 px. Automated accessibility checks covered the Hebrew library section and both activities. Local language checks used the preference cookie because the development rewrite returned Hebrew. Production checks used all four public library URLs. Service worker checks covered the offline fallback and return to the network. Gateway recovery used a local replay.

Both protected eight-page PDFs passed checks for the printed questions and answers, first-page previews, watermarks and all 16 QR footers. Guest and other-account requests for the signed files returned 401 and 403. Two live quizzes accepted the expected answers. Exclude QA activity when interpreting analytics.

The sitemap index, 14 content sitemaps and language sitemap passed validation. Both lessons had self-referencing canonicals, matching revision dates and permission for Googlebot and Bingbot. Indexing and audience growth remain unconfirmed.

## Open work

Production reported 2,238 guides, 2,030 lessons, 1,025 explanations, 301 tools and games, 300 calendar and institution pages and 10,502 accepted public pages excluding news at 2026-12-13T08:30:15.692Z. Another 47,075 worked exercises remain. In the age-matched worksheet catalogue, 1,308 of 2,548 difficulty cells are below ten URLs. The worksheet automation owns worksheet publication and acceptance.

Verify signed-in production national reporting, provider results, sustained news publication, actual alert delivery and physical devices before closing those requirements.

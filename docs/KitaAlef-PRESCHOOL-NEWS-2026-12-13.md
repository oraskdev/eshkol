# Hebrew games for kindergarten and daily news delivery

## Release state

[Product review](https://github.com/oraskdev/eshkol/pull/494) · [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/49143894732/job/151174949930)

Handoff merge `ddd69be83db36fe5bd98c30ece567d30426e350a` includes product revision `8d7951014a0f21e4a2acd6b1a20ba690010fefb7`. The measured release at 2026-12-13T18:13:59.137213+00:00 was `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. Render deployment `dep-dcfbmq0u01pc73b65se0` failed after the workspace exhausted included build minutes. No new deploy was triggered. The independent queue, rollback, worksheet track and budgets are unchanged.

## Family games

Children aged 4–5 count food on a tray, finish repeating pairs and listen for rhymes at `/parents/gan-trom-hova`. Children aged 5–6 count seats on a train, complete three-symbol patterns and match opening sounds at `/parents/gan-hova`. Adults read the choices aloud. Each game gives hints, explanations and a screen-free follow-up. The 30 original Hebrew questions are embedded in two existing routes in source. Both routes returned 404 on the older live release.

The age and progression references are [Development Matters, literacy and mathematics](https://www.gov.uk/government/publications/development-matters--2/development-matters) and [BC Kindergarten Mathematics](https://curriculum.gov.bc.ca/curriculum/mathematics/k/core). These inform the activities without changing Israeli curriculum eligibility. Tests recount shapes and seats, check unique completions for repeating sequences and match Hebrew sounds and endings.

## News delivery

The national growth page compares today so far with a daily target of ten. Expand the weekly summary to check seven completed Israel dates. Only timestamps of published news through the current instant are read. A surplus on one date cannot offset another day's deficit. Publication and candidate errors are independent. The report stays inside the existing national boundary.

The public RSS feed showed 1 publication on December 13 and 1 in the preceding seven full Israel days. The live institutional publisher still has a two-story rolling 24-hour gate. Revision `5f3350a` in the pending branch changes this to ten per Israel date and adds trend ranking. Review held evidence and draft quality before raising throughput. Maintain source corroboration, privacy, spending reservations and editorial checks.

## Evidence and remaining work

- Next.js production build, migrations, TypeScript, 104 test files and 1,341 tests passed. Chromium exercised all 30 questions and all 45 existing grade 1–3 questions at 320, 390, 430, 768 and 1440 px, including wrong answers, keyboard correction, replay and follow-up. Scoped axe checks passed. Two A4 family activities with solutions were printed and inspected. Offline copies passed at 320, 768 and 1440 px.
- Disposable roles on the local build returned growth page and CSV status pairs of 307/307 for guests, 404/403 for ordinary admins and 200/200 for national admins. A simulated week of 12, 10, 9, 1, 0, 0 and 3 stories met two targets with a shortfall of 37. Scheduled, draft and magazine items were excluded. A separate local Search Console fixture checked zero clicks and absent rank across five widths. These checks provide no production audience figures.
- Guests were redirected from all five live national endpoints checked. The live sitemap index, 14 core child maps and the language map passed XML schema checks. The worksheet sitemap includes all 5,624 standalone catalogue URLs. Indexing requires independent engine evidence.
- Live accepted counts are 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 301 tools and games, 300 calendar and institution pages and 10,512 public pages excluding news. Worked exercises remain 2,989 of 50,000. The gap is 47,011. No new game, page or exercise credits were added.
- The separate worksheet team retains the age-matched-source-v1 target. 1,244 of 2,548 named difficulty cells and 335 of 637 unique URL unions reach ten by catalogue. Pending batches and unsupported pairs receive no credit.
- When capacity returns, check the actual release SHA, open both routes and confirm their canonicals and parent sitemap entries. Repeat the role tests in an authorized session. Compare the news display with public publication dates. Verify Google and Bing reports, alert deliveries, provider receipts and item-level acceptance before closing the remaining master sections.

[Machine-readable checks](../content/completion/preschool-news-pending.json)

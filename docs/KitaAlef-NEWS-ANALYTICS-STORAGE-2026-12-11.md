# KitaAlef news, analytics and storage operations

## December 11, 2026

The editorial worker now receives its configured OpenAI key and routes news authoring and review through the existing transactionally capped model ledger. The worker still checks the original source, feed, publication date and editorial decision. We corroborated a December 10 notice from the Library of Congress teaching blog against its RSS entry and original article and prepared a Hebrew classroom activity based on it. [Library of Congress teaching blog](https://blogs.loc.gov/teachers/)

National administrators can now compare active users and views from Google Analytics 4 over their selected dates. The graph for the site's own analytics counts consenting public page views by UTC day. Google reports active users over the selected period in the property's reporting timezone. The private panel identifies unavailable reports and suppresses small nonzero counts.

The private storage panel now measures the logical size of the application database. The web service also measures its persistent disk independently. When that disk is low, the cleanup job can reclaim older, reproducible category cover images within the existing deletion limit.

All 1,164 local tests passed. The local access checks covered a guest, classroom administrator and national administrator, and the browser checks covered 320, 390, 430, 768 and 1440 px. [Implementation and CI](https://github.com/oraskdev/eshkol/pull/341)

The December 11 release published the reviewed Library of Congress item at 14:00 UTC. Live checks matched its three Hebrew sections, canonical URL, primary-source link, RSS date and recent-news sitemap entry. The RSS image decoded as a 1200 × 675 WebP. All fourteen content sitemaps, the root index and the language sitemap passed their schema checks. Inclusion in a sitemap is verified. Search-engine indexing of the article remains unconfirmed. [Published article](https://kitaalef.com/news/library-of-congress-economics-newspaper-ad) · [Production merge](https://github.com/oraskdev/eshkol/pull/342)

Live observation also exposed a second provider recovery defect. When the quota cooldown expired, a request could claim the single allowed retry and then reject itself before contacting the provider. The follow-up release checks the cooldown before reserving budget and claims the single retry after obtaining a request slot. Its regression test exercises a paused caller, an eligible metered response and closure of the shared circuit against a real test database with a simulated provider. All 1,165 tests and TypeScript passed. [Provider recovery correction](https://github.com/oraskdev/eshkol/pull/344)

Production release `589d049538930cf13ffb7d26b5f333842d90e3b6` went live at 14:21 UTC. A real OpenAI recovery request completed and was metered. The candidate did not pass editorial selection. The previously reviewed Library of Congress notice was separately published and verified. The production build and desktop, mobile and installed-app journeys passed. Guest and ordinary learner accounts could not access the checked national reports and exports. Google Analytics still requires activation of its Data API in the service account's Cloud project before the dashboard can display provider totals. [Release checks](https://github.com/oraskdev/eshkol/actions/runs/48798437945)

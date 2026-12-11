# UCD spring registration and earlier schedule changes

Students can check nine University College Dublin registration entries for spring 2027, including the phased opening, research-student registration, the Smurfit deadline and the repeat-module window. Times use Dublin local time. The page explains when to check UCD Connect or follow Graduate Studies instructions. [Public calendar](https://kitaalef.com/calendars/ucd-spring-module-registration-2027) · [Official UCD dates](https://www.ucd.ie/students/keydates/)

## Release verification

The previous-change link selects the last date before the displayed day on which the set of active periods changed. An inclusive end date creates a change on the following day. Forward and backward links were checked against the source periods on all 260 production calendar pages for the audit date. We also checked every boundary in the new calendar, including the two entries active on 5 February.

On production release `e0a757a5b44a7f895cf763feb0f0cc0e6293f59e`, all nine registration entries matched the official schedule and all eighteen start and end date cells survived A4 printing on one page. The printed link leads to UCD. Keyboard navigation and visual checks covered widths of 320, 390, 430, 768 and 1440 pixels. The calendar article had zero automated accessibility violations in the tested scope. The navigation also worked with JavaScript disabled in Hebrew, English, Arabic and Russian. [Production merge](https://github.com/oraskdev/eshkol/pull/334)

All 1,157 tests, the production build and the desktop, mobile and installed-app journeys passed. The live national reports and exports required authentication, and an ordinary learner was denied access to the national report and CSV. Role and privacy-threshold checks passed in an isolated database. A signed-in production super-admin session remains unverified. [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/48768389700/job/149925916187)

The calendar sitemap includes the new canonical page. A filtered date links back to the canonical base URL and carries a noindex directive. The root index, fourteen content sitemaps and the language sitemap were checked. Google and Bing indexing remains unconfirmed.

The recent-news sitemap was empty. Its newest RSS item was older than 48 hours, and the base sitemap schema requires at least one URL.

## Outstanding work

This release moved calendar and institution pages from 259 to **260/300**, leaving 40. The inventory also reports 2,065/50,000 verified exercises, 2,238 guides, 2,020 lessons, 1,012 explanations, 301 tools and games and 10,401 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at ten listed worksheets. The independent worksheet track owns their print acceptance. Requirements 1–26 remain open as a program.

[Verification receipts](../content/completion/ucd-previous-change-live.json)

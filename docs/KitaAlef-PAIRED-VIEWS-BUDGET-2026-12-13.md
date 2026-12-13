# Comparing page views and teaching money decisions

## Reading the traffic panel

The national dashboard now totals page views across dates that have ended in both reports and have visible counts on both sides. It lists how many dates were included and why others were excluded. Hidden values stay hidden. When there are no comparable days the panel says so. A reported zero still counts. An unknown property time zone prevents a comparison.

A Google active user can return on multiple days. Adding daily users would double count those people. The new comparison uses views. KitaAlef counts consented views on UTC dates and Google uses the property clock. A shared date can cover different hours, and processing delays and collection rules can still produce differences. A gap alone cannot establish that visits were lost.

An isolated five-day fixture included one comparable date, one hidden and three missing. It showed 14 Google views and eight site views. Those are test values. The local national admin opened both the panel and CSV, a classroom admin received 404 and 403 and a guest received redirects. Production guest checks covered the dashboard and export with caching and indexing disabled. Production national access, Google totals, provider reports and alert delivery remain unconfirmed.

## Two Hebrew activities for grades 4–6

In [saving toward a goal](https://kitaalef.com/learn/pocket-money-savings-goal), students start with 18 shekels and plan six deposits to buy a 90 shekel art kit. A price rise to 108 changes the exact weekly deposit from 12 to 15. In [choosing expenses](https://kitaalef.com/learn/needs-versus-wants), students reserve 10 from a budget of 80. A fare increase of 12 brings the optional spending limit down from 30 to 18.

Each existing lesson gained 12 original problems with checked solutions. The curriculum references for financial literacy are British Columbia mathematics [grade 4](https://curriculum.gov.bc.ca/curriculum/mathematics/4/core), [grade 5](https://curriculum.gov.bc.ca/curriculum/mathematics/5/core) and [grade 6](https://curriculum.gov.bc.ca/curriculum/mathematics/6/core). The examples use invented prices. These are revisions to two existing URLs. They add no new lesson or explanation count.

The accepted exercise count rose from 2,637 to 2,901. Of the increase, 24 are new and 240 are earlier exercises across 60 worksheets. The earlier prompts, answers and explanations matched their print release versions and were checked against six sets of signed PDF, preview, watermark, filter and QR receipts. Worksheet content and eligibility rules were unchanged. The worksheet track retains responsibility for independent cohort acceptance.

## Release evidence

[Handoff](https://github.com/oraskdev/eshkol/pull/464) · [Production](https://github.com/oraskdev/eshkol/pull/465) · [Build and PWA](https://github.com/oraskdev/eshkol/actions/runs/49078696907/job/150968546111) · [Production checks](https://github.com/oraskdev/eshkol/actions/runs/49079678658/job/150971613606) · [Receipts](../content/completion/paired-views-budget-live.json)

Render release cab829b464a9996e98071bd8dfb0c55c847767b2 became live at 2026-12-13T07:19:14.600038Z. The progress monitor observed seven HTTP 502 responses from 07:17:41 through 07:19:20 UTC. The next check returned 200 at 07:19:39. [Render documents the deployment interruption for services with persistent disks](https://render.com/docs/disks#limitations-and-considerations). This sampling cannot establish the number of people affected.

TypeScript and 1,286 tests passed. Chromium checked controls, keyboard operation, prices, resets and overflow at 320, 390, 430, 768 and 1440 px. The automated accessibility scan covered both activities at 390 px. A live service worker served the offline fallback and recovered after reconnection. Isolated gateway responses tested recovery. Two protected eight-page PDFs passed checks of previews, printed tasks, answers, watermarks and all 16 QR links. Guest and other-account file requests returned 401 and 403. Both quizzes accepted the checked answers. Exclude test account activity when interpreting traffic.

The index, 14 content maps and the language sitemap passed validation. Both lessons had self-referencing canonicals, matching revision dates and permission for Googlebot and Bingbot. Search indexing, impressions and audience growth remain unconfirmed.

## Remaining work

At 2026-12-13T07:20:20.185Z, production reported 2,238 guides, 2,030 lessons, 1,025 explanations, 301 tools and games, 300 calendar and institution pages and 10,502 qualifying public pages excluding news. Another 47,099 worked exercises remain. The age-matched catalogue has 1,308 of 2,548 eligible difficulty cells below ten URLs. Confirm provider access, signed-in national reporting, real alert receipts and physical device behavior before closing those requirements.

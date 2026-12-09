# KitaAlef public learning release

## V2 production operations, 3 December 2026

The public portal now uses fourteen sitemap children. Inventory is generated from the public route registry and published database records. The source registry contains eleven official release APIs, eight institutional feeds and the Hebcal calendar API. The supervised editorial process wakes every five minutes. NITE and CHE can be checked every fifteen minutes when permitted. Other sources have separate scheduling and backoff. The calendar lab refreshes the same guide monthly. A daily publishing queue receives validated calendar activities, and feed discoveries enter a durable research queue. The low-risk skywatch pathway checks NASA's article, publication date, listing and specific claims before publishing. The administrative review screen is at /admin/learning.

The private Search Console report at /admin/analytics/search requires an existing super-admin session. Configure GSC_SERVICE_ACCOUNT_JSON (service-account key JSON, raw or base64) through the secret store and add that service account to the Search Console property as a full user (sitemap submission needs more than read access). GSC_SITE_URL defaults to https://kitaalef.com/; the older KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT / KITA_SEARCH_CONSOLE_PROPERTY names are still read as fallbacks. The report shows 28-day KPIs against the previous 28 days, the daily trend, top queries and pages, rule-based opportunities (striking distance, low CTR for position, decaying pages, cannibalization — no AI), sitemap status with a resubmit button, and on-demand URL inspection for known published URLs. Google data is cached in memory for an hour. The editorial runner resubmits https://kitaalef.com/sitemap.xml at most once a day, when Google reports the last submission as 24 hours old; failures are logged briefly and never stop the runner. With no credentials the report shows the missing connection and nothing calls Google.

The national account dashboard supports private household aliases, saved-resource folders, scheduled study tasks and a focus timer. Verified learning accounts can create closed-answer assignments using private expiring codes. Quiz creators see aggregate results. Original educator contributions require explicit permission and super-admin review at /admin/learning/community. Removing an account also removes its plan, submissions and any community articles published from it.

The pre-V2 Git checkpoint is v2-checkpoint-20261203 at 2ad1404. The encrypted on-disk backup is .pre-v2-20261203. The bootstrap takes it once before applying the additive opportunity migration. For an application rollback, redeploy the checkpoint commit on Render and verify the health, private login and national pages. For data recovery, preserve current production writes, use new isolated empty destinations and the original snapshot key, follow the restore procedure below with the V2 directory, and verify recovered records and assets before any supervised cutover.

## Historical V1 baseline

The counts, scheduling intervals and backup names in the sections below apply to the earlier release.


KitaAlef serves public Hebrew pages on kitaalef.com. The first page, anonymous search, subject and age hubs, calendar, ratings, worksheet previews and full articles are server rendered. The classroom continues to use its original invite and role rules. Custom class applications and the existing sales enquiry form live at /custom-apps.

## Public routes and access

| Route or operation | Access |
| --- | --- |
| /, /learn, /learn/[slug], /magazine, /magazine/[slug], /news, /news/editorial | Unlimited public reading. |
| /worksheets, /games, /teachers, /parents, /kindergarten, /students, /bagrut, /psychometric, /calculators, /calendars | Public previews and discovery. |
| /api/learning/action, /api/learning/file | Server checks the learning session and resource. Full files are generated on demand and marked private. |
| /api/learning/auth, /api/learning/oauth, /api/auth/callback/google | Contextual email login or Google using the configured callback. A short-lived intent is bound to the browser. |
| /dashboard and /learning-account | Account materials, preferences, export, reset, verification and deletion. Internal deliveries require verified opt-in accounts. |
| /world, private APIs, /admin | Existing invited classroom roles. Public personas have no classroom or admin privileges. |
| /admin/learning | Super-admin publication, source, calendar and operation controls. |
| /sitemap.xml, /sitemaps/magazine.xml, /sitemaps/recent-news.xml, /rss/news.xml | Public discovery. The recent-news map uses original publication time and a 48-hour window. |

The public manifest starts at /. Existing classroom installations retain their /world identity. The service worker has a narrow cache allowlist. Cookies, action responses, private originals, classroom HTML and account pages are excluded. Consent-aware registration events store the action category. Platform print events represent requests to print.

## Editorial inventory and publishing

The source inventory lives in content/magazine. Each UTF-8 row has a stable slug, Hebrew title, introduction, instructions, worked example and follow-up check. The build's publication step checks duplicate slugs, titles and paragraphs, article structure, Hebrew, resource links and the per-category quota. It persists published rows in PostgreSQL. A redeploy preserves withheld items and editorially revised articles.

| Section | Guides | Section | Guides |
| --- | ---: | --- | ---: |
| Kindergarten | 40 | Parents | 35 |
| Teachers | 30 | Elementary | 25 |
| Secondary | 25 | Exams | 20 |
| Students | 25 | Holidays | 20 |
| Technology | 15 | Enrichment | 15 |

The launch inventory contains 250 articles. An additional seven original, validated guides in content/magazine/upcoming.tsv form the first editorial queue. From 4 December 2026 the Render process releases at most one per UTC day after 06:00. It stops when the queue is empty. Set KITA_GUIDE_QUEUE=off to pause it. Their illustrations are category artwork created for the site. The vendor-supplied brand original is assets/kitaalef-logo-pencil.png (SHA-256 b583e33e34c53ce53f034a64a9a7e61c24ebdd32ec3b198ede55dd50682d99c8). scripts/generate-icons.mjs derives the web and print marks. Font licensing is in assets/learning/FONT-LICENSE.txt.

## Independent news and operating cost

The existing paid Render web service starts two processes with npm run start:prod. scripts/serve.mjs supervises the news process separately from Next.js and restarts it after failure. scripts/editorial/runner.ts scans at boot and on ten-minute UTC boundaries. Database leases coordinate source checks, backoff and retries across restarts. Per-source healthy polling is every six hours. RadarRun records the slot, checked/published counts and completion time. NewsSource holds individual fetch health. Query these tables or use /admin/learning to confirm operation. KITA_RADAR_ENABLED=off stops the worker after restart. KITA_NEWS_AUTOPUBLISH=off keeps ingestion running while requiring editorial approval for publication.

The registry in scripts/editorial/sources.ts and discovery.ts contains ten first-party software release endpoints and six official RSS feeds. RSS discoveries enter the review queue. Automatic publication is limited to recent, stable, verified releases with matching official release and tag evidence. A source that returns no eligible event produces no story. Do not publish fixtures in production. See /news/editorial for the public policy and corrections channel.

News scans use zero paid AI or paid search calls. No additional Render service is needed for this setup. Optional learner AI calls require configured known model pricing and an atomic monthly reservation. A deterministic educational fallback is available. Infrastructure, mail and traffic remain subject to the existing provider agreements. A dedicated least-privilege database login can be supplied through KITA_RADAR_DATABASE_URL. Otherwise the service uses its existing database login. Email requires a verified sender and recipients' explicit subscription.

## Release and recovery

1. Use the service's configured production branch and compare it with the release PR. The pre-release checkpoint is Git tag pre-national-learning-20261203 at 5d0109e.
2. Run npm ci --include=dev, npm run build, npm run typecheck and npm test against a dedicated staging database. Run npx prisma migrate deploy and npx tsx scripts/editorial/publish-guides.ts in staging. Never run the demo seed on the production database.
3. Render builds with npm ci --include=dev and npm run build. At start, scripts/release-backup.mjs snapshots the original database and private disk files before migrations and publication. Keep the encrypted .pre-national-20261203 directory on the private persistent disk and preserve the corresponding SESSION_SECRET in the secret store. Maintain the normal provider backups independently.
4. A code rollback can redeploy the prior commit. National migrations are additive. If data recovery is required, provision an empty isolated PostgreSQL database at the snapshot's migration history and an empty private storage directory. With DATABASE_URL and STORAGE_DIR pointing exclusively at these destinations, supply the original secret securely and run node scripts/release-backup.mjs restore /absolute/path/to/.pre-national-20261203. Verify recovered records and files before switching traffic. Never restore over live data.
5. Run python3 scripts/editorial/verify-live.py after deployment. This read-only audit prints actual sitemap and article checks. Inspect at least two completed RadarRun slots, publication counts and source health on Render. Confirm that /world still requires the classroom login.

## Acceptance evidence and limits

The local staging database and production-mode build passed 74 automated tests and a Chromium browser exercise covering desktop, mobile viewport and standalone-window mode. It checks action guards and cancellation, email sessions, a simulated Google provider, classroom session isolation, full HTML for 250 guides, file types, and QR decoding from both pages of a real PDF. The backup was restored to empty isolated destinations and the fixture file compared. tests/browser/learning.mjs requires a dedicated local database, Chromium and PDF tools. The GitHub workflow requests an actual installed PWA session. Managed Chromium disables installation on the development host and hosted Actions reported an account billing lock. Standalone-window results establish app-mode behavior. Actual mobile OS installation and the live Google account round-trip require separate verification.

The measured launch covers two national games, seeded mathematics, branded exports, a weighted-grade calculator, calendar records from a limited set of institutions, and public discovery. The long-term targets for 5,000 worksheets, 50,000 questions, 1,000 topics, 100 tools, 30 games, 40 institutions and 100 functioning news sources have not been established. Advanced educator workflows, community submission/moderation, comprehensive curriculum certification, ongoing original guide authoring, expanded source coverage and external webmaster account reporting remain incomplete. No search placement, Google News acceptance or legal compliance certification is asserted.

## Search research and submission

The supplied file content/seo/keyword-research.jsonl contains 824 research candidates. python3 scripts/editorial/keyword-inventory.py writes the current disposition, page association and evidence requirement for every candidate as CSV. Unmeasured volumes remain blank. Grade-specific topics require curriculum review before assigning canonical URLs. Aliases do not create additional pages. The IndexNow ownership file under public is intentionally public. python3 scripts/editorial/submit-indexnow.py previews the initial batch of up to 100 changed canonical URLs. Passing --submit first verifies the public ownership file, checks every page and then sends the batch to Bing.


## Production verification on 3 December 2026

The anonymous production crawl of https://kitaalef.com/sitemaps/magazine.xml retrieved all 250 distinct articles. The ten category totals matched the launch inventory above. All returned HTTP 200, Hebrew full-text HTML, worked-example headings, article JSON-LD, a self-canonical URL, an educational resource link and indexable robots settings. The root sitemap contained nine maps. The production logo lockup matched the derived asset byte for byte.

The home page, /learn, /custom-apps, /news, the news RSS feed and /privacy returned HTTP 200. /world redirected an anonymous browser to /login. The learning session endpoint advertised Google sign-in. Ten anonymous action requests and a direct original-file request received HTTP 401. A real Google account round-trip remains unverified. The first production startup recorded a successful encrypted checkpoint for 34 tables and the private asset directory.

Render recorded the 12:00 UTC news slot with six checks and zero stories. The 12:10 UTC slot also checked six sources and published zero. Source state then stood at ten healthy, two in retry, four awaiting their first check. This release uses the same web service and its persistent database. No test news was published on the public site.

Bing IndexNow returned HTTP 202 for the first 100 verified canonical URLs. Acceptance records receipt of the submission. Actual indexing, impressions and ranking data require the relevant webmaster property.

The editorial verification worker rechecks previously published software items using their original release ID and tag. Missing or materially changed evidence moves the article back to review, removes it from public reads and records a revision. A temporary upstream HTTP error is retried. RSS discoveries have an authenticated editorial writing form requiring original Hebrew text, a second source on a different origin and explicit verification. The audit records the deciding editor. A local browser test exercised the ordinary editor form and verified the public result, evidence and private audit event. It uses fixtures only in the isolated database.

The private Bing property reporting command is `python3 scripts/editorial/bing-webmaster-report.py`. Supply `BING_WEBMASTER_API_KEY` through a private operator environment for the verified `https://kitaalef.com/` property. Its JSON output includes dated traffic, query and crawl rows, including Bing's own indexed-page count. Keep query reports in private storage. Without credentials it returns `unconfigured`. Microsoft documents the read-only [traffic](https://learn.microsoft.com/en-us/dotnet/api/microsoft.bing.webmaster.api.interfaces.iwebmasterapi.getrankandtrafficstats), [crawl](https://learn.microsoft.com/en-us/dotnet/api/microsoft.bing.webmaster.api.interfaces.iwebmasterapi.getcrawlstats) and [query](https://learn.microsoft.com/en-us/dotnet/api/microsoft.bing.webmaster.api.interfaces.iwebmasterapi.getquerystats) responses.

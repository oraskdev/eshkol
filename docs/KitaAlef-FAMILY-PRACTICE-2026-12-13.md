# Search comparisons and Hebrew practice for families

## What changes

The national Search Console report shows unavailable periods as a dash and keeps measured zero clicks. CTR changes use percentage points and a percentage baseline. Average position compares places only when both periods have impressions and a measured rank. The daily and top tables also suppress undefined ratios. This helps distinguish a real decline in engagement from a missing observation. Ranking changes and CTR can have different causes.

On /parents/kita-bet, families practise tens and units, change and comparison stories, and reading clues in library messages. On /parents/kita-gimel, they work with arrays, division in context and vocabulary in the class garden. Each page includes three five-question games. A wrong choice gives a clue and another try, and a correct choice gives a worked explanation. The final step links to the matching grade and subject. The shared client receives only the selected grade. No answer tracking or classroom storage was added.

The math scope follows the [Grade 2](https://curriculum.gov.bc.ca/curriculum/mathematics/2/core) and [Grade 3](https://curriculum.gov.bc.ca/curriculum/mathematics/3/core) primary curriculum descriptions of tens and ones, operations to 100, equal groups, arrays and sharing. These are scope references. No local curriculum approval or change in worksheet eligibility is implied. Hebrew questions are original language practice based on the text in each prompt.

## Checks on the isolated build

- PostgreSQL migrations, Next production build, typecheck and 1,321 tests passed. Separate answer tests recompute the math, check initial diagrams and match the intended reading clues.
- Chromium at 320, 390, 430, 768 and 1440 px exercised 45 questions per width, including Grade 1 regression checks. Each wrong answer was followed by a correct one. Keyboard focus, replay, subject links, canonical URLs and horizontal fit passed. Axe reported no violations on the initial game region at these sizes. Preschool kept its existing activity. No physical device test.
- The three family guides each produced one A4 page. The Grade 2 solution gives 32 − 8 + 5 = 29 books. Grade 3 shows 4 × 6 = 24 plants and 24 ÷ 3 = 8 per bed. These are browser prints of the joint activities, separate from the protected worksheet catalog.
- Local guest requests redirected. Classroom admin received 404 for growth, 403 for CSV, and the access notice on Search. National admin received the dashboard, CSV and explicit unconfigured Search state. Private responses used no-store. Provider comparisons use fixtures for tests. Production provider and delivery receipts remain unverified.

## Release boundary

As of 2026-12-13 15:45 UTC, the public progress API reported release 63c26ee. Render canceled the build for 464d5ae because included build minutes ran out. Both branches were reconciled at 9d5fb72 before this change. Preserve the deployment queue and spending limits. Recheck the branch SHA, Grade 2 and 3 games, Google data, exports and the sitemap index on the next normal deployment.

The live index and all 15 child maps passed XML checks, including news and languages. The worksheet map contained all 5,624 URLs from the coverage API plus 104 other URLs. Sitemap presence does not establish Google or Bing indexing. The existing worksheet automation retains all 1,304 remaining eligible cells out of 2,548.

The accepted live inventory was 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 worked exercises, 301 tools and games, 300 calendar and institution pages and 10,512 pages excluding news. The exercise shortfall is 47,011. No new practice rounds, drafts or links were credited. Outstanding work includes independent exercise acceptance, sustained news throughput, verified provider access, alert delivery and production checks.

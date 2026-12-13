# Article images and computer science practice

## Rendering one size at a time

On a public article image cache miss, the web service now creates the requested size only. The publisher still prepares the four watermarked variants with a new master. Five simultaneous requests for one missing thumbnail shared a single render in an isolated test. Restoring each of the four sizes from a test master reproduced the publisher’s bytes exactly. No existing files were removed by this change.

A local comparison using the same fallback artwork wrote 5,568 bytes for the card alone versus 39,496 bytes for all four sizes. The 33,928 byte difference applies to this example when no other sizes are requested. Actual production savings remain unknown. Two sizes each of a live cover and an illustrated story returned identical bytes, dimensions and cache policies before and after deployment. Live checks did not evict files or force cache misses.

## Two activities for grades 7–9

[Print density](https://kitaalef.com/learn/pixel-density-print-size) shows a 1,200 by 800 pixel postcard on a fixed paper outline. Doubling the print density halves both sides and quarters the area. [Compression](https://kitaalef.com/learn/lossy-vs-lossless-files) models an attachment budget. Students compare the compressed copy with a 240 kB limit and decide when preserving every pixel matters. The slider models a chosen final size. It does not predict the quality of compression.

Each existing lesson gained a worked example and 12 original Hebrew tasks. References include [Adobe print resolution](https://helpx.adobe.com/photoshop/desktop/crop-resize-transform/resize-adjust-resolution/set-image-size-and-resolution.html), [Adobe JPEG guidance](https://www.adobe.com/creativecloud/file-types/image/raster/jpeg-file.html) and the [W3C PNG specification](https://www.w3.org/TR/png-3/). Arithmetic checks covered print dimensions, margins, space limits and consecutive reductions. Both signed PDFs, preview images, 16 watermarks, QR links and both quizzes passed. Exclude QA activity from traffic interpretation. These changes add 24 exercises and two explanations without new lesson URLs.

## Verification

[Handoff](https://github.com/oraskdev/eshkol/pull/455) · [Production](https://github.com/oraskdev/eshkol/pull/456) · [Build and PWA](https://github.com/oraskdev/eshkol/actions/runs/49058920988/job/150905611622) · [Production branch checks](https://github.com/oraskdev/eshkol/actions/runs/49060443589/job/150910515920) · [Detailed receipts](../content/completion/image-sizing-live.json)

Render release e24e77d922a140909077fb4fd98605b3a7cb2fcb became live at 2026-12-13T03:30:39.148833Z. Our progress monitor saw 6 non-200 responses during rollout. Those observations cannot measure how many people encountered errors.

TypeScript and 1,273 local tests passed. Chromium checked 320, 390, 430, 768 and 1440 px, keyboard controls, resets and overflow. Automated accessibility checks covered both activities at 390 px and the expanded library sequence. Isolated role checks covered the dashboard and export, including empty, stale and fresh publication fixtures, scheduled items, drafts and Google reporting failures. Production checks cover guest restrictions only. Signed-in production admin results and manual accessibility review remain open.

The sitemap index, 14 content sitemaps and language sitemap passed validation. This establishes crawl eligibility. Search indexing and audience growth remain unconfirmed.

## Acceptance counts

At 2026-12-13T03:31:28.397Z, production reported 2,238 guides, 2,030 lessons, 1,025 explanations, 301 tools and games, 300 calendar and institution pages, 10,482 public pages excluding news and 2,637 accepted worked exercises. Another 47,363 exercises remain. Of 2,548 eligible worksheet cells, 1,316 have fewer than ten catalogue URLs. Print acceptance and cohort review stay with the worksheet automation.

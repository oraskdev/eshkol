# Stock market for children • 13 December 2026

[PR 489](https://github.com/oraskdev/eshkol/pull/489) adds a home feature and two related pages in Hebrew, Arabic, English and Russian. The [production branch merge](https://github.com/oraskdev/eshkol/pull/490) includes the separate Grade 9 worksheet work. Render is still serving `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. At 2026-12-13T16:38:12.252764+00:00 all eight new routes returned 404 on the public site. The earlier build ran out of included pipeline minutes. No new page credit or confirmed search indexing.

| Language | Shares and ownership | Prices and candles |
|---|---|---|
| עברית | /stock-market-for-kids | /stock-market-for-kids/charts |
| العربية | /ar/stock-market-for-kids | /ar/stock-market-for-kids/charts |
| English | /en/stock-market-for-kids | /en/stock-market-for-kids/charts |
| Русский | /ru/stock-market-for-kids | /ru/stock-market-for-kids/charts |

Itai and Noa split an imaginary lemonade stand into four equal shares. Two cards represent half the stand. Buying at four tokens and selling at six or three illustrates a gain of two or a loss of one. The second story follows four trades at 4, 7, 2 and 5. The price falls five from high to low and closes one above its opening. A candle alone cannot tell which extreme occurred first. Quizzes run in the browser with no stored responses. There is no trading, payment or voiceover.

References include [Investor.gov on shares and risk](https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks) and [Google Charts on candlestick data](https://developers.google.com/chart/interactive/docs/gallery/candlestickchart).

Local production tests covered four home features and eight lesson pages at 320, 390, 430, 768 and 1440 px. Each lesson had a self-canonical, reciprocal language alternates and default, exactly one sitemap entry across site and language maps, localized metadata, and correct document direction. Every exercise gave feedback on a wrong and a correct answer. Automated axe checks found no violations on the lesson pages. Contrast, accessible names and screen-reader behavior still deserve manual review. A 420 px installed Chromium app followed all eight page and quiz flows. The combined tree passed 1,329 tests.

After normal build capacity returns, compare the deployed commit against the merge, then repeat the home links, HTML, alternate and sitemap checks, touch and keyboard quizzes, standalone navigation and live analytics eligibility. [Receipts](../content/completion/kids-market-pending.json)

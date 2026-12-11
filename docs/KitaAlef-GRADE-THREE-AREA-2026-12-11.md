# Grade 3 area lessons

Students can count eleven square tiles in a mosaic and split an L-shaped floor into two rectangles. The two lessons include row-by-row descriptions, keyboard-operated diagrams, worked explanations, a graded question each and four practice problems each. Both examples can also be reconstructed on paper from the lesson text. [Mosaic lesson](https://kitaalef.com/learn/grade-three-mosaic-area) · [Floor lesson](https://kitaalef.com/learn/grade-three-divide-a-floor)

The published Grade 3 standard covers measuring area by counting unit squares (3.MD.C.6) and decomposing rectilinear figures into non-overlapping rectangles (3.MD.C.7d). The Hebrew problems and examples are original. [Official mathematics standards, page 25](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=25)

## Print and browser checks

On release `dcde76bd2182b20cf7301e376494e4515f75fdea`, both lessons returned canonical public HTML and real first-page previews. An authorized learning account answered both graded questions and retrieved both signed four-page A4 originals. All eight printed prompts and all eight answers with their explanations matched independently checked tasks. Mosaics yielded 9 square units, 17 square units, 3 tiles and a difference of 2 square units. The floor problems yielded 18 square metres, 20 square units, 8 square metres and an overcount of 2 squares. Each of the eight page-footer QR codes decoded to its own lesson URL. [Production merge](https://github.com/oraskdev/eshkol/pull/325)

The tile displays, keyboard reveal controls and exercise lists were checked at 320, 390, 430, 768 and 1440 pixels. Automated accessibility checks found zero violations in those components. The test suite passed 1,156 tests and the production build, desktop, mobile and installed-app journeys passed. [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/48740116291/job/149830004981)

All six live guest requests to the national reports and exports required login. The signed-in learning account also lacked access to the checked national report and CSV. Classroom and super-admin permissions and small-group suppression were tested in an isolated database. An authenticated production super-admin session remains unverified.

## Accepted inventory

Eight new verified exercises bring the observed total to **2,049/50,000**. The inventory also contains 2,016 lessons, 1,008 detailed explanations, 259/300 institution and calendar pages and 10,396 accepted public pages excluding news. The remaining content shortfalls are 47,951 exercises and 41 calendar or institution pages.

The worksheet API listed 5,563 distinct worksheet URLs. Across 637 source-backed cohort and subject pairs, 1,216 of 2,548 difficulty cells reached ten listed worksheets. 1,332 were below ten, including 364 empty cells. Worksheet print acceptance and all-level URL union checks remain with the independent worksheet track. [Live worksheet coverage](https://kitaalef.com/api/learning/worksheet-coverage)

Both lesson URLs appeared in the learning sitemap. The root index, fourteen content sitemaps and the language sitemap were checked. Google and Bing indexing remains unconfirmed.

The recent-news sitemap had zero entries. The newest RSS item was older than 48 hours and the base sitemap schema requires at least one entry.

[Release receipts](../content/completion/grade-three-area-live.json)

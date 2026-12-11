# Editorial reservations at UTC midnight

A synthetic reservation recorded at 00:44 UTC exposed a daily accounting error in a PostgreSQL session set to Asia/Jerusalem. The comparison treated the stored UTC timestamp as local time and omitted the reservation. Text and image reservations now compare UTC timestamps on both sides of the daily boundary.

With the daily allowance reserved at 00:00 UTC, each regression test rejected the next reservation before the mocked provider received a request. The full suite passed 1,151 tests on the Jerusalem-time database. The text and image suites passed all 23 tests with the database default set to UTC.

Render published commit `3e95d76eba21751f472c1f2379e8ad858c0f6d1c`. The public health endpoint reported a successful database check. Anonymous requests to the national dashboard and its three protected endpoints were denied or redirected to sign-in. Production verification used read-only requests. Invoice reconciliation under master requirement 23 remains open. [Production merge](https://github.com/oraskdev/eshkol/pull/295) · [Verification receipts](../content/completion/editorial-charge-utc-live.json)

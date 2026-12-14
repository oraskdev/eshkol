import { readGa4Report } from "../../src/lib/growth/ga4";
import { growthAlerts } from "./growth-alerts";
import { growthReports } from "./growth-reports";
import { publishInstitutionReport } from "./institution-news";
import { publishEducationNotices } from "./education-news";
import { verifyEditionRelease } from "./verify-edition-release";
import { publishEditions } from "./editions";
import { publishSkyCandidate } from "./skywatch";
import { auditPublicLinks } from "./link-audit";
import { PrismaClient } from "@prisma/client";
import { publishDailyGuide } from "./upcoming";
import { assessOpportunities } from "./opportunities";
import { replenishHolidays } from "./calendar-discovery";
import { refreshCalendarLab } from "./calendar-lab";
import { weeklyDigest } from "./digest";
import { recheckPublished } from "./recheck";
import { scan } from "./radar";
import { announcePublication, submitIndexNow } from "./indexnow";
import { dailySitemapResubmit } from "../../src/lib/gsc/sitemaps";
import { seoCoverage } from "./seo-coverage";
const db = new PrismaClient();
let gscWarned = false;
async function run() {
  if (process.env.GA4_PROPERTY_ID) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    // Report provider availability only. Audience and event counts stay in the private dashboard.
    void readGa4Report(yesterday, yesterday)
      .then(report => console.info("GA4 property report status", report.state))
      .catch(() => console.info("GA4 property report status unavailable"));
  }
  do {
    const jobs = [
      ["growth-alerts", () => growthAlerts(db)],
      ["growth-reports", () => growthReports(db)],
      ["editions", () => publishEditions(db)],
      ["research", () => assessOpportunities(db)],
      ["calendar", () => refreshCalendarLab(db)],
      ["replenish", () => replenishHolidays(db)],
      ["news", () => scan(db)],
      ["israeli-education", () => publishEducationNotices(db)],
      ["institution-reporting", () => publishInstitutionReport(db)],
      ["skywatch", () => publishSkyCandidate(db, new Date())],
      ["corrections", () => recheckPublished(db)],
      [
        "magazine",
        async () => {
          const next = await publishDailyGuide(db);
          if (next) {
            console.log("KitaMagazine published", next);
            await announcePublication("magazine", next);
          }
        },
      ],
      ["digest", () => weeklyDigest(db)],
      ["links", () => auditPublicLinks(db)],
      ["release-crawl", () => verifyEditionRelease(db)],
      ["indexnow", () => submitIndexNow(db)],
      [
        "search-console-sitemaps",
        // Once a day at most (guarded inside); never throws, so it cannot fail the cycle.
        async () => {
          const result = await dailySitemapResubmit();
          if (result.status === "submitted" || result.status === "failed")
            console.log("Search Console sitemap resubmit", result.status, result.detail ?? "");
        },
      ],
      [
        "seo-coverage",
        // SEO autopilot: URL Inspection (at most 1,200/day, in chunks of 150), IndexNow for
        // not-indexed URLs (weekly per URL) and today's coverage snapshot. Never throws.
        async () => {
          const result = await seoCoverage(db);
          // Say once per process when Search Console is not configured, so a missing key is never silent.
          if ((result.status === "unconfigured" || result.status === "invalid") && !gscWarned) {
            gscWarned = true;
            console.warn("SEO coverage skipped: Search Console", result.status);
          }
          if (result.inspected || result.indexNow || result.status === "failed" || result.status === "quota")
            console.log("SEO coverage", result.status, result.inspected ?? 0, "inspected", result.indexNow ?? 0, "IndexNow", result.detail ?? "");
        },
      ],
    ] as const;
    let failed = false;
    for (const [name, job] of jobs) {
      try {
        await job();
        if (name === "growth-alerts" || name === "growth-reports")
          console.info("KitaRadar check completed", name);
      } catch (error) {
        failed = true;
        console.error(
          "KitaRadar job failed",
          name,
          (name === "release-crawl" || name === "indexnow") && error instanceof Error
            ? error.message.slice(0, 180)
            : error instanceof Error
              ? error.name
              : "error",
        );
      }
    }
    if (failed && process.argv.includes("--once"))
      throw Error("One or more editorial jobs failed");
    if (process.argv.includes("--once")) break;
    await new Promise((resolve) =>
      setTimeout(resolve, 300000 - (Date.now() % 300000) + 1000),
    );
  } while (true);
}
run()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

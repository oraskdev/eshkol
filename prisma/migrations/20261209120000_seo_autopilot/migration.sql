-- Additive only: SEO autopilot storage. Public URLs and Google index status; no personal data.
-- Creates three new tables; nothing existing is altered or dropped.
-- CreateTable
CREATE TABLE "seo_url_status" (
    "url" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "coverage_state" TEXT,
    "verdict" TEXT,
    "last_crawl_at" TIMESTAMP(3),
    "google_canonical" TEXT,
    "user_canonical" TEXT,
    "page_fetch_state" TEXT,
    "robots_state" TEXT,
    "inspected_at" TIMESTAMP(3),
    "first_indexed_at" TIMESTAMP(3),
    "last_indexnow_at" TIMESTAMP(3),
    "in_sitemap" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "seo_url_status_pkey" PRIMARY KEY ("url")
);

-- CreateTable
CREATE TABLE "seo_coverage_snapshot" (
    "date" TEXT NOT NULL,
    "total_urls" INTEGER NOT NULL,
    "inspected" INTEGER NOT NULL,
    "indexed" INTEGER NOT NULL,
    "by_state" JSONB NOT NULL,
    "by_section" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seo_coverage_snapshot_pkey" PRIMARY KEY ("date")
);

-- CreateTable
CREATE TABLE "seo_autopilot_log" (
    "id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT NOT NULL,
    "url" TEXT,
    "detail" TEXT NOT NULL,
    "ok" BOOLEAN NOT NULL,

    CONSTRAINT "seo_autopilot_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "seo_url_status_section_verdict_idx" ON "seo_url_status"("section", "verdict");

-- CreateIndex
CREATE INDEX "seo_url_status_inspected_at_idx" ON "seo_url_status"("inspected_at");

-- CreateIndex
CREATE INDEX "seo_autopilot_log_at_idx" ON "seo_autopilot_log"("at");

-- CreateIndex
CREATE INDEX "seo_autopilot_log_action_at_idx" ON "seo_autopilot_log"("action", "at");


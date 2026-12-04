CREATE TABLE "GrowthSignal" (
  "day" TEXT NOT NULL, "path" TEXT NOT NULL, "kind" TEXT NOT NULL, "bucket" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0, PRIMARY KEY ("day","path","kind","bucket")
);
CREATE INDEX "GrowthSignal_kind_day_idx" ON "GrowthSignal" ("kind","day");
CREATE TABLE "GrowthReport" (
  "key" TEXT PRIMARY KEY, "period" TEXT NOT NULL, "start" TIMESTAMP(3) NOT NULL,
  "end" TIMESTAMP(3) NOT NULL, "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "metrics" JSONB NOT NULL
);
CREATE INDEX "GrowthReport_period_end_idx" ON "GrowthReport" ("period","end");

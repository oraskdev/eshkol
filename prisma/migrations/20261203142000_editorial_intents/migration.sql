CREATE TABLE "EditorialOpportunity" (
  "key" TEXT PRIMARY KEY, "cluster" TEXT NOT NULL, "query" TEXT NOT NULL,
  "state" TEXT NOT NULL, "canonical" TEXT, "reason" TEXT NOT NULL,
  "source" TEXT NOT NULL, "owner" TEXT NOT NULL DEFAULT 'KitaAlef',
  "assessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "EditorialOpportunity_state_cluster_idx" ON "EditorialOpportunity"("state","cluster");

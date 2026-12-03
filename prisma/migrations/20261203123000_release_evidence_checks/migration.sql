CREATE TABLE "ReleaseEvidenceCheck" (
  "slug" TEXT PRIMARY KEY,
  "recordKey" TEXT NOT NULL UNIQUE REFERENCES "NewsRecord"("key") ON DELETE CASCADE,
  "source" TEXT NOT NULL,
  "releaseId" TEXT NOT NULL,
  "tag" TEXT NOT NULL,
  "eventAt" TIMESTAMP(3) NOT NULL,
  "nextAt" TIMESTAMP(3) NOT NULL,
  "lease" TEXT,
  "lastState" TEXT NOT NULL DEFAULT 'VERIFIED'
);
CREATE INDEX "ReleaseEvidenceCheck_nextAt_idx" ON "ReleaseEvidenceCheck"("nextAt");

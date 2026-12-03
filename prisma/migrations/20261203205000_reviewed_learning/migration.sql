CREATE TABLE "EditorialLearningUnit" (
  "slug" TEXT PRIMARY KEY, "lesson" JSONB NOT NULL, "practice" JSONB NOT NULL,
  "worksheets" JSONB NOT NULL, "answers" JSONB NOT NULL, "proof" JSONB NOT NULL,
  "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "EditorialLearningUnit_updatedAt_idx" ON "EditorialLearningUnit"("updatedAt");

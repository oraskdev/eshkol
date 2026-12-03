CREATE TABLE "EditorialPrintable" (
  "slug" TEXT NOT NULL PRIMARY KEY,
  "topic" TEXT NOT NULL,
  "purpose" TEXT NOT NULL,
  "worksheet" JSONB NOT NULL,
  "answers" JSONB NOT NULL,
  "proof" JSONB NOT NULL,
  "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "EditorialPrintable_topic_purpose_key" ON "EditorialPrintable"("topic", "purpose");

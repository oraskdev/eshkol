CREATE TABLE "EditorialLearningDraft" (
  "key" TEXT PRIMARY KEY,
  "sheetCount" INTEGER NOT NULL,
  "draft" JSONB NOT NULL,
  "feedback" TEXT
);

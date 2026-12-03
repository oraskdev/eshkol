CREATE TABLE "EditorialCharge" (
  "id" TEXT PRIMARY KEY,
  "month" TEXT NOT NULL,
  "task" TEXT NOT NULL,
  "stage" TEXT NOT NULL,
  "model" TEXT NOT NULL,
  "reservedMicros" INTEGER NOT NULL,
  "billedMicros" INTEGER,
  "inputTokens" INTEGER,
  "outputTokens" INTEGER,
  "result" TEXT NOT NULL DEFAULT 'RESERVED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "EditorialCharge_month_createdAt_idx" ON "EditorialCharge"("month","createdAt");

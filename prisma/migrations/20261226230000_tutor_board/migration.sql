-- Additive: parents' messages to tutors, reports, and two nullable columns on TutorAd.
ALTER TABLE "TutorAd" ADD COLUMN "hiddenAt" TIMESTAMP(3);
ALTER TABLE "TutorAd" ADD COLUMN "openingSentAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "TutorContact" (
    "id" TEXT NOT NULL,
    "adId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TutorReport" (
    "id" TEXT NOT NULL,
    "adId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TutorContact_accountId_createdAt_idx" ON "TutorContact"("accountId", "createdAt");
CREATE INDEX "TutorContact_adId_idx" ON "TutorContact"("adId");
CREATE INDEX "TutorContact_createdAt_idx" ON "TutorContact"("createdAt");
CREATE UNIQUE INDEX "TutorReport_adId_accountId_key" ON "TutorReport"("adId", "accountId");
CREATE INDEX "TutorReport_accountId_idx" ON "TutorReport"("accountId");

-- AddForeignKey
ALTER TABLE "TutorContact" ADD CONSTRAINT "TutorContact_adId_fkey" FOREIGN KEY ("adId") REFERENCES "TutorAd"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TutorContact" ADD CONSTRAINT "TutorContact_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TutorReport" ADD CONSTRAINT "TutorReport_adId_fkey" FOREIGN KEY ("adId") REFERENCES "TutorAd"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TutorReport" ADD CONSTRAINT "TutorReport_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

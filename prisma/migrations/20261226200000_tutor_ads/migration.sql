-- Additive: private tutors' ads (no existing table or column changes).
-- CreateTable
CREATE TABLE "TutorAd" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT,
    "contactEmail" TEXT,
    "manageToken" TEXT,
    "noticeAt" TIMESTAMP(3),
    "locale" TEXT NOT NULL DEFAULT 'he',
    "draft" JSONB,
    "live" JSONB,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reason" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "consentVersion" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "consentMethod" TEXT NOT NULL,
    "openingNotice" BOOLEAN NOT NULL DEFAULT false,
    "channel" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TutorAd_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TutorOptOut" (
    "fingerprint" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorOptOut_pkey" PRIMARY KEY ("fingerprint")
);

-- CreateIndex
CREATE UNIQUE INDEX "TutorAd_contactEmail_key" ON "TutorAd"("contactEmail");

-- CreateIndex
CREATE UNIQUE INDEX "TutorAd_manageToken_key" ON "TutorAd"("manageToken");

-- CreateIndex
CREATE INDEX "TutorAd_status_updatedAt_idx" ON "TutorAd"("status", "updatedAt");

-- CreateIndex
CREATE INDEX "TutorAd_ownerId_idx" ON "TutorAd"("ownerId");

-- AddForeignKey
ALTER TABLE "TutorAd" ADD CONSTRAINT "TutorAd_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;


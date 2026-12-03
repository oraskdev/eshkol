-- CreateTable
CREATE TABLE "LearningSubscription" (
    "accountId" TEXT NOT NULL,
    "stopCode" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" TEXT NOT NULL,

    CONSTRAINT "LearningSubscription_pkey" PRIMARY KEY ("accountId")
);

-- CreateTable
CREATE TABLE "DigestDelivery" (
    "accountId" TEXT NOT NULL,
    "week" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "leaseUntil" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "DigestDelivery_pkey" PRIMARY KEY ("accountId","week")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningSubscription_stopCode_key" ON "LearningSubscription"("stopCode");

-- AddForeignKey
ALTER TABLE "LearningSubscription" ADD CONSTRAINT "LearningSubscription_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigestDelivery" ADD CONSTRAINT "DigestDelivery_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningSubscription"("accountId") ON DELETE CASCADE ON UPDATE CASCADE;


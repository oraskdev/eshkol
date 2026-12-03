-- CreateTable
CREATE TABLE "LearningAccount" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "googleSub" TEXT,
    "persona" TEXT,
    "shareCode" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningSession" (
    "token" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningSession_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "LearningItem" (
    "accountId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "saved" BOOLEAN NOT NULL DEFAULT false,
    "rating" INTEGER,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "LearningItem_pkey" PRIMARY KEY ("accountId","slug")
);

-- CreateTable
CREATE TABLE "LearningEvent" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningDelivery" (
    "recipientId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningDelivery_pkey" PRIMARY KEY ("recipientId","slug")
);

-- CreateTable
CREATE TABLE "LearningConversion" (
    "day" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LearningConversion_pkey" PRIMARY KEY ("day","action","stage")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningAccount_email_key" ON "LearningAccount"("email");

-- CreateIndex
CREATE UNIQUE INDEX "LearningAccount_googleSub_key" ON "LearningAccount"("googleSub");

-- CreateIndex
CREATE UNIQUE INDEX "LearningAccount_shareCode_key" ON "LearningAccount"("shareCode");

-- CreateIndex
CREATE INDEX "LearningSession_expiresAt_idx" ON "LearningSession"("expiresAt");

-- CreateIndex
CREATE INDEX "LearningItem_slug_idx" ON "LearningItem"("slug");

-- CreateIndex
CREATE INDEX "LearningEvent_accountId_at_idx" ON "LearningEvent"("accountId", "at");

-- AddForeignKey
ALTER TABLE "LearningSession" ADD CONSTRAINT "LearningSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningItem" ADD CONSTRAINT "LearningItem_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEvent" ADD CONSTRAINT "LearningEvent_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningDelivery" ADD CONSTRAINT "LearningDelivery_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;


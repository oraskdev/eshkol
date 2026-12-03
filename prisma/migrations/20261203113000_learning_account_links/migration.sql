-- AlterTable
ALTER TABLE "LearningAccount" ADD COLUMN     "consentVersion" TEXT,
ADD COLUMN     "receiveResources" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verifiedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "LearningAccountLink" (
    "token" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningAccountLink_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE INDEX "LearningAccountLink_accountId_kind_idx" ON "LearningAccountLink"("accountId", "kind");

-- AddForeignKey
ALTER TABLE "LearningAccountLink" ADD CONSTRAINT "LearningAccountLink_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;


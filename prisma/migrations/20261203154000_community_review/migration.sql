CREATE TABLE "LearningContribution" (
 "id" TEXT PRIMARY KEY,"ownerId" TEXT NOT NULL REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "material" JSONB NOT NULL,"consent" TEXT NOT NULL,"status" TEXT NOT NULL DEFAULT 'PENDING',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "LearningContribution_status_createdAt_idx" ON "LearningContribution"("status","createdAt");
CREATE INDEX "LearningContribution_ownerId_idx" ON "LearningContribution"("ownerId");

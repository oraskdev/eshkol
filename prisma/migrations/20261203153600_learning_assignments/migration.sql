CREATE TABLE "LearningAssignment" (
 "code" TEXT PRIMARY KEY, "ownerId" TEXT NOT NULL REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "title" TEXT NOT NULL, "questions" JSONB NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "LearningAssignment_ownerId_createdAt_idx" ON "LearningAssignment"("ownerId","createdAt");
CREATE TABLE "LearningAttempt" (
 "assignmentCode" TEXT NOT NULL REFERENCES "LearningAssignment"("code") ON DELETE CASCADE ON UPDATE CASCADE,
 "accountId" TEXT NOT NULL REFERENCES "LearningAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "score" INTEGER NOT NULL, "total" INTEGER NOT NULL, "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY("assignmentCode","accountId")
);

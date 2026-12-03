-- CreateTable
CREATE TABLE "LearningAuthAttempt" (
    "key" TEXT NOT NULL,
    "browserHash" TEXT NOT NULL,
    "intent" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "phase" TEXT NOT NULL DEFAULT 'pending',

    CONSTRAINT "LearningAuthAttempt_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AcademicPeriod" (
    "id" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "startsOn" TEXT NOT NULL,
    "endsOn" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicPeriod_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LearningAuthAttempt_expiresAt_idx" ON "LearningAuthAttempt"("expiresAt");

-- CreateIndex
CREATE INDEX "AcademicPeriod_institution_startsOn_idx" ON "AcademicPeriod"("institution", "startsOn");


-- CreateTable
CREATE TABLE "EditorialSetting" (
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EditorialSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "EditorialRevision" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "operation" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "previous" JSONB NOT NULL,

    CONSTRAINT "EditorialRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningBudget" (
    "month" TEXT NOT NULL,
    "reservedMicros" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LearningBudget_pkey" PRIMARY KEY ("month")
);

-- CreateTable
CREATE TABLE "LearningHint" (
    "key" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningHint_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "EditorialRevision_slug_at_idx" ON "EditorialRevision"("slug", "at");


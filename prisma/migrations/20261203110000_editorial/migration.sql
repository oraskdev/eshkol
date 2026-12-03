-- CreateTable
CREATE TABLE "Publication" (
    "slug" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "intro" TEXT NOT NULL,
    "sections" JSONB NOT NULL,
    "resource" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "evidence" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Publication_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "NewsSource" (
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "etag" TEXT,
    "lastModified" TEXT,
    "checkedAt" TIMESTAMP(3),
    "succeededAt" TIMESTAMP(3),
    "nextAt" TIMESTAMP(3) NOT NULL,
    "leaseUntil" TIMESTAMP(3),
    "leaseId" TEXT,
    "failures" INTEGER NOT NULL DEFAULT 0,
    "state" TEXT NOT NULL,
    "detail" TEXT,

    CONSTRAINT "NewsSource_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "NewsRecord" (
    "key" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "eventAt" TIMESTAMP(3) NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL,
    "stages" JSONB NOT NULL,
    "evidence" JSONB NOT NULL,

    CONSTRAINT "NewsRecord_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "RadarRun" (
    "slot" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "checked" INTEGER NOT NULL DEFAULT 0,
    "published" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RadarRun_pkey" PRIMARY KEY ("slot")
);

-- CreateIndex
CREATE INDEX "Publication_channel_status_publishedAt_idx" ON "Publication"("channel", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "NewsSource_nextAt_idx" ON "NewsSource"("nextAt");

-- CreateIndex
CREATE INDEX "NewsRecord_status_eventAt_idx" ON "NewsRecord"("status", "eventAt");


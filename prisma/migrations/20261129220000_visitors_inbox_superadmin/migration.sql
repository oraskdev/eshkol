ALTER TABLE "User" ADD COLUMN "isSuperAdmin" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "PageView" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "audience" TEXT NOT NULL DEFAULT 'anon',
    "referrer" TEXT,
    "device" TEXT NOT NULL DEFAULT 'desktop',
    "country" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PageView_createdAt_idx" ON "PageView"("createdAt");

CREATE TABLE "InboxMessage" (
    "id" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "providerId" TEXT,
    "threadKey" TEXT NOT NULL,
    "fromAddr" TEXT NOT NULL,
    "fromName" TEXT,
    "toAddr" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "html" TEXT,
    "messageId" TEXT,
    "inReplyTo" TEXT,
    "attachments" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "sentById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InboxMessage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InboxMessage_providerId_key" ON "InboxMessage"("providerId");
CREATE INDEX "InboxMessage_threadKey_createdAt_idx" ON "InboxMessage"("threadKey", "createdAt");
CREATE INDEX "InboxMessage_createdAt_idx" ON "InboxMessage"("createdAt");

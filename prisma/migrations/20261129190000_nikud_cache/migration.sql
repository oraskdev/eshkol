CREATE TABLE "NikudCache" (
    "hash" TEXT NOT NULL,
    "plain" TEXT NOT NULL,
    "vocalized" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NikudCache_pkey" PRIMARY KEY ("hash")
);

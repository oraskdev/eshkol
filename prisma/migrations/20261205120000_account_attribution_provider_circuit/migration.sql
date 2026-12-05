-- Per-account signup provenance (nullable, set once) and explicit QA label.
ALTER TABLE "LearningAccount" ADD COLUMN "signupMethod" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupAction" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupPath" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "qaSynthetic" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "LearningAccount" ADD COLUMN "qaMarkedAt" TIMESTAMP(3);

-- Shared AI provider circuit breaker.
CREATE TABLE "ProviderCircuit" (
    "provider" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'closed',
    "category" TEXT,
    "code" TEXT,
    "openedAt" TIMESTAMP(3),
    "retryAt" TIMESTAMP(3),
    "failures" INTEGER NOT NULL DEFAULT 0,
    "lastFailureAt" TIMESTAMP(3),
    "lastSuccessAt" TIMESTAMP(3),
    "lastProbeAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProviderCircuit_pkey" PRIMARY KEY ("provider")
);

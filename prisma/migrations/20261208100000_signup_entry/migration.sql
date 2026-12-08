-- First-touch acquisition context for public learning accounts. Additive and nullable:
-- accounts created earlier keep NULL ("not recorded") and are never back-filled by guessing.
ALTER TABLE "LearningAccount" ADD COLUMN "signupChannel" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupSource" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupCampaign" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupLanding" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupDevice" TEXT;
ALTER TABLE "LearningAccount" ADD COLUMN "signupLocale" TEXT;
CREATE INDEX "LearningAccount_createdAt_idx" ON "LearningAccount"("createdAt");

ALTER TABLE "ClassRoom" ADD COLUMN "introVideoKey" TEXT;
ALTER TABLE "ClassRoom" ADD COLUMN "introPosterKey" TEXT;
ALTER TABLE "ClassRoom" ADD COLUMN "introPublic" BOOLEAN NOT NULL DEFAULT false;

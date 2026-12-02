CREATE TABLE "VisitorPresence" (
  "visitor" TEXT PRIMARY KEY,
  "path" TEXT NOT NULL,
  "lastSeen" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "VisitorPresence_lastSeen_idx" ON "VisitorPresence"("lastSeen");

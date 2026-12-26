-- Tutors who gave only a phone number. Additive: existing rows keep NULL.
ALTER TABLE "TutorAd" ADD COLUMN "contactPhone" TEXT;
CREATE UNIQUE INDEX "TutorAd_contactPhone_key" ON "TutorAd"("contactPhone");

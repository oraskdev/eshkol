ALTER TABLE "InboxMessage" ADD COLUMN "salesTopic" TEXT, ADD COLUMN "orderedAt" TIMESTAMP(3);

UPDATE "InboxMessage" SET "salesTopic" = 'general'
WHERE "direction" = 'IN' AND "providerId" IS NULL
  AND lower("toAddr") = 'sales@kitaalef.com' AND "subject" = 'פנייה מהאתר להקמת מרחב כיתתי';

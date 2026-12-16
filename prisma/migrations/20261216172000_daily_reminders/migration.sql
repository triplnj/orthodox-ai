CREATE TABLE IF NOT EXISTS "DailyReminderPreference" (
  "userId" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "enabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "consentedAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "unsubscribeTokenHash" TEXT UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS "DailyReminderDelivery" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "day" DATE NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "sentAt" TIMESTAMP(3),
  UNIQUE ("userId", "day")
);
CREATE INDEX IF NOT EXISTS "DailyReminderDelivery_day_idx" ON "DailyReminderDelivery"("day");
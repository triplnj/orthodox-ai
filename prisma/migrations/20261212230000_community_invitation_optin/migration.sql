CREATE TABLE IF NOT EXISTS "CommunityApplication" (
  "userId" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "room" TEXT NOT NULL CHECK ("room" IN ('fellowship','scripture')),
  "topic" TEXT NOT NULL,
  "motivation" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','APPROVED','REJECTED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CommunityApplication_status_createdAt_idx" ON "CommunityApplication"("status","createdAt");
CREATE TABLE IF NOT EXISTS "CommunityInvitation" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "tokenHash" TEXT NOT NULL UNIQUE,
  "status" TEXT NOT NULL DEFAULT 'PENDING_SEND'
    CHECK ("status" IN ('PENDING_SEND','SENT','FAILED','ACCEPTED','REVOKED')),
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "sentAt" TIMESTAMP(3),
  "acceptedAt" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "CommunityInvitation_userId_status_createdAt_idx" ON "CommunityInvitation"("userId","status","createdAt");
CREATE INDEX IF NOT EXISTS "CommunityInvitation_status_expiresAt_idx" ON "CommunityInvitation"("status","expiresAt");

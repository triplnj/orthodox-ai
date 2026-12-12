-- Additive pilot community tables. All user-submitted content is pending moderation.
CREATE TABLE "CommunityMember" (
  "userId" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "status" TEXT NOT NULL DEFAULT 'INVITED' CHECK ("status" IN ('INVITED','SUSPENDED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "CommunityPost" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "room" TEXT NOT NULL CHECK ("room" IN ('fellowship','scripture')),
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','PUBLISHED','REMOVED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "CommunityPost_room_status_createdAt_idx" ON "CommunityPost" ("room","status","createdAt");
CREATE INDEX "CommunityPost_userId_createdAt_idx" ON "CommunityPost" ("userId","createdAt");
CREATE TABLE "CommunityComment" (
  "id" TEXT PRIMARY KEY,
  "postId" TEXT NOT NULL REFERENCES "CommunityPost"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "body" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','PUBLISHED','REMOVED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "CommunityComment_postId_status_createdAt_idx" ON "CommunityComment" ("postId","status","createdAt");
CREATE INDEX "CommunityComment_userId_createdAt_idx" ON "CommunityComment" ("userId","createdAt");
CREATE TABLE "CommunityReport" (
  "id" TEXT PRIMARY KEY,
  "reporterId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "postId" TEXT,
  "commentId" TEXT,
  "reason" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'OPEN' CHECK ("status" IN ('OPEN','RESOLVED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CommunityReport_one_target" CHECK (("postId" IS NULL) <> ("commentId" IS NULL))
);
CREATE INDEX "CommunityReport_status_createdAt_idx" ON "CommunityReport" ("status","createdAt");
CREATE INDEX "CommunityReport_reporterId_createdAt_idx" ON "CommunityReport" ("reporterId","createdAt");

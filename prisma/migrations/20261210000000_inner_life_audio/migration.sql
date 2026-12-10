-- Pilot audio storage in Neon. Limit files to 16 MiB; migrate to object storage before scaling.
CREATE TABLE IF NOT EXISTS "AudioEpisode" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "slug" TEXT NOT NULL,
 "episodeNumber" INTEGER NOT NULL,
 "title" TEXT NOT NULL,
 "description" TEXT NOT NULL,
 "scripture" TEXT NOT NULL,
 "practice" TEXT NOT NULL,
 "eveningQuestion" TEXT NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'DRAFT',
 "byteLength" INTEGER NOT NULL DEFAULT 0,
 "chunkCount" INTEGER NOT NULL DEFAULT 0,
 "durationSeconds" INTEGER,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "publishedAt" TIMESTAMP(3),
 CONSTRAINT "AudioEpisode_status_check" CHECK ("status" IN ('DRAFT','PUBLISHED'))
);
CREATE UNIQUE INDEX IF NOT EXISTS "AudioEpisode_slug_key" ON "AudioEpisode" ("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "AudioEpisode_episodeNumber_key" ON "AudioEpisode" ("episodeNumber");
CREATE INDEX IF NOT EXISTS "AudioEpisode_status_publishedAt_idx" ON "AudioEpisode" ("status", "publishedAt");

CREATE TABLE IF NOT EXISTS "AudioChunk" (
 "episodeId" TEXT NOT NULL REFERENCES "AudioEpisode"("id") ON DELETE CASCADE,
 "index" INTEGER NOT NULL,
 "data" BYTEA NOT NULL,
 PRIMARY KEY ("episodeId", "index")
);

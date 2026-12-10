export const AUDIO_CHUNK_BYTES = 1024 * 1024;
export const MAX_AUDIO_BYTES = 16 * 1024 * 1024;
export const MAX_AUDIO_CHUNKS = 16;

export function validEpisodeMetadata(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const data = body as Record<string, unknown>;
  const fields = ["title", "description", "scripture", "practice", "eveningQuestion"] as const;
  if (!fields.every(key => typeof data[key] === "string" && (data[key] as string).trim().length > 2 &&
    (data[key] as string).trim().length <= (key === "title" ? 120 : 1500))) return null;
  const episodeNumber = data.episodeNumber;
  if (!Number.isInteger(episodeNumber) || Number(episodeNumber) < 1 || Number(episodeNumber) > 999) return null;
  const number = Number(episodeNumber);
  const slug = `episode-${String(number).padStart(2, "0")}`;
  return {
    slug,
    episodeNumber: number,
    title: String(data.title).trim(),
    description: String(data.description).trim(),
    scripture: String(data.scripture).trim(),
    practice: String(data.practice).trim(),
    eveningQuestion: String(data.eveningQuestion).trim(),
  };
}

export function isSameOriginRequest(request: Request): boolean {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (!origin || !host || request.headers.get("sec-fetch-site") === "cross-site") return false;
    const url = new URL(origin);
    return (url.protocol === "https:" || url.protocol === "http:") && url.host === host;
  } catch { return false; }
}

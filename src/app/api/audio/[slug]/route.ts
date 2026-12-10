import { prisma } from "@/lib/prisma";
import { AUDIO_CHUNK_BYTES } from "@/lib/audioPilot";
import { getBlogAdminUser } from "@/lib/blogAdmin";

const headers = {
  "Content-Type": "audio/mpeg",
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=300",
  "X-Content-Type-Options": "nosniff",
};

async function audioResponse(request: Request, slug: string, head = false) {
  const episode = await prisma.audioEpisode.findUnique({ where: { slug },
    select: { id: true, status: true, byteLength: true, chunkCount: true } });
  if (!episode || episode.byteLength <= 0 || (episode.status !== "PUBLISHED" && !(await getBlogAdminUser())))
    return new Response("Not found", { status: 404 });
  const total = episode.byteLength;
  const range = request.headers.get("range");
  let start = 0, end = total - 1, partial = false;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!m || (!m[1] && !m[2])) return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${total}` } });
    if (m[1]) {
      start = Number(m[1]);
      end = m[2] ? Number(m[2]) : total - 1;
    } else {
      const suffix = Number(m[2]);
      if (suffix < 1) return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${total}` } });
      start = Math.max(0, total - suffix);
    }
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= total || end < start)
      return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${total}` } });
    end = Math.min(end, total - 1, start + AUDIO_CHUNK_BYTES - 1);
    partial = true;
  }
  const responseHeaders = { ...headers,
    ...(episode.status !== "PUBLISHED" ? { "Cache-Control": "private, no-store" } : {}),
    "Content-Length": String(end - start + 1),
    ...(partial ? { "Content-Range": `bytes ${start}-${end}/${total}` } : {}) };
  if (head) return new Response(null, { status: partial ? 206 : 200, headers: responseHeaders });
  const first = Math.floor(start / AUDIO_CHUNK_BYTES);
  const last = Math.floor(end / AUDIO_CHUNK_BYTES);
  const chunks = await prisma.audioChunk.findMany({
    where: { episodeId: episode.id, index: { gte: first, lte: last } },
    orderBy: { index: "asc" }, select: { index: true, data: true },
  });
  if (chunks.length !== last - first + 1 || chunks.some((c, i) => c.index !== first + i))
    return new Response("Audio unavailable", { status: 503 });
  const combined = Buffer.concat(chunks.map(c => Buffer.from(c.data)));
  const content = combined.subarray(start - first * AUDIO_CHUNK_BYTES, end - first * AUDIO_CHUNK_BYTES + 1);
  return new Response(new Uint8Array(content), { status: partial ? 206 : 200, headers: responseHeaders });
}
export async function GET(request: Request, ctx: { params: Promise<{ slug: string }> }) {
  return audioResponse(request, (await ctx.params).slug);
}
export async function HEAD(request: Request, ctx: { params: Promise<{ slug: string }> }) {
  return audioResponse(request, (await ctx.params).slug, true);
}

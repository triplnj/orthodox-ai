import { isSameOriginRequest } from "@/lib/audioPilot";
import { NextResponse } from "next/server";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
import { AUDIO_CHUNK_BYTES, MAX_AUDIO_BYTES, MAX_AUDIO_CHUNKS } from "@/lib/audioPilot";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getBlogAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const { id } = await ctx.params;
  const episode = await prisma.audioEpisode.findUnique({ where: { id }, select: { status: true } });
  if (!episode || episode.status !== "DRAFT") return NextResponse.json({ error: "Episode is not editable" }, { status: 409 });
  const chunks = await prisma.audioChunk.findMany({
    where: { episodeId: id }, orderBy: { index: "asc" }, select: { index: true, data: true },
  });
  const total = chunks.reduce((n, part) => n + part.data.length, 0);
  if (chunks.length === 0 || chunks.length > MAX_AUDIO_CHUNKS || total > MAX_AUDIO_BYTES ||
      chunks.some((part, i) => part.index !== i || part.data.length < 1 ||
      (i < chunks.length - 1 && part.data.length !== AUDIO_CHUNK_BYTES))) {
    return NextResponse.json({ error: "File is incomplete or too large" }, { status: 400 });
  }
  await prisma.audioEpisode.update({ where: { id }, data: { byteLength: total, chunkCount: chunks.length } });
  return NextResponse.json({ bytes: total, ready: true });
}

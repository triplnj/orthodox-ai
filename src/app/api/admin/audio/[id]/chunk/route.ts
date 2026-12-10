import { isSameOriginRequest } from "@/lib/audioPilot";
import { NextResponse } from "next/server";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
import { AUDIO_CHUNK_BYTES, MAX_AUDIO_CHUNKS } from "@/lib/audioPilot";

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getBlogAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const { id } = await ctx.params;
  const index = Number(request.headers.get("x-audio-chunk"));
  if (!Number.isInteger(index) || index < 0 || index >= MAX_AUDIO_CHUNKS) {
    return NextResponse.json({ error: "Invalid chunk" }, { status: 400 });
  }
  const declared = Number(request.headers.get("content-length"));
  if (!Number.isInteger(declared) || declared < 1 || declared > AUDIO_CHUNK_BYTES) {
    return NextResponse.json({ error: "Chunk must be 1 MiB or smaller" }, { status: 413 });
  }
  const episode = await prisma.audioEpisode.findUnique({ where: { id }, select: { status: true } });
  if (!episode || episode.status !== "DRAFT") return NextResponse.json({ error: "Episode is not editable" }, { status: 409 });
  const data = Buffer.from(await request.arrayBuffer());
  if (!data.length || data.length > AUDIO_CHUNK_BYTES || data.length !== declared) {
    return NextResponse.json({ error: "Invalid chunk size" }, { status: 413 });
  }
  // Only allow sequential chunks, with a retry for the most recent chunk.
  const last = await prisma.audioChunk.findFirst({ where: { episodeId: id }, orderBy: { index: "desc" }, select: { index: true } });
  const expected = last ? last.index + 1 : 0;
  if (index !== expected && index !== expected - 1) {
    return NextResponse.json({ error: "Upload chunks sequentially" }, { status: 409 });
  }
  if (index === 0 && !(data.subarray(0, 3).toString() === "ID3" || (data[0] === 0xff && (data[1] & 0xe0) === 0xe0))) {
    return NextResponse.json({ error: "File does not appear to be MP3" }, { status: 415 });
  }
  await prisma.audioChunk.upsert({
    where: { episodeId_index: { episodeId: id, index } },
    update: { data }, create: { episodeId: id, index, data },
  });
  return NextResponse.json({ index, bytes: data.length });
}

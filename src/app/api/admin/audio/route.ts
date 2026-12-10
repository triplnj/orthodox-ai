import { isSameOriginRequest } from "@/lib/audioPilot";
import { NextResponse } from "next/server";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
import { validEpisodeMetadata } from "@/lib/audioPilot";

export async function POST(request: Request) {
  if (!(await getBlogAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 12000) {
    return NextResponse.json({ error: "Metadata too large" }, { status: 413 });
  }
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const input = validEpisodeMetadata(body);
  if (!input) return NextResponse.json({ error: "Invalid metadata" }, { status: 400 });
  const existing = await prisma.audioEpisode.findFirst({
    where: { OR: [{ slug: input.slug }, { episodeNumber: input.episodeNumber }] },
    select: { id: true },
  });
  if (existing) return NextResponse.json({ error: "Episode number already exists" }, { status: 409 });
  try {
    const episode = await prisma.audioEpisode.create({ data: input, select: { id: true, slug: true } });
    return NextResponse.json(episode, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create episode" }, { status: 409 });
  }
}

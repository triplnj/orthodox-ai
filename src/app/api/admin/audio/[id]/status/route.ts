import { isSameOriginRequest } from "@/lib/audioPilot";
import { NextResponse } from "next/server";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getBlogAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const { id } = await ctx.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("published" in body) || typeof body.published !== "boolean") {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const episode = await prisma.audioEpisode.findUnique({ where: { id } });
  if (!episode) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (body.published && (episode.chunkCount < 1 || episode.byteLength < 1024)) {
    return NextResponse.json({ error: "Upload and finalize MP3 before publishing" }, { status: 409 });
  }
  const updated = await prisma.audioEpisode.update({ where: { id },
    data: { status: body.published ? "PUBLISHED" : "DRAFT",
      publishedAt: body.published ? (episode.publishedAt ?? new Date()) : null } });
  return NextResponse.json({ status: updated.status });
}

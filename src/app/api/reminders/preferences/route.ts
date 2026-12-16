import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({ enabled: false, available: false });
  const pref = await prisma.reminderPreference.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ enabled: pref?.enabled === true, available: true });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({ error: "Verified sign-in required" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin || request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) {
    return NextResponse.json({ error: "JSON required" }, { status: 415 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 256) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let data: unknown;
  try { data = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length !== 1 ||
      typeof (data as { enabled?: unknown }).enabled !== "boolean") {
    return NextResponse.json({ error: "Invalid preference" }, { status: 400 });
  }
  const enabled = (data as {enabled: boolean}).enabled;
  await prisma.reminderPreference.upsert({
    where: { userId: user.id },
    create: { userId: user.id, enabled, frequency: "weekly" },
    update: { enabled },
  });
  return NextResponse.json({ enabled });
}

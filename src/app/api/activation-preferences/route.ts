import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({ error: "Verification required" }, { status: 401 });
  const preference = await prisma.activationPreference.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ reminders: preference?.reminders ?? false });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({ error: "Verification required" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin || request.headers.get("sec-fetch-site") === "cross-site")
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json"))
    return NextResponse.json({ error: "JSON required" }, { status: 415 });
  if (Number(request.headers.get("content-length") ?? 0) > 128)
    return NextResponse.json({ error: "Invalid request" }, { status: 413 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).length !== 1 || typeof (body as { reminders?: unknown }).reminders !== "boolean")
    return NextResponse.json({ error: "Invalid preference" }, { status: 400 });
  const reminders = (body as { reminders: boolean }).reminders;
  await prisma.activationPreference.upsert({
    where: { userId: user.id },
    create: { userId: user.id, reminders },
    update: { reminders },
  });
  return NextResponse.json({ reminders });
}

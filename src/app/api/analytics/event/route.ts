import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const events = {
  today_view: "analytics:today_view",
  pricing_view: "analytics:pricing_view",
  checkout_click: "analytics:checkout_click",
  chat_view: "analytics:chat_view",
  journal_view: "analytics:journal_view",
  audio_library_view: "analytics:audio_library_view",
  community_view: "analytics:community_view",
  dashboard_view: "analytics:dashboard_view",
  start_today: "analytics:start_today",
  start_audio: "analytics:start_audio",
  start_chat: "analytics:start_chat",
  start_journal: "analytics:start_journal",
} as const;

export async function POST(request: Request) {
  // Accept only same-origin browser events; do not accept user IDs or free text.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  let validOrigin = false;
  try {
    if (origin && host) {
      const originUrl = new URL(origin);
      validOrigin = originUrl.host === host && ["https:", "http:"].includes(originUrl.protocol);
    }
  } catch { validOrigin = false; }
  if (!validOrigin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("application/json")) {
    return NextResponse.json({ error: "Invalid content type" }, { status: 415 });
  }
  const user = await getSessionUser();
  if (!user) return new NextResponse(null, { status: 204 });

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Cross-site event denied" }, { status: 403 });
  }
  let body: unknown;
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 512) throw new Error("too long");
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).length !== 1 || !Object.hasOwn(body, "event")) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  const event = (body as { event: unknown }).event;
  if (typeof event !== "string" || !Object.hasOwn(events, event)) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  // One event per authenticated account, type and UTC day: useful for measuring
  // unique daily engagement and resistant to repeated navigation/reloads.
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const feature = events[event as keyof typeof events];
  const existing = await prisma.usageLog.findFirst({
    where: { userId: user.id, feature, createdAt: { gte: start } },
    select: { id: true },
  });
  if (!existing) {
    await prisma.usageLog.create({ data: { userId: user.id, feature } });
  }
  return new NextResponse(null, { status: 204 });
}

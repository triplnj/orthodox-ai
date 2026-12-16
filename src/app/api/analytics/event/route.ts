import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const events = {
  today_view: "analytics:today_view",
  pricing_view: "analytics:pricing_view",
  checkout_click: "analytics:checkout_click",
  app_visit: "analytics:app_visit",
  chat_view: "analytics:chat_view",
  scripture_view: "analytics:scripture_view",
  inner_life_view: "analytics:inner_life_view",
  onboarding_choice_today: "analytics:onboarding_choice_today",
  onboarding_choice_chat: "analytics:onboarding_choice_chat",
  onboarding_choice_scripture: "analytics:onboarding_choice_scripture",
  onboarding_choice_inner_life: "analytics:onboarding_choice_inner_life",
  first_step_open_today: "analytics:first_step_open_today",
  first_step_open_chat: "analytics:first_step_open_chat",
  first_step_open_scripture: "analytics:first_step_open_scripture",
  first_step_open_inner_life: "analytics:first_step_open_inner_life",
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
  // First-step selection is recorded only once per account; daily page views
  // and first-step click events remain limited to one per UTC day.
  const lifetimeEvent = feature.startsWith("analytics:onboarding_choice_");
  const existing = await prisma.usageLog.findFirst({
    where: { userId: user.id, feature, ...(lifetimeEvent ? {} : { createdAt: { gte: start } }) },
    select: { id: true },
  });
  if (!existing) {
    await prisma.usageLog.create({ data: { userId: user.id, feature } });
  }
  return new NextResponse(null, { status: 204 });
}

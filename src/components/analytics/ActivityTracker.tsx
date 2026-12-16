"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Registered-user activation analytics only. No cookies, fingerprints, text,
// query strings, email addresses, chat content or journal content are sent.
const trackedPaths: Record<string, string> = {
  "/today": "today_view",
  "/pricing": "pricing_view",
  "/chat": "chat_view",
  "/scripture": "scripture_view",
  "/inner-life": "inner_life_view",
};

export function ActivityTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const event = trackedPaths[pathname];
    if (!event && pathname !== "/dashboard" && !pathname.startsWith("/inner-life/")) return;
    if (event) void fetch("/api/analytics/event", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
    void recordAnalyticsEvent("app_visit");
  }, [pathname]);
  return null;
}

export function recordCheckoutIntent() {
  void fetch("/api/analytics/event", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "checkout_click" }),
    keepalive: true,
  }).catch(() => {});
}

export function recordAnalyticsEvent(event: string): Promise<void> {
  return fetch("/api/analytics/event", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).then(() => {}).catch(() => {});
}

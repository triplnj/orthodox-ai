"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Registered-user activation analytics only. No cookies, fingerprints, text,
// query strings, email addresses, chat content or journal content are sent.
const trackedPaths: Record<string, string> = {
  "/today": "today_view",
  "/pricing": "pricing_view",
  "/dashboard": "dashboard_view",
  "/inner-life": "inner_life_view",
  "/community": "community_view",
  "/journal": "journal_view",
  "/prayers": "prayers_view",
  "/fasting": "fasting_view",
  "/scripture": "scripture_view",
};

export function ActivityTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const event = trackedPaths[pathname] ?? (pathname.startsWith("/inner-life/") ? "audio_episode_view" : undefined);
    if (!event) return;
    void fetch("/api/analytics/event", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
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

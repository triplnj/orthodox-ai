"use client";

import { useEffect, useState } from "react";

export function WeeklyReminderOptIn() {
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    void fetch("/api/reminders/preferences", { cache: "no-store" })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: { enabled: boolean; available: boolean }) => {
        if (alive) { setEnabled(data.enabled); setAvailable(data.available); setReady(true); }
      }).catch(() => {});
    return () => { alive = false; };
  }, []);

  async function save(next: boolean) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/reminders/preferences", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      if (!response.ok) throw new Error("Could not update your choice.");
      setEnabled(next);
    } catch { setError("Your preference could not be saved. Please try again."); }
    finally { setBusy(false); }
  }
  if (!ready || !available) return null;
  return <section className="mt-8 rounded-2xl border border-white/20 bg-white/5 p-6">
    <h2 className="text-xl font-semibold">A weekly reminder to return</h2>
    <p className="mt-2 text-sm leading-7 text-gray-200">
      Optionally receive a short email about a new OrthodoxAI lesson or daily reading. No marketing emails are required.
      We are preparing this service; choosing yes saves your preference, but emails will begin only when delivery is enabled.
    </p>
    <label className="mt-4 flex items-start gap-3 text-sm">
      <input type="checkbox" checked={enabled} disabled={busy} onChange={e => void save(e.target.checked)} className="mt-1"/>
      <span>I'd like to receive a weekly OrthodoxAI learning reminder. I can turn this off here at any time.</span>
    </label>
    {error && <p role="alert" className="mt-3 text-sm text-red-200">{error}</p>}
  </section>;
}

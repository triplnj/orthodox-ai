"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const steps = [
  { title: "Discover today's Scripture and prayer", description: "Begin with the daily Gospel, prayer and reflection.", href: "/today", label: "Read Today", event: "journey_today" },
  { title: "Listen and put one teaching into practice", description: "Explore The Inner Life audio lessons and a practical exercise.", href: "/inner-life", label: "Explore audio", event: "journey_audio" },
  { title: "Ask a question or reflect privately", description: "Ask about Orthodox teaching or start a private journal entry.", href: "/chat", label: "Ask a question", event: "journey_chat" },
] as const;
function track(event: string) {
  void fetch("/api/analytics/event", {
    method: "POST", credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => {});
}

export function ActivationJourney({ firstTime }: { firstTime: boolean }) {
  const [reminders, setReminders] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    fetch("/api/activation-preferences", { cache: "no-store" })
      .then(async response => { if (!response.ok) return; const value = await response.json(); setReminders(value.reminders === true); setLoaded(true); })
      .catch(() => {});
  }, []);
  async function update(value: boolean) {
    setSaving(true); setNote("");
    try {
      const response = await fetch("/api/activation-preferences", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminders: value }),
      });
      if (!response.ok) throw new Error("Unable to save preference");
      setReminders(value);
      setNote(value ? "Preference saved. Reminders are not being sent yet." : "Reminder preference turned off.");
      track(value ? "reminder_optin" : "reminder_optout");
    } catch { setNote("Could not save the preference. Try again."); }
    finally { setSaving(false); }
  }
  return <section className="mt-9 rounded-2xl border border-indigo-200 bg-white p-6 text-gray-950 shadow-sm sm:p-8" aria-labelledby="activation-title">
    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-800">START HERE · LEARN → PRACTICE → REFLECT</p>
    <h2 id="activation-title" className="mt-3 text-2xl font-semibold">{firstTime ? "Your first week with OrthodoxAI" : "Continue your spiritual learning rhythm"}</h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-700">Choose one small step today. These resources are available without purchasing a subscription. OrthodoxAI complements rather than replaces life in the Church.</p>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {steps.map((item, index) => <div key={item.event} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
        <p className="text-xs font-semibold text-gray-500">STEP {index+1}</p>
        <h3 className="mt-2 font-semibold">{item.title}</h3>
        <p className="mt-3 text-sm leading-6 text-gray-600">{item.description}</p>
        <Link href={item.href} onClick={() => track(item.event)} className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">{item.label}</Link>
      </div>)}
    </div>
    {loaded && <div className="mt-6 rounded-xl border border-gray-200 p-5">
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1" checked={reminders} disabled={saving} onChange={e => update(e.target.checked)}/>
        <span><strong>I'd like occasional emails about new daily reflections and Inner Life episodes.</strong>
          <span className="mt-1 block text-gray-600">Optional. Your preference is saved, but automated reminder delivery is not active yet. You can turn this off here at any time.</span>
        </span>
      </label>
      {note && <p role="status" className="mt-2 text-xs text-gray-600">{note}</p>}
    </div>}
  </section>;
}

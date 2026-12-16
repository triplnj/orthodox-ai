"use client";

import { useState } from "react";

export function EmailReminderOptIn() {
  const [enabled,setEnabled] = useState<boolean | null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false);
  async function load() {
    try {const r=await fetch("/api/reminder-preferences",{cache:"no-store"});if(!r.ok)throw Error();const data=await r.json() as {enabled:boolean};setEnabled(data.enabled);setLoaded(true);}
    catch{setError("Could not load your reminder preferences.");}
  }
  async function update(next: boolean) {
    setBusy(true);setError("");
    try{const r=await fetch("/api/reminder-preferences",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:next})});if(!r.ok)throw Error();setEnabled(next);}
    catch{setError("Could not save your preference. Please try again.");}
    finally{setBusy(false);}
  }
  return <section className="mt-8 rounded-2xl border border-white/25 bg-white p-6 text-gray-950 sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Optional email updates</p>
    <h2 className="mt-2 text-xl font-semibold">Stay connected to your daily reading</h2>
    <p className="mt-3 text-sm leading-7 text-gray-700">Choose whether you want occasional emails about new daily reflections or episodes of The Inner Life. No marketing emails are sent by this setting. You can unsubscribe any time.</p>
    {!loaded ? <button onClick={load} type="button" className="mt-4 rounded-lg border px-4 py-2 text-sm font-semibold">Manage email preference</button> :
      <label className="mt-5 flex items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={enabled===true} disabled={busy} onChange={e=>update(e.target.checked)} className="h-4 w-4"/>
        Email me about new OrthodoxAI spiritual content
      </label>}
    <p className="mt-2 text-xs text-gray-500">You won't receive these messages until the optional reminder delivery system is activated.</p>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
  </section>;
}

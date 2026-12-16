"use client";
import { useEffect, useState } from "react";

export function DailyReminderPreference({ compact = false }: { compact?: boolean }) {
  const [enabled,setEnabled]=useState(false);
  const [verified,setVerified]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    let current=true;
    fetch("/api/reminders/preferences",{cache:"no-store"}).then(async r=>{
      if(!r.ok)throw Error("Preferences unavailable");
      return r.json();
    }).then(data=>{if(current){setEnabled(data.enabled);setVerified(data.verified)}})
      .catch(()=>{if(current)setMessage("Could not load reminder preferences.")})
      .finally(()=>{if(current)setLoading(false)});
    return ()=>{current=false};
  },[]);
  async function update(next:boolean) {
    setSaving(true);setMessage("");
    try {
      const response=await fetch("/api/reminders/preferences",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:next})});
      if(!response.ok)throw Error((await response.json()).error||"Could not save");
      setEnabled(next);setMessage(next?"You have subscribed to daily Today emails. You can unsubscribe here or from any email.":"Daily email reminders are turned off.");
    }catch(e){setMessage(e instanceof Error?e.message:"Could not save reminder preference")}
    finally{setSaving(false)}
  }
  return <section id={compact ? "daily-reminders" : undefined} className={compact ? "rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-950" : "rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"}>
    <h2 className={compact ? "text-sm font-semibold text-gray-950" : "text-xl font-semibold text-gray-950"}>{compact ? "Stay connected with OrthodoxAI Today" : "Daily OrthodoxAI Today reminder"}</h2>
    <p className={compact ? "mt-1 text-xs leading-5 text-gray-600" : "mt-2 text-sm leading-6 text-gray-600"}>
      Receive one optional email a day with a link to today&apos;s prayer, Gospel readings and reflection.
      No personal spiritual notes are included. Unsubscribe whenever you wish.
    </p>
    {!loading && <label className={compact ? "mt-3 flex items-start gap-2 text-sm font-medium text-gray-900" : "mt-5 flex items-start gap-3 text-sm font-medium text-gray-900"}>
      <input type="checkbox" checked={enabled} disabled={saving||(!verified&&!enabled)}
        onChange={e=>void update(e.target.checked)} className="mt-1"/>
      Email me OrthodoxAI Today each day
    </label>}
    {!verified && !loading && <p className="mt-3 text-sm text-amber-800">Verify your email address before subscribing.</p>}
    {loading && <p role="status" className="mt-4 text-sm text-gray-500">Loading preference...</p>}
    {message && <p role="status" className="mt-3 text-sm text-gray-700">{message}</p>}
  </section>;
}

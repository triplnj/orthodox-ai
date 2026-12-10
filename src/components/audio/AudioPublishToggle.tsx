"use client";
import { useState } from "react";

export function AudioPublishToggle({ id, published }: { id: string; published: boolean }) {
  const [active, setActive] = useState(published);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function toggle() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/admin/audio/${id}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !active }),
      });
      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Could not update episode");
      }
      setActive(v => !v);
      setMessage(!active ? "Published" : "Unpublished");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  }
  return <span className="inline-flex flex-col items-start gap-1">
    <button type="button" onClick={toggle} disabled={busy}
      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50">
      {active ? "Unpublish" : "Publish"}
    </button>
    {message && <span role="status" className="max-w-40 text-xs text-gray-600">{message}</span>}
  </span>;
}

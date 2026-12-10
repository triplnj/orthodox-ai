"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AUDIO_CHUNK_BYTES, MAX_AUDIO_BYTES } from "@/lib/audioPilot";

const pilot = {
  episodeNumber: 1,
  title: "Why Are We Afraid of Tomorrow?",
  description: "A reflection on anxiety about the future, Christ's teaching on trust, and learning to live responsibly in the present.",
  scripture: "Matthew 6:25–34",
  practice: "When anxiety about tomorrow arises, ask whether there is something responsible you can do today. If there is, take that step. If not, acknowledge the uncertainty and return your attention to the present.",
  eveningQuestion: "Did fear of tomorrow prevent me from giving my full attention to something important today?",
};
type Fields = typeof pilot;

export function AudioEpisodeUploader() {
  const [fields, setFields] = useState<Fields>(pilot);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ slug: string; id: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    if (file.size < 1024 || file.size > MAX_AUDIO_BYTES || !/\.mp3$/i.test(file.name)) {
      setMessage("Choose an MP3 file between 1 KiB and 16 MiB."); return;
    }
    setBusy(true); setMessage(""); setProgress(0); setResult(null);
    try {
      const create = await fetch("/api/admin/audio", { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) });
      const episode = await create.json() as { id?: string; slug?: string; error?: string };
      if (!create.ok || !episode.id || !episode.slug) throw new Error(episode.error ?? "Could not create draft.");
      const parts = Math.ceil(file.size / AUDIO_CHUNK_BYTES);
      for (let i = 0; i < parts; i++) {
        const chunk = file.slice(i * AUDIO_CHUNK_BYTES, (i + 1) * AUDIO_CHUNK_BYTES);
        const uploaded = await fetch(`/api/admin/audio/${episode.id}/chunk`, {
          method: "PUT", headers: { "Content-Type": "application/octet-stream",
            "X-Audio-Chunk": String(i) }, body: chunk,
        });
        if (!uploaded.ok) {
          const payload = await uploaded.json() as { error?: string };
          throw new Error(payload.error ?? "Upload failed.");
        }
        setProgress(Math.round(((i + 1) / parts) * 100));
      }
      const finalized = await fetch(`/api/admin/audio/${episode.id}/finalize`, { method: "POST" });
      if (!finalized.ok) throw new Error("Audio uploaded, but final validation failed. Draft is preserved.");
      setResult({ id: episode.id, slug: episode.slug });
      setMessage("Draft uploaded successfully. Review it before publishing.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally { setBusy(false); }
  }
  async function publish() {
    if (!result) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/audio/${result.id}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ published: true }),
      });
      if (!response.ok) throw new Error("Could not publish the episode.");
      setMessage("Episode is published and available to listeners.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Publish failed."); }
    finally { setBusy(false); }
  }
  const inputClass = "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-950";
  return <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
    <h2 className="text-2xl font-semibold text-gray-950">Upload a new episode</h2>
    <p className="mt-2 text-sm text-gray-600">Audio is saved as a draft. You decide when to publish it.</p>
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-sm font-semibold">Episode number
        <input className={inputClass} type="number" min={1} max={999} required value={fields.episodeNumber}
          onChange={e => setFields(f => ({ ...f, episodeNumber: Number(e.target.value) }))}/>
      </label>
      {(["title", "description", "scripture", "practice", "eveningQuestion"] as const).map(key =>
        <label key={key} className="block text-sm font-semibold capitalize">{key === "eveningQuestion" ? "Evening reflection question" : key}
          {key === "description" || key === "practice" || key === "eveningQuestion"
            ? <textarea className={inputClass} rows={3} required maxLength={1500} value={fields[key]}
                onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}/>
            : <input className={inputClass} required maxLength={key === "title" ? 120 : 1500} value={fields[key]}
                onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}/>}
        </label>)}
      <label className="block text-sm font-semibold">MP3 recording (maximum 16 MiB)
        <input className="mt-2 block w-full text-sm" type="file" required accept=".mp3,audio/mpeg"
          onChange={e => setFile(e.target.files?.[0] ?? null)}/>
      </label>
      {busy && <progress aria-label="Upload progress" className="w-full" value={progress} max={100}/>}
      <button disabled={busy || !file} type="submit" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">
        {busy ? `Uploading… ${progress}%` : "Upload MP3 as draft"}
      </button>
    </form>
    {message && <p role="status" className="mt-4 text-sm text-gray-700">{message}</p>}
    {result && <div className="mt-5 flex flex-wrap items-center gap-4">
      <button type="button" onClick={publish} disabled={busy} className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">Publish episode</button>
      <Link href={`/inner-life/${result.slug}`} className="text-sm font-semibold underline">Open episode</Link>
    </div>}
  </div>;
}

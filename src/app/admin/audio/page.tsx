import Link from "next/link";
import { redirect } from "next/navigation";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
import { AudioEpisodeUploader } from "@/components/audio/AudioEpisodeUploader";
import { AudioPublishToggle } from "@/components/audio/AudioPublishToggle";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inner Life Audio Admin | OrthodoxAI" };

export default async function AdminAudioPage() {
  if (!(await getBlogAdminUser())) redirect("/login");
  const episodes = await prisma.audioEpisode.findMany({ orderBy: { episodeNumber: "asc" },
    select: { id: true, slug: true, title: true, episodeNumber: true, status: true, byteLength: true, createdAt: true } });
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">OrthodoxAI · Administrator</p>
    <h1 className="mt-2 text-4xl font-bold">The Inner Life — Audio Manager</h1>
    <p className="mt-4 text-sm text-gray-600">Upload narrated lessons, review them and publish when ready. Only verified admin accounts may upload.</p>
    <div className="mt-8"><AudioEpisodeUploader /></div>
    <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Existing episodes</h2>
      <div className="mt-4 divide-y divide-gray-100">
        {episodes.length === 0 && <p className="py-3 text-sm text-gray-600">No episodes uploaded yet.</p>}
        {episodes.map(e => <div key={e.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div><p className="font-semibold">{String(e.episodeNumber).padStart(2, "0")} · {e.title}</p>
            <p className="mt-1 text-xs text-gray-600">{e.status} · {(e.byteLength / 1048576).toFixed(1)} MiB</p></div>
          <div className="flex items-center gap-4"><AudioPublishToggle id={e.id} published={e.status === "PUBLISHED"} />
            <Link className="text-sm font-semibold underline" href={`/inner-life/${e.slug}`}>Preview</Link></div>
        </div>)}
      </div>
    </section>
  </main>;
}

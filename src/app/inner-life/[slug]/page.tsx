import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBlogAdminUser } from "@/lib/blogAdmin";

export const dynamic = "force-dynamic";
export default async function InnerLifeEpisodePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const episode = await prisma.audioEpisode.findUnique({ where: { slug } });
  if (!episode || (episode.status !== "PUBLISHED" && !(await getBlogAdminUser()))) notFound();
  return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <Link href="/inner-life" className="text-sm font-semibold underline">All Inner Life episodes</Link>
    <article className="mt-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">The Inner Life · Episode {String(episode.episodeNumber).padStart(2, "0")}</p>
      <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">{episode.title}</h1>
      <p className="mt-4 text-sm text-gray-600">Scripture: {episode.scripture}</p>
      <p className="mt-5 text-base leading-8 text-gray-700">{episode.description}</p>
      {episode.status !== "PUBLISHED" && <p className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">ADMIN PREVIEW · Not published</p>}
      <section className="mt-8 rounded-xl bg-gray-950 p-5 text-white" aria-label="Listen to episode">
        <p className="mb-4 text-sm font-semibold">Listen to the lesson</p>
        <audio className="w-full" controls preload="metadata" src={`/api/audio/${episode.slug}`}>
          Your browser does not support HTML5 audio.
        </audio>
      </section>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Practice</p>
          <h2 className="mt-2 text-lg font-semibold">One step for today</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">{episode.practice}</p>
        </section>
        <section className="rounded-xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Reflect</p>
          <h2 className="mt-2 text-lg font-semibold">Tonight's question</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">{episode.eveningQuestion}</p>
          <Link href="/journal" className="mt-4 inline-block text-sm font-semibold underline">Open your private journal</Link>
        </section>
      </div>
      <p className="mt-8 text-sm leading-6"><Link href="/community/fellowship" className="font-semibold underline">Discuss this episode in OrthodoxAI Community</Link> <span className="text-gray-600">(pilot access required)</span></p>
      <p className="mt-8 text-xs leading-6 text-gray-600">OrthodoxAI is an educational resource, not a substitute for the Church or pastoral guidance.</p>
    </article>
  </main>;
}

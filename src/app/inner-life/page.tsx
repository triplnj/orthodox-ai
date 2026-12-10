import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "The Inner Life | OrthodoxAI", description: "Short audio reflections on Orthodox Christian spiritual life." };

export default async function InnerLifePage() {
  const episodes = await prisma.audioEpisode.findMany({
    where: { status: "PUBLISHED" }, orderBy: { episodeNumber: "asc" },
    select: { slug: true, episodeNumber: true, title: true, description: true, scripture: true },
  });
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <section className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-600">OrthodoxAI · Original Audio Series</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">The Inner Life</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-gray-700">
        A quiet space to explore the teaching of Christ and the Orthodox spiritual tradition.
        Each episode offers a short lesson, one practice for the day, and a question for reflection.
      </p>
      <p className="mt-4 text-sm text-gray-600">Learn → Practice → Reflect · Narrated in a human voice · Free pilot series</p>
    </section>
    <section className="mt-8 space-y-4" aria-label="Episodes">
      <h2 className="text-2xl font-semibold">Listen to the episodes</h2>
      {episodes.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
          Our first recorded episode is in preparation. Return soon to listen.
        </div>
      ) : episodes.map(e =>
        <Link key={e.slug} href={`/inner-life/${e.slug}`} className="block rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:border-gray-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Episode {String(e.episodeNumber).padStart(2, "0")} · {e.scripture}</p>
          <h3 className="mt-2 text-xl font-semibold">{e.title}</h3>
          <p className="mt-3 text-sm leading-7 text-gray-700">{e.description}</p>
          <p className="mt-4 text-sm font-semibold underline underline-offset-4">Listen to episode</p>
        </Link>)}
    </section>
  </main>;
}

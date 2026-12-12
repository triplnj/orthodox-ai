import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { communityAccess, COMMUNITY_ROOMS, isRoom, aliasFor } from "@/lib/community";
import { createCommunityPost } from "../actions";

export const dynamic = "force-dynamic";
export default async function CommunityRoomPage({ params, searchParams }: {
  params: Promise<{ room: string }>; searchParams: Promise<{ submitted?: string }>;
}) {
  const { room } = await params;
  if (!isRoom(room)) notFound();
  const access = await communityAccess();
  if (!access.allowed || !access.user) redirect("/community");
  const [posts, ownPending] = await Promise.all([
    prisma.communityPost.findMany({ where: { room, status: "PUBLISHED" },
      orderBy: { createdAt: "desc" }, take: 30,
      select: { id: true, title: true, body: true, userId: true, createdAt: true, _count: { select: { comments: true } } } }),
    prisma.communityPost.count({ where: { room, userId: access.user.id, status: "PENDING" } }),
  ]);
  const { submitted } = await searchParams;
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <Link href="/community" className="text-sm font-semibold underline">Community home</Link>
    <h1 className="mt-5 text-3xl font-bold">{COMMUNITY_ROOMS[room].title}</h1>
    <p className="mt-3 text-gray-600">{COMMUNITY_ROOMS[room].subtitle}</p>
    {submitted === "1" && <p role="status" className="mt-4 rounded-lg bg-gray-100 p-4 text-sm">Your post was received and is awaiting moderator approval.</p>}
    {ownPending > 0 && <p className="mt-4 text-sm text-gray-600">You have {ownPending} post(s) awaiting review in this room.</p>}
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6" aria-labelledby="create-discussion">
      <h2 id="create-discussion" className="text-xl font-semibold">Start a discussion</h2>
      <p className="mt-2 text-sm text-gray-600">Up to three new topics per day. Please do not share confidential spiritual or personal information.</p>
      <form action={createCommunityPost} className="mt-5 space-y-4">
        <input type="hidden" name="room" value={room}/>
        <label className="block text-sm font-semibold">Topic
          <input name="title" required minLength={5} maxLength={120} className="mt-2 w-full rounded-lg border border-gray-300 p-3" placeholder="A question for thoughtful discussion"/>
        </label>
        <label className="block text-sm font-semibold">Your message
          <textarea name="body" required minLength={15} maxLength={2000} rows={5} className="mt-2 w-full rounded-lg border border-gray-300 p-3" placeholder="Share your question or reflection with respect for others."/>
        </label>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white">Submit for review</button>
      </form>
    </section>
    <section className="mt-9" aria-labelledby="recent-discussions">
      <h2 id="recent-discussions" className="text-xl font-semibold">Approved discussions</h2>
      <div className="mt-4 space-y-4">{posts.length === 0
        ? <p className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600">No approved discussions yet. The first topics will appear after moderator review.</p>
        : posts.map(p => <Link key={p.id} href={`/community/${room}/${p.id}`} className="block rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-400">
          <h3 className="font-semibold">{p.title}</h3>
          <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-7 text-gray-700">{p.body}</p>
          <p className="mt-3 text-xs text-gray-500">{aliasFor(p.userId)} · {p.createdAt.toLocaleDateString("en-US")} · Open discussion</p>
        </Link>)}
      </div>
    </section>
  </main>;
}

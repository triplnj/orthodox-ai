import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { communityAccess, isRoom, aliasFor } from "@/lib/community";
import { createCommunityComment, reportCommunityContent, withdrawOwnCommunityContent } from "../../actions";

export const dynamic = "force-dynamic";
export default async function CommunityDiscussionPage({ params, searchParams }: {
  params: Promise<{ room: string; id: string }>;
  searchParams: Promise<{ submitted?: string; reported?: string }>;
}) {
  const { room, id } = await params;
  if (!isRoom(room)) notFound();
  const access = await communityAccess();
  if (!access.allowed || !access.user) redirect("/community");
  const post = await prisma.communityPost.findUnique({
    where: { id }, include: { comments: { where: { status: "PUBLISHED" }, orderBy: { createdAt: "asc" }, take: 100 } },
  });
  if (!post || post.room !== room || post.status !== "PUBLISHED") notFound();
  const flags = await searchParams;
  return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <Link href={`/community/${room}`} className="text-sm font-semibold underline">Back to discussions</Link>
    <article className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <p className="text-xs text-gray-500">{aliasFor(post.userId)} · {post.createdAt.toLocaleDateString("en-US")}</p>
      <h1 className="mt-3 text-3xl font-bold">{post.title}</h1>
      <p className="mt-5 whitespace-pre-line text-sm leading-8 text-gray-800">{post.body}</p>
      {post.userId === access.user.id && <form action={withdrawOwnCommunityContent} className="mt-4">
        <input type="hidden" name="type" value="post"/><input type="hidden" name="id" value={post.id}/>
        <button type="submit" className="text-sm font-semibold underline">Withdraw my post</button>
      </form>}
      <details className="mt-6 border-t pt-4"><summary className="cursor-pointer text-sm font-semibold">Report this post</summary>
        <form action={reportCommunityContent} className="mt-3 space-y-2">
          <input type="hidden" name="type" value="post"/><input type="hidden" name="id" value={post.id}/>
          <label className="block text-sm">Reason<textarea name="reason" required minLength={8} maxLength={300} rows={2} className="mt-2 w-full rounded-lg border p-3"/></label>
          <button className="rounded-lg border px-4 py-2 text-sm" type="submit">Send report</button>
        </form>
      </details>
    </article>
    {flags.submitted === "1" && <p role="status" className="mt-4 rounded-lg bg-gray-100 p-4 text-sm">Comment submitted for moderator review.</p>}
    {flags.reported === "1" && <p role="status" className="mt-4 rounded-lg bg-gray-100 p-4 text-sm">Thank you. Your report has been sent to the moderators.</p>}
    <section className="mt-8" aria-labelledby="discussion-comments">
      <h2 id="discussion-comments" className="text-xl font-semibold">Replies</h2>
      <div className="mt-4 space-y-3">{post.comments.length === 0
        ? <p className="text-sm text-gray-600">No approved replies yet.</p>
        : post.comments.map(comment => <article key={comment.id} className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">{aliasFor(comment.userId)} · {comment.createdAt.toLocaleDateString("en-US")}</p>
          <p className="mt-3 whitespace-pre-line text-sm leading-7">{comment.body}</p>
          {comment.userId === access.user.id && <form action={withdrawOwnCommunityContent} className="mt-3">
            <input type="hidden" name="type" value="comment"/><input type="hidden" name="id" value={comment.id}/>
            <button type="submit" className="text-xs font-semibold underline">Withdraw reply</button>
          </form>}
          <details className="mt-3"><summary className="cursor-pointer text-xs underline">Report reply</summary>
            <form action={reportCommunityContent} className="mt-3 space-y-2">
              <input type="hidden" name="type" value="comment"/><input type="hidden" name="id" value={comment.id}/>
              <textarea aria-label="Reason for report" name="reason" minLength={8} maxLength={300} required rows={2} className="w-full rounded-lg border p-3"/>
              <button type="submit" className="rounded-lg border px-3 py-2 text-sm">Send report</button>
            </form>
          </details>
        </article>)}</div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Write a reply</h2>
      <p className="mt-2 text-sm text-gray-600">Replies are moderated before appearing. Up to 10 per day.</p>
      <form action={createCommunityComment} className="mt-4 space-y-3">
        <input type="hidden" name="postId" value={post.id}/>
        <textarea aria-label="Your reply" name="body" required minLength={5} maxLength={1200} rows={4} className="w-full rounded-lg border border-gray-300 p-3"/>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white">Submit reply for review</button>
      </form>
    </section>
  </main>;
}

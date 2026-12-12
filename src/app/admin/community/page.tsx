import Link from "next/link";
import { redirect } from "next/navigation";
import { getBlogAdminUser } from "@/lib/blogAdmin";
import { prisma } from "@/lib/prisma";
import { moderateCommunityItem } from "@/app/community/actions";
import { emailCommunityInvitation } from "@/app/community/invitationActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Community Moderation | OrthodoxAI" };

function Decision({ type, id, action, label }: { type: string; id: string; action: string; label: string }) {
  return <form action={moderateCommunityItem}>
    <input type="hidden" name="type" value={type}/><input type="hidden" name="id" value={id}/>
    <input type="hidden" name="decision" value={action}/>
    <button type="submit" className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-gray-50">{label}</button>
  </form>;
}
export default async function AdminCommunityPage() {
  if (!(await getBlogAdminUser())) redirect("/login");
  const [posts, comments, reports, members, applications, invitations] = await Promise.all([
    prisma.communityPost.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 100,
      include: { user: { select: { email: true, name: true } } } }),
    prisma.communityComment.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 100,
      include: { user: { select: { email: true, name: true } }, post: { select: { title: true, room: true, status: true } } } }),
    prisma.communityReport.findMany({ where: { status: "OPEN" }, orderBy: { createdAt: "asc" }, take: 100,
      include: { reporter: { select: { email: true } } } }),
    prisma.communityMember.findMany({ orderBy: { createdAt: "desc" }, take: 100,
      include: { user: { select: { email: true, emailVerified: true } } } }),
    prisma.communityApplication.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 100,
      include: { user: { select: { email: true, emailVerified: true } } } }),
    prisma.communityInvitation.findMany({ orderBy: { createdAt: "desc" }, take: 60,
      include: { user: { select: { email: true } } } }),
  ]);
  const reportedPosts = await prisma.communityPost.findMany({
    where: { id: { in: reports.map(r => r.postId).filter((id): id is string => !!id) } },
    select: { id: true, userId: true, title: true, body: true, status: true, room: true },
  });
  const reportedComments = await prisma.communityComment.findMany({
    where: { id: { in: reports.map(r => r.commentId).filter((id): id is string => !!id) } },
    select: { id: true, userId: true, body: true, status: true, post: { select: { title: true } } },
  });
  const postById = new Map(reportedPosts.map(p => [p.id, p]));
  const commentById = new Map(reportedComments.map(c => [c.id, c]));
  return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">OrthodoxAI · Administration</p>
    <h1 className="mt-2 text-3xl font-bold">Community moderation</h1>
    <p className="mt-3 text-sm leading-7 text-gray-600">All new community posts and replies require approval. Review carefully before publishing. Reports can be resolved after necessary action.</p>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Send a Community invitation</h2>
      <p className="mt-2 text-sm text-gray-600">An email with a seven-day acceptance link is sent to the verified account. Access begins only after the user accepts the Community guidelines.</p>
      <form action={emailCommunityInvitation} className="mt-4 flex flex-wrap gap-3">
        <input name="email" type="email" required maxLength={254} className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3" placeholder="Registered member email"/>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white">Send invitation email</button>
      </form>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Applications with proposed topics ({applications.length})</h2>
      <p className="mt-2 text-sm text-gray-600">Members applied voluntarily. Assess the topic and suitability before inviting them.</p>
      <div className="mt-4 divide-y divide-gray-200">
        {applications.length === 0 && <p className="text-sm text-gray-600">No pending applications.</p>}
        {applications.map(a => <article key={a.userId} className="py-5">
          <p className="text-xs text-gray-500">{a.user.email} · {a.room} · {a.createdAt.toLocaleString("en-US")}</p>
          <h3 className="mt-2 font-semibold">{a.topic}</h3>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-7">{a.motivation}</p>
          <form action={emailCommunityInvitation} className="mt-3">
            <input type="hidden" name="email" value={a.user.email}/>
            <button type="submit" className="rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white">Approve and email invitation</button>
          </form>
        </article>)}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Invitation deliveries ({invitations.length})</h2>
      <div className="mt-4 divide-y divide-gray-200">{invitations.map(i =>
        <div key={i.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
          <span>{i.user.email}</span>
          <span className="text-gray-600">{i.status}{i.status === "SENT" && i.expiresAt < new Date() ? " · Expired" : ""}</span>
        </div>)}
        {invitations.length === 0 && <p className="text-sm text-gray-600">No invitations sent yet.</p>}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Posts awaiting approval ({posts.length})</h2>
      <div className="mt-4 divide-y divide-gray-200">{posts.length === 0 && <p className="text-sm text-gray-600">Queue is clear.</p>}
        {posts.map(p => <article key={p.id} className="py-5">
          <p className="text-xs text-gray-500">{p.room} · {p.user.email} · {p.createdAt.toLocaleString("en-US")}</p>
          <h3 className="mt-2 font-semibold">{p.title}</h3>
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-7">{p.body}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Decision type="post" id={p.id} action="publish" label="Approve"/>
            <Decision type="post" id={p.id} action="remove" label="Reject / remove"/>
            <Decision type="member" id={p.userId} action="suspend" label="Suspend author"/>
          </div>
        </article>)}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Replies awaiting approval ({comments.length})</h2>
      <div className="mt-4 divide-y divide-gray-200">{comments.length === 0 && <p className="text-sm text-gray-600">Queue is clear.</p>}
        {comments.map(c => <article key={c.id} className="py-5">
          <p className="text-xs text-gray-500">{c.user.email} · Topic: {c.post.title} ({c.post.status})</p>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-7">{c.body}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Decision type="comment" id={c.id} action="publish" label="Approve"/>
            <Decision type="comment" id={c.id} action="remove" label="Reject / remove"/>
            <Decision type="member" id={c.userId} action="suspend" label="Suspend author"/>
          </div>
        </article>)}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Member reports ({reports.length})</h2>
      <div className="mt-4 divide-y divide-gray-200">{reports.length === 0 && <p className="text-sm text-gray-600">No unresolved reports.</p>}
        {reports.map(r => <article key={r.id} className="py-4">
          <p className="text-xs text-gray-500">Reported by {r.reporter.email} · {r.createdAt.toLocaleString("en-US")}</p>
          {r.postId && postById.get(r.postId) && <div className="mt-2 rounded-lg bg-gray-50 p-3">
            <p className="text-sm font-semibold">Post: {postById.get(r.postId)?.title} ({postById.get(r.postId)?.status})</p>
            <p className="mt-2 whitespace-pre-line break-words text-sm">{postById.get(r.postId)?.body}</p>
          </div>}
          {r.commentId && commentById.get(r.commentId) && <div className="mt-2 rounded-lg bg-gray-50 p-3">
            <p className="text-sm font-semibold">Reply to: {commentById.get(r.commentId)?.post.title} ({commentById.get(r.commentId)?.status})</p>
            <p className="mt-2 whitespace-pre-line break-words text-sm">{commentById.get(r.commentId)?.body}</p>
          </div>}
          <p className="mt-3 whitespace-pre-line break-words text-sm"><strong>Reason:</strong> {r.reason}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {r.postId && postById.get(r.postId) && <>
              <Decision type="post" id={r.postId} action="remove" label="Remove post"/>
              <Decision type="member" id={postById.get(r.postId)!.userId} action="suspend" label="Suspend author"/>
            </>}
            {r.commentId && commentById.get(r.commentId) && <>
              <Decision type="comment" id={r.commentId} action="remove" label="Remove reply"/>
              <Decision type="member" id={commentById.get(r.commentId)!.userId} action="suspend" label="Suspend author"/>
            </>}
            <Decision type="report" id={r.id} action="resolve" label="Mark reviewed"/>
          </div>
        </article>)}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Pilot invitations ({members.length})</h2>
      <div className="mt-4 divide-y divide-gray-200">{members.length === 0 && <p className="text-sm text-gray-600">No invitations yet.</p>}
        {members.map(m => <div key={m.userId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
          <div><span className="font-semibold">{m.user.email}</span><span className="ml-2 text-gray-600">{m.status}</span></div>
          <Decision type="member" id={m.userId} action={m.status === "SUSPENDED" ? "restore" : "suspend"} label={m.status === "SUSPENDED" ? "Restore access" : "Suspend"}/>
        </div>)}
      </div>
    </section>
    <p className="mt-5 text-sm"><Link href="/community" className="underline">View Community</Link></p>
  </main>;
}

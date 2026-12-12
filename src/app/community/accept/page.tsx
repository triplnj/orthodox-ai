import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { COMMUNITY_RULES } from "@/lib/community";
import { acceptCommunityInvitation } from "../invitationActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accept Community Invitation | OrthodoxAI", robots: { index: false, follow: false } };

export default async function AcceptCommunityInvite({ searchParams }: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return <main className="mx-auto max-w-2xl px-6 py-12"><h1 className="text-2xl font-bold">Invalid invitation</h1>
      <Link className="mt-5 block underline" href="/community">Return to Community</Link></main>;
  }
  const session = await getSessionUser();
  if (!session?.emailVerified) redirect("/login?next=" + encodeURIComponent("/community/accept?token=" + token));
  const { invitationTokenHash } = await import("@/lib/communityInvitations");
  const invitation = await prisma.communityInvitation.findUnique({ where: { tokenHash: invitationTokenHash(token) },
    select: { userId: true, status: true, expiresAt: true } });
  if (!invitation || invitation.userId !== session.id || invitation.status !== "SENT" || invitation.expiresAt <= new Date()) {
    return <main className="mx-auto max-w-2xl px-6 py-12"><h1 className="text-2xl font-bold">Invitation unavailable</h1>
      <p className="mt-4 text-gray-600">This invitation is expired, used, or belongs to a different account. Sign in with the invited email or contact the administrator.</p>
      <Link className="mt-5 block underline" href="/community">Return to Community</Link></main>;
  }
  return <main className="mx-auto max-w-3xl px-6 py-12">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">ORTHODOXAI COMMUNITY · PRIVATE INVITATION</p>
    <h1 className="mt-3 text-3xl font-bold">Welcome to the Community pilot</h1>
    <p className="mt-4 text-sm leading-7 text-gray-700">Your invitation is linked to your verified OrthodoxAI account. Participation is voluntary. Please review the rules before accepting.</p>
    <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Community guidelines</h2>
      <ul className="mt-4 list-disc space-y-3 pl-6 text-sm leading-7 text-gray-700">
        {COMMUNITY_RULES.map(rule => <li key={rule}>{rule}</li>)}
      </ul>
      <form action={acceptCommunityInvitation} className="mt-6 space-y-5">
        <input type="hidden" name="token" value={token}/>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="agree" value="yes" required className="mt-1"/>
          <span>I have read these guidelines and agree to follow them. I understand that posts require moderation.</span></label>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white">Accept invitation and join</button>
      </form>
    </section>
    <Link href="/community" className="mt-6 inline-block text-sm underline">Not now — return without joining</Link>
  </main>;
}

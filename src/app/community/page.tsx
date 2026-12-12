import Link from "next/link";
import { communityAccess, COMMUNITY_ROOMS, COMMUNITY_RULES } from "@/lib/community";
import { prisma } from "@/lib/prisma";
import { applyToCommunity, joinPaidCommunity } from "./invitationActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "OrthodoxAI Community | OrthodoxAI" };

export default async function CommunityHome() {
  const { allowed, user, paidEligible, reason } = await communityAccess();
  const application = user ? await prisma.communityApplication.findUnique({ where: { userId: user.id } }) : null;
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <section className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">ORTHODOXAI COMMUNITY · INVITATION PILOT</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">A Place to Learn, Reflect & Grow Together</h1>
      <p className="mt-5 max-w-3xl text-base leading-8 text-gray-700">
        A small, moderated space for Orthodox Christian learning, thoughtful conversation and mutual encouragement.
        Our aim is to deepen study and daily practice, not to replace parish life, worship or guidance from a priest.
      </p>
      <p className="mt-3 text-sm text-gray-600">During the pilot, participation is available to invited verified users and eligible Full Access members. Posts are reviewed before appearing.</p>
      {!allowed && <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5">
        <p className="font-semibold">Participation is currently limited.</p>
        <p className="mt-2 text-sm leading-6 text-gray-700">
          {reason === "suspended" ? "Your account does not currently have access to the community."
          : !user ? "Sign in and verify your email to request an invitation."
          : "Your account is not yet included in the pilot. Community membership is not required to use the free OrthodoxAI resources."}
        </p>
        <div className="mt-4 flex flex-wrap gap-4">
          {!user && <Link href="/login" className="font-semibold underline">Sign in</Link>}
          <Link href="/pricing" className="font-semibold underline">Full Access information</Link>
        </div>
      </div>}
    </section>
    {!allowed && user && reason !== "suspended" && (
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        {paidEligible ? <>
          <h2 className="text-xl font-semibold">Join with Full Access</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">Your Full Access membership is eligible to join the Community pilot. Read and accept the rules below to activate your participation.</p>
          <form action={joinPaidCommunity} className="mt-4 space-y-4">
            <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="agree" value="yes" required className="mt-1"/>I agree to follow the Community guidelines listed below.</label>
            <button className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white" type="submit">Join Community</button>
          </form>
        </> : application ? <>
          <h2 className="text-xl font-semibold">Your application</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">
            Your proposal for “{application.topic}” has been received. Status: {application.status === "APPROVED" ? "Invitation approved — please check your email" : application.status === "PENDING" ? "Awaiting review" : "Not selected for this pilot"}.
          </p>
        </> : <>
          <h2 className="text-xl font-semibold">Request an invitation</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">Suggest a discussion topic you would like to explore. Your application will be reviewed by an administrator. Applying is free and does not require a Full Access subscription.</p>
          <form action={applyToCommunity} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold">Preferred room
              <select name="room" required className="mt-2 w-full rounded-lg border border-gray-300 p-3">
                <option value="scripture">Scripture &amp; the Church Fathers</option>
                <option value="fellowship">The Fellowship</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">Your proposed topic
              <input name="topic" required minLength={10} maxLength={120} className="mt-2 w-full rounded-lg border border-gray-300 p-3" placeholder="For example: How do the Fathers teach us to face anxiety?"/>
            </label>
            <label className="block text-sm font-semibold">Why would you like to discuss this?
              <textarea name="motivation" required minLength={15} maxLength={500} rows={3} className="mt-2 w-full rounded-lg border border-gray-300 p-3" placeholder="A short note about your interest — please avoid confidential information."/>
            </label>
            <button className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white" type="submit">Send application and topic</button>
          </form>
        </>}
      </section>
    )}
    <section className="mt-8" aria-labelledby="community-rooms">
      <h2 id="community-rooms" className="text-2xl font-semibold">Discussion rooms</h2>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {Object.entries(COMMUNITY_ROOMS).map(([key, room]) =>
          <div key={key} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold">{room.title}</h3>
            <p className="mt-3 text-sm leading-7 text-gray-700">{room.subtitle}</p>
            {allowed ? <Link className="mt-5 inline-block text-sm font-semibold underline" href={`/community/${key}`}>Enter room</Link>
              : <p className="mt-5 text-xs text-gray-500">Available to pilot members</p>}
          </div>)}
      </div>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">Community guidelines</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-gray-700">
        {COMMUNITY_RULES.map(rule => <li key={rule}>{rule}</li>)}
      </ul>
    </section>
  </main>;
}

import Link from "next/link";
import { communityAccess, COMMUNITY_ROOMS, COMMUNITY_RULES } from "@/lib/community";

export const dynamic = "force-dynamic";
export const metadata = { title: "OrthodoxAI Community | OrthodoxAI" };

export default async function CommunityHome() {
  const { allowed, user, reason } = await communityAccess();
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

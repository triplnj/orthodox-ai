import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STARTS = ["today", "chat", "scripture", "inner_life"] as const;
const EVENTS = [
  "analytics:today_view", "analytics:pricing_view", "analytics:checkout_click",
  "analytics:app_visit", "analytics:chat_view", "analytics:scripture_view", "analytics:inner_life_view",
  ...STARTS.flatMap(step => [`analytics:onboarding_choice_${step}`, `analytics:first_step_open_${step}`]),
];
const DAY_MS = 86_400_000;
const dayKey = (date: Date) => date.toISOString().slice(0, 10);

export default async function AdminAnalyticsPage() {
  const user = await getCurrentUser();
  if (!user?.adminAccess) {
    return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-semibold">Not available</h1>
      <p className="mt-3">This report is restricted to administrators.</p></main>;
  }

  const end = new Date();
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - 29));
  const adminIds = new Set((process.env.BLOG_ADMIN_USER_IDS ?? "").split(",").map(s => s.trim()).filter(Boolean));
  const [logs, paidSubscriptions, accounts] = await Promise.all([
    prisma.usageLog.findMany({
      where: { feature: { in: EVENTS }, createdAt: { gte: start } },
      select: { userId: true, feature: true, createdAt: true },
    }),
    prisma.billingSubscription.findMany({
      where: { paidVerified: true, status: { in: ["active", "trialing"] } },
      select: { userId: true },
    }),
    prisma.user.count({ where: { createdAt: { gte: start } } }),
  ]);

  const data = logs.filter(log => !adminIds.has(log.userId));
  const unique = (arr: typeof data) => new Set(arr.map(log => log.userId)).size;
  const todayViews = data.filter(log => log.feature === "analytics:today_view");
  const pricingViews = data.filter(log => log.feature === "analytics:pricing_view");
  const checkoutClicks = data.filter(log => log.feature === "analytics:checkout_click");
  const paid = new Set(paidSubscriptions.map(p => p.userId).filter((id): id is string => !!id && !adminIds.has(id))).size;
  const returners = new Set<string>();
  const daily = new Map<string, Set<string>>();
  for (const log of todayViews) {
    const key = dayKey(log.createdAt);
    if (!daily.has(key)) daily.set(key, new Set());
    daily.get(key)!.add(log.userId);
  }
  const d1 = new Set<string>(), d7 = new Set<string>();
  for (const [date, users] of daily) {
    for (const id of users) {
      if ([...daily.values()].filter(ids => ids.has(id)).length > 1) returners.add(id);
      const tomorrow = dayKey(new Date(Date.parse(date + "T00:00:00Z") + DAY_MS));
      const weekLater = dayKey(new Date(Date.parse(date + "T00:00:00Z") + 7 * DAY_MS));
      if (daily.get(tomorrow)?.has(id)) d1.add(id);
      if (daily.get(weekLater)?.has(id)) d7.add(id);
    }
  }
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = dayKey(new Date(start.getTime() + i * DAY_MS));
    return { date, today: daily.get(date)?.size ?? 0 };
  });
  const chosenEvents = data.filter(log => log.feature.startsWith("analytics:onboarding_choice_"));
  const clickedEvents = data.filter(log => log.feature.startsWith("analytics:first_step_open_"));
  const chosenIds = new Set(chosenEvents.map(log => log.userId));
  const clickedIds = new Set(clickedEvents.map(log => log.userId));
  const visits = data.filter(log => log.feature === "analytics:app_visit");
  const visitsByUser = new Map<string, Set<string>>();
  for (const log of visits) {
    const days = visitsByUser.get(log.userId) ?? new Set<string>();
    days.add(dayKey(log.createdAt));
    visitsByUser.set(log.userId, days);
  }
  const signupDays = new Map<string, string>();
  for (const log of chosenEvents) {
    if (!signupDays.has(log.userId) || dayKey(log.createdAt) < signupDays.get(log.userId)!) {
      signupDays.set(log.userId, dayKey(log.createdAt));
    }
  }
  const eligibilityCutoffD1 = dayKey(new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - 1)));
  const eligibilityCutoffD7 = dayKey(new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - 7)));
  const cohorts = [...signupDays.entries()];
  const d1Eligible = cohorts.filter(([, first]) => first <= eligibilityCutoffD1);
  const d7Eligible = cohorts.filter(([, first]) => first <= eligibilityCutoffD7);
  const returnedOn = ([id, first]: [string, string], offset: number) => {
    const date = dayKey(new Date(Date.parse(first + "T00:00:00Z") + offset * DAY_MS));
    return visitsByUser.get(id)?.has(date) ?? false;
  };
  const onboardingChoices = STARTS.map(step => ({
    name: step.replace("_", " "),
    chosen: unique(chosenEvents.filter(log => log.feature === `analytics:onboarding_choice_${step}`)),
    clicked: unique(clickedEvents.filter(log => log.feature === `analytics:first_step_open_${step}`)),
  }));
  const cards = [
    ["Today unique users", unique(todayViews)],
    ["Today returning users", returners.size],
    ["Next-day returns (observed)", d1.size],
    ["7-day returns (observed)", d7.size],
    ["Pricing unique users", unique(pricingViews)],
    ["Checkout intent users", unique(checkoutClicks)],
    ["Verified active paid users", paid],
    ["New registrations (30 days)", accounts],
    ["Users selecting a first activity", chosenIds.size],
    ["Users clicking a first activity", [...clickedIds].filter(id => chosenIds.has(id)).length],
    ["D1 app return (eligible cohort)", `${d1Eligible.filter(row => returnedOn(row,1)).length}/${d1Eligible.length}`],
    ["D7 app return (eligible cohort)", `${d7Eligible.filter(row => returnedOn(row,7)).length}/${d7Eligible.length}`],
  ] as const;
  return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Administrator only</p>
    <h1 className="mt-2 text-3xl font-bold">OrthodoxAI activation analytics</h1>
    <p className="mt-3 text-sm text-gray-600">Rolling 30 days from {dayKey(start)} UTC. All page events count signed-in users only, deduplicated per UTC day; administrator accounts are excluded. No chat text or journal entries are collected.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) =>
      <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-600">{label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
      </div>)}</div>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">First-five-minutes activation</h2>
      <p className="mt-2 text-sm text-gray-600">Selections and first-step clicks by signed-in non-admin users over the last 30 days. A click measures intent, not successful completion of the activity.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr><th className="py-2">Starting activity</th><th className="py-2">Selected</th><th className="py-2">Clicked</th></tr></thead>
          <tbody>{onboardingChoices.map(row => <tr key={row.name} className="border-t border-gray-100">
            <td className="py-3 capitalize">{row.name}</td><td>{row.chosen}</td><td>{row.clicked}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-gray-600">D1 and D7 mean a visit to a core OrthodoxAI page exactly 1 or 7 UTC calendar days after the onboarding choice. Cohorts without enough elapsed days are excluded. Values are observed counts, not estimates.</p>
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Daily Today engagement</h2>
      <div className="mt-4 max-h-96 overflow-auto">
        <table className="w-full text-left text-sm"><thead><tr><th className="py-2">UTC date</th><th className="py-2">Unique signed-in users</th></tr></thead>
          <tbody>{days.reverse().map(d => <tr key={d.date} className="border-t border-gray-100"><td className="py-2">{d.date}</td><td className="py-2 tabular-nums">{d.today}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
    <p className="mt-5 text-sm leading-6 text-gray-600">
      D1/D7 are observed return counts in this reporting window, not cohort retention rates.
      Conversions are not attributed to specific visits. Subscription counts come from verified billing records and are current totals, not necessarily new sales this month.
      Event tracking begins upon deployment; historical visits cannot be reconstructed.
    </p>
    <p className="mt-4"><Link href="/dashboard" className="text-sm underline">Back to dashboard</Link></p>
  </main>;
}

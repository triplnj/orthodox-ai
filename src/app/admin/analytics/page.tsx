import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const EVENTS = ["analytics:today_view", "analytics:pricing_view", "analytics:checkout_click",
  "analytics:dashboard_view", "analytics:inner_life_view", "analytics:audio_episode_view",
  "analytics:community_view", "analytics:journal_view", "analytics:prayers_view",
  "analytics:fasting_view", "analytics:scripture_view"];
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
  const newFeatures = [
    ["Dashboard", "analytics:dashboard_view"],
    ["The Inner Life", "analytics:inner_life_view"],
    ["Audio episode page", "analytics:audio_episode_view"],
    ["Community", "analytics:community_view"],
    ["Journal", "analytics:journal_view"],
    ["Prayers", "analytics:prayers_view"],
    ["Fasting", "analytics:fasting_view"],
    ["Scripture tools", "analytics:scripture_view"],
  ] as const;
  const featureCounts = newFeatures.map(([label, feature]) => ({
    label, users: unique(data.filter(log => log.feature === feature))
  }));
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
  const cards = [
    ["Today unique users", unique(todayViews)],
    ["Today returning users", returners.size],
    ["Next-day returns (observed)", d1.size],
    ["7-day returns (observed)", d7.size],
    ["Pricing unique users", unique(pricingViews)],
    ["Checkout intent users", unique(checkoutClicks)],
    ["Verified active paid users", paid],
    ["New registrations (30 days)", accounts],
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
      <h2 className="text-xl font-semibold">Other feature engagement (30 days)</h2>
      <p className="mt-2 text-sm text-gray-600">Unique signed-in accounts visiting each feature since event tracking began. Page visits do not prove an action was completed.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {featureCounts.map(item => <div key={item.label} className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-600">{item.label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{item.users}</p>
        </div>)}
      </div>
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

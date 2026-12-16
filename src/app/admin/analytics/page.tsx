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
  const [logs, paidSubscriptions, accounts, feedback] = await Promise.all([
    prisma.usageLog.findMany({
      where: { feature: { in: EVENTS }, createdAt: { gte: start } },
      select: { userId: true, feature: true, createdAt: true },
    }),
    prisma.billingSubscription.findMany({
      where: { paidVerified: true, status: { in: ["active", "trialing"] } },
      select: { userId: true },
    }),
    prisma.user.count({ where: { createdAt: { gte: start } } }),
    prisma.$queryRaw<Array<{ userId: string; reason: string; feature: string }>>`SELECT "userId", reason, feature FROM "UserActivationFeedback"`,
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
  // Attribute each person to their FIRST recorded onboarding choice, never to
  // the latest page visit or a later repeated onboarding. A recorded click
  // is not the same thing as successfully opening the selected destination.
  const firstChoices = new Map<string, (typeof chosenEvents)[number]>();
  for (const log of [...chosenEvents].sort((a,b) => a.createdAt.getTime()-b.createdAt.getTime())) {
    if (!firstChoices.has(log.userId)) firstChoices.set(log.userId,log);
  }
  const targetEvent = {
    today: "analytics:today_view",
    chat: "analytics:chat_view",
    scripture: "analytics:scripture_view",
    inner_life: "analytics:inner_life_view",
  } as const;
  const targetVisits = data.filter(log => Object.values(targetEvent).includes(log.feature as (typeof targetEvent)[keyof typeof targetEvent]));
  const firstOfStep = (step: (typeof STARTS)[number]) =>
    [...firstChoices.values()].filter(log => log.feature === `analytics:onboarding_choice_${step}`);
  const hasFollowup = (userId: string, feature: string, after: Date) =>
    data.some(log => log.userId === userId && log.feature === feature && log.createdAt >= after);
  const onsetUtc = (date: Date) => Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
  const hasReturn = (userId: string, choiceDate: Date, daysLater: number) =>
    visits.some(log => log.userId === userId && onsetUtc(log.createdAt) === onsetUtc(choiceDate)+daysLater*DAY_MS);
  const onboardingChoices = STARTS.map(step => {
    const chosen = firstOfStep(step);
    const clickFeature = `analytics:first_step_open_${step}`;
    const clicked = chosen.filter(choice => hasFollowup(choice.userId, clickFeature, choice.createdAt)).length;
    const reached = chosen.filter(choice => targetVisits.some(log =>
      log.userId === choice.userId && log.feature === targetEvent[step] && log.createdAt >= choice.createdAt
    )).length;
    const eligibleD1 = chosen.filter(choice => onsetUtc(choice.createdAt) < onsetUtc(end));
    const eligibleD7 = chosen.filter(choice => onsetUtc(choice.createdAt)+7*DAY_MS < onsetUtc(end));
    const returnD1 = eligibleD1.filter(choice => hasReturn(choice.userId, choice.createdAt, 1)).length;
    const returnD7 = eligibleD7.filter(choice => hasReturn(choice.userId, choice.createdAt, 7)).length;
    return {
      name: step.replace("_"," "),
      selected: chosen.length, clicked, reached,
      returnD1, eligibleD1: eligibleD1.length,
      returnD7, eligibleD7: eligibleD7.length,
    };
  });
  const ratio = (n: number, d: number) => d === 0 ? "—" : `${n}/${d} (${Math.round(n/d*100)}%)`;
  const feedbackData = feedback.filter(row => !adminIds.has(row.userId));
  const reasonLabels: Record<string,string> = {
    not_using: "Did not explore enough",
    price: "Subscription price",
    unclear_value: "Full Access value unclear",
    answer_quality: "Answer quality",
    forgot: "Forgot to return",
    hard_to_start: "Unclear where to begin",
    not_relevant: "Content not relevant",
    other: "Other / payments",
  };
  const reasonCounts = Object.entries(reasonLabels).map(([reason,label]) => ({
    reason,label,count:feedbackData.filter(row => row.reason===reason).length,
  })).filter(row => row.count>0).sort((a,b) => b.count-a.count);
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
      <h2 className="text-xl font-semibold">Returning member feedback</h2>
      <p className="mt-2 text-sm leading-6 text-gray-600">
        Optional responses about reasons for inactivity. Only aggregate answer categories are displayed;
        free-text suggestions and private conversation content are not included.
      </p>
      <p className="mt-3 text-sm font-medium">Responses: {feedbackData.length}</p>
      {reasonCounts.length === 0 ? <p className="mt-3 text-sm text-gray-600">No feedback received yet.</p> : (
        <table className="mt-4 w-full text-left text-sm"><thead><tr>
          <th className="py-2">Reason</th><th className="py-2 text-right">Responses</th>
        </tr></thead><tbody>{reasonCounts.map(row => <tr key={row.reason} className="border-t border-gray-100">
          <td className="py-3">{row.label}</td><td className="py-3 text-right tabular-nums">{row.count}</td>
        </tr>)}</tbody></table>
      )}
    </section>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold">First-five-minutes activation by chosen path</h2>
      <p className="mt-2 text-sm leading-6 text-gray-600">
        Each non-admin account belongs to its first recorded choice only. "Clicked" means they used the first-step button;
        "Reached" means the corresponding page was opened after selection. D1/D7 are visits to any tracked core page
        exactly one or seven UTC calendar days later. Different cohort sizes can make percentages misleading.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr>
            <th className="py-2 pr-4">Initial choice</th>
            <th className="py-2 pr-4">Selected</th>
            <th className="py-2 pr-4">Clicked</th>
            <th className="py-2 pr-4">Reached page</th>
            <th className="py-2 pr-4">D1 return</th>
            <th className="py-2">D7 return</th>
          </tr></thead>
          <tbody>{onboardingChoices.map(row => <tr key={row.name} className="border-t border-gray-100">
            <td className="py-3 pr-4 capitalize">{row.name}</td>
            <td className="pr-4 tabular-nums">{row.selected}</td>
            <td className="pr-4 tabular-nums">{ratio(row.clicked,row.selected)}</td>
            <td className="pr-4 tabular-nums">{ratio(row.reached,row.selected)}</td>
            <td className="pr-4 tabular-nums">{ratio(row.returnD1,row.eligibleD1)}</td>
            <td className="tabular-nums">{ratio(row.returnD7,row.eligibleD7)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-6 text-gray-600">
        D1/D7 denominators include only accounts old enough for the full observation window.
        A page open does not prove that an article was read, an audio episode played or a question submitted.
        Dashboards with very small groups should not be used to declare a winning onboarding path.
      </p>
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

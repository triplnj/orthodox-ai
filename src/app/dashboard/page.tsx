"use client";

import { Suspense, useEffect, useState } from "react";
import { ReadError } from "@/components/layout/ReadError";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { CustomerPortalButton } from "@/components/billing/CustomerPortalButton";
import { productCopy } from "@/lib/productCopy";
import { recordAnalyticsEvent } from "@/components/analytics/ActivityTracker";
import { DailyReminderPreference } from "@/components/settings/DailyReminderPreference";

type DashboardData = {
  user: {
    id: string;
    email: string;
    name?: string | null;
    emailVerified: string | null;
    onboardingCompleted: boolean;
    spiritualGoal: string | null;
    experienceLevel: string | null;
    dailyTime: string | null;
    plan: "FREE" | "PRO";
    subscriptionStatus?: string | null;
    adminAccess?: boolean;
    billingProvider?: "PADDLE" | "LEMONSQUEEZY" | "STRIPE";
  };
  isPro: boolean;
  stats: {
    chatCount: number;
    journalCount: number;
    todayChatUsage: number;
    freeDailyChatLimit: number;
    remainingFreeQuestions: number | null;
    remainingQuestions: number;
  };
  dailyRhythm: {
    title: string;
    subtitle: string;
    time: string;
    level: string;
    goal: string;
    steps: {
      title: string;
      description: string;
    }[];
    journalQuestion: string;
  };
  recentMessages: {
    id: string;
    role: string;
    content: string;
    category: string | null;
    createdAt: string;
  }[];
  recentJournalEntries: {
    id: string;
    title: string | null;
    content: string;
    aiSummary: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

const quickActions = [
  {
    title: "Ask OrthodoxAI",
    description: "Ask a question about prayer, fasting, Scripture, or Orthodox life.",
    href: "/chat",
  },
  {
    title: "Today",
    description: "Start with a daily rhythm of prayer, reflection, and Scripture.",
    href: "/today",
  },
  {
    title: "Prayer Plan",
    description: "Create a realistic Orthodox prayer rhythm.",
    href: "/prayers",
  },
  {
    title: "Confession Preparation",
    description:
      "Prepare for confession with self-examination questions and pastoral boundaries.",
    href: "/confession",
  },
  {
    title: "Scripture Plan",
    description: "Build a steady Bible reading rhythm.",
    href: "/scripture",
  },
  {
    title: "Fasting Guidance",
    description: "Get careful, non-extreme fasting support.",
    href: "/fasting",
  },
  {
    title: "Spiritual Journal",
    description: "Write and organize your reflections.",
    href: "/journal",
  },
];

const firstStepOptions = {
  today: { title: "Follow today's readings", description: "Begin with today's prayer, Scripture and a short reflection.", href: "/today", action: "Open OrthodoxAI Today" },
  chat: { title: "Ask your first question", description: "Explore a question about Orthodox Christian life. Free questions are limited.", href: "/chat", action: "Ask OrthodoxAI" },
  "inner-life": { title: "Listen to The Inner Life", description: "Begin with an original audio reflection and one practical exercise.", href: "/inner-life", action: "Browse audio lessons" },
  scripture: { title: "Start reading Scripture", description: "Build a manageable rhythm of Scripture reading.", href: "/scripture", action: "Explore Scripture" },
} as const;

function DashboardContent() {
  const searchParams = useSearchParams();
  const verifySent = searchParams.get("verify") === "sent";
  const start = searchParams.get("start");
  const firstStep = start && Object.hasOwn(firstStepOptions, start)
    ? firstStepOptions[start as keyof typeof firstStepOptions] : null;
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authenticationRequired, setAuthenticationRequired] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    async function loadDashboard() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard");
        const data = await response.json();

        if (!response.ok) {
          setAuthenticationRequired(response.status === 401);
          setError(data.error ?? "Could not load dashboard.");
          return;
        }

        setAuthenticationRequired(false);
        setDashboard(data);
      } catch {
        setError("Network error while loading dashboard.");
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, [loadAttempt]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-950 px-6 py-12 text-white">
        <div className="mx-auto max-w-6xl rounded-2xl border border-white/10 bg-white/5 p-8 shadow-sm">
          <p role="status" className="text-sm text-gray-200">Loading dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-950 px-6 py-12 text-white">
        <section className="mx-auto max-w-3xl rounded-2xl border border-red-300 bg-red-50 p-8 text-red-950">
          <h1 className="text-2xl font-bold">Dashboard error</h1>

          <ReadError message={error} authenticationRequired={authenticationRequired} retry={() => setLoadAttempt(value => value + 1)} />

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="rounded-lg border border-red-300 bg-white px-5 py-3 text-sm font-semibold text-red-950"
            >
              Create account
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!dashboard) {
    return null;
  }

  const { user, isPro, stats, dailyRhythm, recentMessages, recentJournalEntries } = dashboard;

  return (
    <main className="min-h-screen bg-gray-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {verifySent && (
          <section className="mb-8 rounded-2xl border border-green-300 bg-green-50 p-6 text-green-950">
            <h2 className="text-lg font-semibold">Verification email sent</h2>

            <p className="mt-2 text-sm leading-6 text-green-800">
              We sent a verification link to your email address. Open your inbox and
              click the verification link to confirm your OrthodoxAI account.
            </p>
          </section>
        )}

        {!user.emailVerified && (
          <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <h2 className="text-lg font-semibold">Verify your email address</h2>

            <p className="mt-2 text-sm leading-6 text-amber-900">
              Your email address is not verified yet. You can use basic OrthodoxAI
              features, but email verification is required before upgrading to Pro.
            </p>

            <Link
              href="/settings"
              className="mt-4 inline-block rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Verify email
            </Link>
          </section>
        )}

        {firstStep && (
          <section aria-labelledby="first-step-heading" className="mb-8 rounded-2xl border border-white/30 bg-white p-6 text-gray-950 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">YOUR FIRST FIVE MINUTES</p>
            <h2 id="first-step-heading" className="mt-2 text-2xl font-bold">{firstStep.title}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-700">{firstStep.description}</p>
            {!user.emailVerified && <p className="mt-3 text-sm text-amber-800">Please verify your email before using the chat or member-only features.</p>}
            <div className="mt-5 flex flex-wrap items-center gap-5">
              <Link href={firstStep.href} onClick={() => { if (start) void recordAnalyticsEvent(`first_step_open_${start.replace("-", "_")}`); }} className="inline-block rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">{firstStep.action}</Link>
              <Link href="/dashboard" className="text-sm font-semibold underline underline-offset-4">Explore dashboard instead</Link>
            </div>
            <p className="mt-4 text-xs text-gray-500">No purchase is required to begin. Try one small step today.</p>
            <div className="mt-5"><DailyReminderPreference compact /></div>
          </section>
        )}
        <section className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-300">
              Dashboard
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white">
              Welcome {user.name ? `, ${user.name}` : ""}.
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-gray-200">
              Use your dashboard to continue your daily OrthodoxAI rhythm: prayer,
              Scripture, fasting, reflection, journaling, and conversation history.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/today"
                className="rounded-lg bg-white px-6 py-3 text-center text-sm font-semibold text-gray-950 hover:bg-gray-100"
              >
                Start today
              </Link>

              <Link
                href="/chat"
                className="rounded-lg border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-white/10"
              >
                Ask OrthodoxAI
              </Link>

              <Link
                href="/account"
                className="rounded-lg border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-white/10"
              >
                Account
              </Link>
            </div>
          </div>

          <div
            className={
              isPro
                ? "rounded-2xl border border-green-300 bg-green-50 p-6 text-green-950"
                : "rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm"
            }
          >
            <p
              className={
                isPro
                  ? "text-sm font-semibold uppercase tracking-wide text-green-700"
                  : "text-sm font-semibold uppercase tracking-wide text-gray-500"
              }
            >
              Current plan
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {user.adminAccess ? "Admin" : isPro ? "OrthodoxAI Pro" : "Free"}
            </h2>

            <p
              className={
                isPro
                  ? "mt-3 text-sm leading-6 text-green-900"
                  : "mt-3 text-sm leading-6 text-gray-600"
              }
            >
              {user.adminAccess
                ? `Administrator access is active. You have ${stats.remainingQuestions} chat questions remaining today and access to all tools.`
                : isPro
                ? `Your Pro access is active. You have ${stats.remainingQuestions} chat questions remaining today and access to Pro tools.`
                : `You have ${stats.remainingFreeQuestions} of your 3 total free questions remaining. They do not reset daily.`}
            </p>

            {!isPro && (
              <p className="mt-2 text-sm text-gray-500">
                Pro plan: $7.99/month · Early access pricing · Cancel anytime.
              </p>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {user.adminAccess ? null : isPro ? <CustomerPortalButton paddleSandbox={user.id === "qa_patristic_20261109"} paddleLive={user.billingProvider === "PADDLE"} /> : <CheckoutButton />}

              <Link
                href="/pricing"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-800 hover:border-gray-950"
              >
                Pricing
              </Link>
            </div>
          </div>
        </section>

        {user.adminAccess && (
          <div className="mt-6"><Link href="/admin/analytics" className="inline-flex rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">View 30-day activation analytics</Link></div>
        )}
        <section className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Chat messages
            </p>

            <p className="mt-3 text-3xl font-bold">{stats.chatCount}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Journal entries
            </p>

            <p className="mt-3 text-3xl font-bold">{stats.journalCount}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              {isPro ? "Chat usage today" : "Free questions used (total)"}
            </p>

            <p className="mt-3 text-3xl font-bold">
              {stats.todayChatUsage}
              {!isPro && (
                <span className="text-base font-medium text-gray-500">
                  /{stats.freeDailyChatLimit}
                </span>
              )}
            </p>
          </div>
        </section>

        <section aria-labelledby="explore-fathers-heading" className="mt-10 rounded-2xl border border-amber-200/30 bg-white p-6 text-gray-950 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Explore OrthodoxAI
          </p>
          <h2 id="explore-fathers-heading" className="mt-2 text-2xl font-semibold">
            Discover the Church Fathers
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-700">
            Explore the teachings of the Church Fathers and ask questions about
            prayer, repentance, and Orthodox spiritual life. Where sources are
            available, review their references and verify them for yourself.
          </p>
          <p className="mt-3 text-sm text-gray-600">
            Try asking: What does St. Maximus the Confessor teach about the passions?
          </p>
          <Link
            href="/chat"
            className="mt-5 inline-block rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Explore patristic teaching
          </Link>
        </section>

        <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Daily rhythm
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                {dailyRhythm.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {dailyRhythm.subtitle}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
              <p>
                <span className="font-semibold text-gray-950">Time:</span>{" "}
                {dailyRhythm.time}
              </p>

              <p className="mt-1">
                <span className="font-semibold text-gray-950">Level:</span>{" "}
                {dailyRhythm.level}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {dailyRhythm.steps.map((step, index) => (
              <article
                key={`${step.title}-${index}`}
                className="rounded-xl border border-gray-100 bg-gray-50 p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Step {index + 1}
                </p>

                <h3 className="mt-2 font-semibold text-gray-950">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Journal question
            </p>

            <p className="mt-2 text-sm font-medium leading-6 text-gray-950">
              {dailyRhythm.journalQuestion}
            </p>

            <Link
              href="/journal"
              className="mt-4 inline-block rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:border-gray-950"
            >
              Open journal
            </Link>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Your rhythm
              </p>

              <h2 className="mt-2 text-2xl font-semibold">Personal setup</h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                These preferences help OrthodoxAI shape your prayer, Scripture,
                fasting, and reflection tools.
              </p>
            </div>

            <Link
              href="/onboarding"
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-800 hover:border-gray-950"
            >
              Update setup
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Goal
              </p>

              <p className="mt-2 text-sm font-medium text-gray-950">
                {user.spiritualGoal ?? "Not set"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Experience
              </p>

              <p className="mt-2 text-sm font-medium text-gray-950">
                {user.experienceLevel ?? "Not set"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Daily time
              </p>

              <p className="mt-2 text-sm font-medium text-gray-950">
                {user.dailyTime ?? "Not set"}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">
                Quick actions
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-200">
                Continue with the main OrthodoxAI tools.
              </p>
            </div>

            <Link
              href="/pro"
              className="text-sm font-semibold text-white hover:underline"
            >
              View Pro tools
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm hover:border-gray-400"
              >
                <h3 className="font-semibold">{action.title}</h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {action.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-white">
                Recent conversations
              </h2>

              <Link
                href="/history"
                className="text-sm font-semibold text-white hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              {recentMessages.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-gray-200 shadow-sm">
                  No conversations yet.
                </div>
              )}

              {recentMessages.map((message) => (
                <article
                  key={message.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-gray-950 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {message.role} · {message.category ?? "general"}
                  </p>

                  <p className="mt-3 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                    {message.content}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-white">
                Recent journal entries
              </h2>

              <Link
                href="/journal"
                className="text-sm font-semibold text-white hover:underline"
              >
                Open journal
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              {recentJournalEntries.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-gray-200 shadow-sm">
                  No journal entries yet.
                </div>
              )}

              {recentJournalEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-gray-950 shadow-sm"
                >
                  <h3 className="font-semibold">
                    {entry.title ?? "Untitled reflection"}
                  </h3>

                  <p className="mt-3 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                    {entry.content}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <p className="mt-10 text-xs leading-5 text-gray-300">
          {productCopy.disclaimer}
        </p>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-950 px-6 py-12 text-white">
          <p role="status" className="mx-auto max-w-6xl text-sm text-gray-200">
            Loading dashboard...
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

"use client";

import { Suspense, useEffect, useState } from "react";
import { ReadError } from "@/components/layout/ReadError";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { CustomerPortalButton } from "@/components/billing/CustomerPortalButton";
import { productCopy } from "@/lib/productCopy";
import { recordAnalyticsEvent } from "@/components/analytics/ActivityTracker";
import { DailyReminderPreference } from "@/components/settings/DailyReminderPreference";
import DashboardHero from "@/components/dashboard/DashboardHero";
import { useLanguage } from "@/components/layout/LanguageSwitch";
import { dashboardText } from "@/lib/i18n/dashboard-de";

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
  const language = useLanguage();
  const t = (english: string) => dashboardText(language, english);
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
              Your account is not yet email verified. Check the inbox and Spam/Junk folder
              for your OrthodoxAI verification link (valid for 24 hours).
              Some features require a verified email address. If the message is missing
              or your link has expired, request another one from Account Settings.
            </p>

            <Link
              href="/settings"
              className="mt-4 inline-block rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Resend verification / Account Settings
            </Link>
          </section>
        )}

        {firstStep && (
          <section aria-labelledby="first-step-heading" className="mb-8 rounded-2xl border border-white/30 bg-white p-6 text-gray-950 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">YOUR FIRST FIVE MINUTES</p>
            <h2 id="first-step-heading" className="mt-2 text-2xl font-bold">{t(firstStep.title)}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-700">{t(firstStep.description)}</p>
            {!user.emailVerified && <p className="mt-3 text-sm text-amber-800">Please verify your email before using the chat or member-only features.</p>}
            <div className="mt-5 flex flex-wrap items-center gap-5">
              <Link href={firstStep.href} onClick={() => { if (start) void recordAnalyticsEvent(`first_step_open_${start.replace("-", "_")}`); }} className="inline-block rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">{t(firstStep.action)}</Link>
              <Link href="/dashboard" className="text-sm font-semibold underline underline-offset-4">Explore dashboard instead</Link>
            </div>
            <p className="mt-4 text-xs text-gray-500">No purchase is required to begin. Try one small step today.</p>
            <div className="mt-5"><DailyReminderPreference compact /></div>
          </section>
        )}
        <DashboardHero language={language} />

        <div className="relative z-10 -mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: t("Chat messages"), value: String(stats.chatCount), subtitle: t("Your message history"), symbol: "chat" },
            { label: isPro ? t("Today") : t("Free questions"), value: isPro ? String(stats.todayChatUsage) : `${stats.todayChatUsage} / ${stats.freeDailyChatLimit}`, subtitle: isPro ? t("Questions used today") : t("Used from your one-time allowance"), symbol: "book" },
            { label: t("Journal"), value: String(stats.journalCount), subtitle: t("Your private reflections"), symbol: "bookmark" },
            { label: t("Available"), value: String(stats.remainingQuestions), subtitle: t("Questions remaining"), symbol: "activity" },
          ].map(stat => (
            <div key={t(stat.label)} className="flex items-center gap-4 rounded-2xl border border-[#34475a] bg-[#152330] p-5 text-[#f8f4eb] shadow-xl">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#34455b]/70 text-[#f6d18b]" aria-hidden="true">
                {stat.symbol === "chat" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7"><path d="M20 11.5c0 4.2-3.6 7.5-8 7.5-1 0-2-.2-2.9-.5L4 20l1.5-4C4.6 14.7 4 13.2 4 11.5 4 7.4 7.6 4 12 4s8 3.4 8 7.5Z"/><path d="M8 12h.1M12 12h.1M16 12h.1"/></svg>
                ) : stat.symbol === "book" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7"><path d="M12 6c-3.5-2.7-7-2.5-9-1.5v14c3-1 6-.7 9 1 3-1.7 6-2 9-1v-14c-2-1-5.5-1.2-9 1.5ZM12 6v13.5"/></svg>
                ) : stat.symbol === "bookmark" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7"><path d="M3 20h18M5 17h3v3H5zM11 12h3v8h-3zM17 6h3v14h-3z"/></svg>
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#eee5d7]">{t(stat.label)}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</p>
                <p className="mt-1 text-xs leading-5 text-[#c8d3df]">{t(stat.subtitle)}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="mt-7 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <article className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-[#445568] bg-[#132333] p-7 text-[#fffaf1] shadow-xl sm:p-9">
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center opacity-60"
              style={{backgroundImage: 'url("https://commons.wikimedia.org/wiki/Special:FilePath/Rila_Monastery_Sunrise.jpg?width=1200")'}} />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0d1b29]/95 via-[#112333]/75 to-[#0c1b28]/15" />
            <div>
              <p className="flex items-center gap-2 font-serif text-2xl font-semibold">
                <span aria-hidden="true" className="text-[#f0c675]">✦</span> OrthodoxAI Today
              </p>
              <h2 className="mt-7 max-w-lg font-serif text-3xl font-bold sm:text-4xl">{t(dailyRhythm.title)}</h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-[#f2eae0]">{t(dailyRhythm.subtitle)}</p>
            </div>
            <Link href="/today#prologue-reflection" className="mt-8 inline-flex w-fit items-center gap-3 rounded-xl bg-[#ebc477] px-6 py-3 text-sm font-semibold text-[#101923] hover:bg-[#ffe0a0]">
              Open Today’s Prologue Reflection <span aria-hidden="true">→</span>
            </Link>
          </article>

          <article className="rounded-2xl border border-[#34475a] bg-[#152330] p-6 text-[#f8f4eb] shadow-xl sm:p-8">
            <h2 className="flex items-center gap-3 font-serif text-2xl font-semibold">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7 text-[#eac47e]">
                <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 18l9 4 9-4" />
              </svg>
              Continue Learning
            </h2>
            <div className="mt-5 divide-y divide-[#34475a] border-t border-[#34475a]">
              {[
                { title: "The Church Fathers", subtitle: "Meet the Fathers and explore their works", href: "/church-fathers" },
                { title: "The Inner Life", subtitle: "Original audio reflections", href: "/inner-life" },
                { title: "Prayer and Spiritual Practice", subtitle: "Learn · Practice · Reflect", href: "/prayers#daily-practice" },
              ].map(item => (
                <Link key={item.href} href={item.href} className="group flex items-center gap-4 py-4 text-[#fffaf1] hover:text-[#f5d38f]">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#72573a] bg-[#372b27]"><Image src="/spas.png" alt="" width={56} height={56} className="h-full w-full object-cover" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-6">{t(item.title)}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#b9c7d5]">{t(item.subtitle)}</span>
                  </span>
                  <span aria-hidden="true" className="text-2xl text-[#b7c8d8] group-hover:translate-x-1 group-hover:text-[#f5d38f]">›</span>
                </Link>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-7 rounded-2xl border border-[#34475a] bg-[#152330] p-6 text-[#f8f4eb]">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#d1bb8d]">Current plan</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold">{t(user.adminAccess ? "Administrator · Full Access" : isPro ? "Full Access" : "Free")}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#cbd5e0]">
                {user.adminAccess
                  ? t("Administrator access is active. All OrthodoxAI tools are available.")
                  : isPro
                    ? t("Your paid subscription is active. Manage your membership or continue learning.")
                    : language === "de" ? `Dir bleiben ${stats.remainingFreeQuestions} von ${stats.freeDailyChatLimit} einmaligen Gratisfragen.` : `You have ${stats.remainingFreeQuestions} of your ${stats.freeDailyChatLimit} one-time free questions remaining.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {user.adminAccess ? <Link href="/admin/analytics" className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Admin analytics</Link> :
                isPro ? <CustomerPortalButton paddleSandbox={user.id === "qa_patristic_20261109"} paddleLive={user.billingProvider === "PADDLE"} /> : <CheckoutButton />}
              <Link href="/pricing" className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Pricing</Link>
            </div>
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
                {t(dailyRhythm.title)}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {t(dailyRhythm.subtitle)}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
              <p>
                <span className="font-semibold text-gray-950">Time:</span>{" "}
                {t(dailyRhythm.time)}
              </p>

              <p className="mt-1">
                <span className="font-semibold text-gray-950">Level:</span>{" "}
                {t(dailyRhythm.level)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {dailyRhythm.steps.map((step, index) => (
              <article
                key={`${t(step.title)}-${index}`}
                className="rounded-xl border border-gray-100 bg-gray-50 p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {t("Step")} {index + 1}
                </p>

                <h3 className="mt-2 font-semibold text-gray-950">
                  {t(step.title)}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {t(step.description)}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Journal question
            </p>

            <p className="mt-2 text-sm font-medium leading-6 text-gray-950">
              {t(dailyRhythm.journalQuestion)}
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
                {t(user.spiritualGoal ?? "Not set")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Experience
              </p>

              <p className="mt-2 text-sm font-medium text-gray-950">
                {t(user.experienceLevel ?? "Not set")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Daily time
              </p>

              <p className="mt-2 text-sm font-medium text-gray-950">
                {t(user.dailyTime ?? "Not set")}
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
                <h3 className="font-semibold">{t(action.title)}</h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {t(action.description)}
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
                    {message.role} · {t(message.category ?? "general")}
                  </p>

                  <p className="mt-3 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                    {message.content}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {new Date(message.createdAt).toLocaleString(language === "de" ? "de-DE" : "en-US")}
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
                    {entry.title ?? t("Untitled reflection")}
                  </h3>

                  <p className="mt-3 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                    {entry.content}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {new Date(entry.createdAt).toLocaleString(language === "de" ? "de-DE" : "en-US")}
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

"use client";
import { useLanguage } from "@/components/layout/LanguageSwitch";
import HomeGerman from "@/components/home/HomeGerman";
import { FULL_ACCESS_DAILY_CHAT_LIMIT } from "@/lib/features";
import Link from "next/link";
import { productCopy } from "@/lib/productCopy";
import HeroBackgroundSlider from "@/components/layout/HeroBackgroundSlider";

const mainFeatures = [
  {
    title: "Ask Orthodox Questions",
    description: "Explore prayer, fasting, Scripture, worship, saints, and Orthodox Christian life with AI-assisted answers and source references where available.",
    href: "/chat",
    action: "Ask a question",
  },
  {
    title: "OrthodoxAI Today",
    description: "Follow a daily rhythm of prayer, Gospel-based wisdom, Scripture readings, practical reflection, and an evening examination of the day.",
    href: "/today",
    action: "Open Today",
  },
  {
    title: "The Prologue of Ochrid",
    description: "Read the daily Reflection and Homily of St. Nikolai Velimirovich, accompanied by Gregorian and Julian calendar dates and links to the source.",
    href: "/today#prologue-of-ochrid",
    action: "Read the Prologue",
  },
  {
    title: "Daily Scripture Readings",
    description: "Discover the appointed Epistle and Gospel passages for the day, with English Bible readings and links to the daily reading schedule.",
    href: "/today#scripture-readings",
    action: "Read today's Scripture",
  },
  {
    title: "The Inner Life — Audio Series",
    description: "Listen to original narrated reflections on Orthodox spiritual life, then take one small practical step and consider an evening question. Pilot series.",
    href: "/inner-life",
    action: "Explore audio episodes",
  },
  {
    title: "OrthodoxAI Community",
    description: "Join a moderated pilot for thoughtful conversations about Scripture, the Church Fathers, and everyday Orthodox life. Verified members can propose a topic and request an invitation.",
    href: "/community",
    action: "Explore Community",
  },
  {
    title: "Prayer and Daily Discipline",
    description: "Explore Orthodox prayers, build a steady rhythm of spiritual practice, and learn about fasting without replacing guidance from your priest.",
    href: "/prayers",
    action: "Explore prayers",
  },
  {
    title: "Reflect with a Journal",
    description: "Keep private notes and reflections, and organize questions you may want to bring to your priest. Your journal is not shared with Community members.",
    href: "/journal",
    action: "Open journal",
  },
  {
    title: "Orthodox Articles and Learning",
    description: "Read longer articles on Orthodox spirituality, the Church Fathers, Christian life, and the practice of the faith.",
    href: "/blog",
    action: "Browse articles",
  },
];

const proFeatures = [
  `${FULL_ACCESS_DAILY_CHAT_LIMIT} AI questions per day`,
  "Personal prayer plans",
  "Scripture reading plans",
  "Spiritual journal",
  "Deeper feast and fasting explanations",
  "Conversation history",
  "Access to the moderated Community pilot after accepting its rules",
];

export default function HomePage() {
  const language = useLanguage();
  if (language === "de") return <HomeGerman />;
  return (
    <main>
      <HeroBackgroundSlider>
        <div className="relative z-10 mx-auto grid min-h-[680px] max-w-6xl gap-10 px-6 pb-10 pt-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#e2d9ca]">
              Orthodox Christian daily assistant
            </p>

            <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-[#fffaf0] sm:text-5xl lg:text-6xl">
              {productCopy.heroTitle}
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#f3ece0]">
              {productCopy.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className="rounded-lg bg-[#0d1927] px-6 py-3 text-center text-sm font-semibold text-white shadow-md hover:bg-[#2c4055]">
                Open Dashboard
              </Link>
              <Link href="/chat" className="rounded-lg border border-white/45 bg-[#18293b]/70 px-6 py-3 text-center text-sm font-semibold text-white hover:border-white hover:bg-[#30485f]">
                Ask OrthodoxAI
              </Link>
              <Link href="/pricing" className="rounded-lg border border-white/45 bg-[#18293b]/70 px-6 py-3 text-center text-sm font-semibold text-white hover:border-white hover:bg-[#30485f]">
                View Full Access
              </Link>
            </div>

            <p className="mt-6 max-w-2xl text-xs leading-5 text-[#e9dfd1]">
              {productCopy.disclaimer}
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-[#0e1926]/85 p-6 shadow-2xl backdrop-blur-md">
            <div className="rounded-xl bg-[#253242]/75 p-5 shadow-sm">
              <p className="text-sm font-medium text-[#dfd5c8]">Today</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#fffaf0]">
                A simple Orthodox rhythm for the day
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-6 text-[#f0e8db]">
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">Prayer</p>
                  <p className="mt-1">Lord Jesus Christ, Son of God, have mercy on me, a sinner.</p>
                </div>
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">Reflection</p>
                  <p className="mt-1">A small prayer rule practiced faithfully is better than a large rule abandoned quickly.</p>
                </div>
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">AI guidance</p>
                  <p className="mt-1">Ask for a prayer plan, Scripture reading suggestion, or explanation of fasting.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </HeroBackgroundSlider>

      <section id="try-orthodoxai" aria-labelledby="try-orthodoxai-title" className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">Public preview · No account needed</p>
          <h2 id="try-orthodoxai-title" className="mt-3 text-3xl font-bold tracking-tight text-gray-950">See how OrthodoxAI helps</h2>
          <p className="mt-3 max-w-3xl text-gray-700">Explore an illustrative example before creating an account. This is a sample of the experience, not a live AI answer or a verified patristic quotation.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Example question</p>
              <p className="mt-3 text-lg font-medium text-gray-950">How can I recognize when my repentance is genuine rather than merely regret for my mistakes?</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Illustrative answer</p>
              <p className="mt-3 leading-7 text-gray-700">Regret often remains focused on the consequences of our actions. Repentance goes further: it asks us to acknowledge the harm we have done, turn toward God without excuses, and begin changing how we treat others. Its sincerity is seen not in intense feelings alone, but in humility, a willingness to seek forgiveness, and patient effort to live differently. Change may be gradual; repentance is a continuing movement of the heart, not a moment of self-condemnation.</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800">Create a free account</Link>
            <Link href="/login?next=/chat" className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-900 hover:border-gray-950">Sign in to try Chat</Link>
          </div>
          <p className="mt-3 text-xs text-gray-600">Live Chat requires an account and email verification. OrthodoxAI is an educational aid, not a replacement for pastoral care.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-bold tracking-tight text-gray-950">
            More than a chatbot
          </h2>

          <p className="mt-4 text-base leading-7 text-gray-600">
            OrthodoxAI brings together verified Orthodox sources where available,
            daily Scripture and prayer, the wisdom of the Church Fathers, original
            audio lessons, personal reflection, and a growing community. Learn,
            practice, and reflect with resources designed for everyday Orthodox life.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {mainFeatures.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-gray-950">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {feature.description}
              </p>
              <Link href={feature.href} className="mt-5 inline-block text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600">
                {feature.action}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-950">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              OrthodoxAI Full Access
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-300">
              For believers who want {FULL_ACCESS_DAILY_CHAT_LIMIT} chat questions per day, personal prayer plans,
              reading structure, deeper explanations, and a spiritual journal.
            </p>

            <Link
              href="/pricing"
              className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-950 hover:bg-gray-100"
            >
              Explore Full Access
            </Link>
            
            <p className="mt-3 text-sm text-gray-500">
            Full Access — $7.99/month at the current introductory price. Cancel anytime.
            </p>
          </div>



          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <ul className="space-y-3 text-sm text-gray-200">
              {proFeatures.map((feature) => (
                <li key={feature} className="rounded-lg bg-gray-800 p-3">
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
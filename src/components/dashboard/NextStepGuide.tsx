"use client";

import Link from "next/link";
import { useState } from "react";

type Step = { label: string; description: string; href: string; action: string };
const steps: Record<string, Step> = {
  "build prayer habit": { label: "Begin with a short daily prayer", description: "Start with today's prayer and reflection. A few attentive minutes are enough for a first step.", href: "/today", action: "Open today's prayer" },
  "understand fasting": { label: "Understand fasting with care", description: "Learn the purpose of fasting before making changes to your routine. Ask your priest about your personal circumstances.", href: "/fasting", action: "Explore fasting" },
  "read Scripture": { label: "Read today's Scripture", description: "Begin with the day's appointed readings and reflect on one passage.", href: "/today", action: "Read today's passages" },
  "use spiritual journal": { label: "Begin a private reflection", description: "Your journal is private. Try writing one short thought after reading today's Gospel.", href: "/journal", action: "Open your journal" },
  "learn Orthodox basics": { label: "Explore Orthodox Christian teaching", description: "Ask one focused question, then review its sources and continue your learning.", href: "/chat", action: "Ask your first question" },
};
export function NextStepGuide({ goal, hasQuestion }: { goal: string | null; hasQuestion: boolean }) {
  const [closed,setClosed] = useState(false);
  if (closed) return null;
  const first = steps[goal ?? ""] ?? steps["read Scripture"];
  return <section className="mt-8 rounded-2xl border border-white/25 bg-white p-6 text-gray-950 shadow-sm sm:p-8" aria-labelledby="next-step-heading">
    <div className="flex items-start justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Your next step</p>
        <h2 id="next-step-heading" className="mt-2 text-2xl font-semibold">{hasQuestion ? "Continue your OrthodoxAI journey" : "Start with a meaningful first step"}</h2></div>
      <button type="button" onClick={()=>setClosed(true)} aria-label="Dismiss guidance" className="rounded-lg border px-3 py-2 text-sm">Dismiss</button>
    </div>
    <p className="mt-3 text-sm leading-7 text-gray-700">You don't need to explore every feature today. Choose one small action, then return tomorrow to continue.</p>
    <div className="mt-5 grid gap-3 md:grid-cols-3">
      <Link href={first.href} className="rounded-xl border border-gray-300 p-5 hover:border-gray-900">
        <p className="text-xs font-semibold text-gray-500">01 · Learn</p><h3 className="mt-2 font-semibold">{first.label}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">{first.description}</p><p className="mt-4 text-sm font-semibold underline">{first.action}</p>
      </Link>
      <Link href="/inner-life" className="rounded-xl border border-gray-300 p-5 hover:border-gray-900">
        <p className="text-xs font-semibold text-gray-500">02 · Practice</p><h3 className="mt-2 font-semibold">Listen to The Inner Life</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">Choose an available audio reflection and one practical action for the day.</p>
        <p className="mt-4 text-sm font-semibold underline">Explore audio lessons</p>
      </Link>
      <Link href="/today" className="rounded-xl border border-gray-300 p-5 hover:border-gray-900">
        <p className="text-xs font-semibold text-gray-500">03 · Reflect</p><h3 className="mt-2 font-semibold">Return tomorrow</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">A new day's Scripture and reflections can help you build a steady rhythm.</p>
        <p className="mt-4 text-sm font-semibold underline">Open OrthodoxAI Today</p>
      </Link>
    </div>
  </section>;
}

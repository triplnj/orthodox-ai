"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const choices = [
  { title: "Explore today's Scripture and prayer", text: "Begin with the appointed readings and one short reflection.", href: "/today", event: "start_today" },
  { title: "Listen to The Inner Life", text: "Explore original audio reflections and put one idea into practice.", href: "/inner-life", event: "start_audio" },
  { title: "Ask a question about the faith", text: "Find a starting point for learning about Scripture or the Church Fathers.", href: "/chat", event: "start_chat" },
  { title: "Begin a private journal", text: "Write down a question or observation for personal reflection.", href: "/journal", event: "start_journal" },
] as const;

export function GettingStarted({ firstTime }: { firstTime: boolean }) {
  const [selected, setSelected] = useState("");
  useEffect(() => {
    if (!firstTime) return;
    const value = window.sessionStorage.getItem("orthodoxai-first-choice");
    if (value) setSelected(value);
  }, [firstTime]);
  if (!firstTime) return null;

  function choose(event: string) {
    setSelected(event);
    window.sessionStorage.setItem("orthodoxai-first-choice", event);
    void fetch("/api/analytics/event", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
  }

  return <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 text-gray-950 shadow-sm sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">Your first steps</p>
    <h2 className="mt-3 text-2xl font-bold">What would you like to explore today?</h2>
    <p className="mt-3 text-sm leading-7 text-gray-600">Choose one small step. You don't need to do everything at once, and our free resources remain available without a subscription.</p>
    <div className="mt-5 grid gap-3 md:grid-cols-2">{choices.map(choice =>
      <Link key={choice.event} href={choice.href} onClick={() => choose(choice.event)}
        className="rounded-xl border border-gray-200 p-5 transition-colors hover:border-gray-800 focus-visible:outline focus-visible:outline-2">
        <h3 className="font-semibold">{choice.title}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">{choice.text}</p>
        <span className="mt-3 inline-block text-xs font-semibold underline">{selected === choice.event ? "Continue exploring" : "Explore this"}</span>
      </Link>)}</div>
  </section>;
}

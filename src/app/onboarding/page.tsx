"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { recordAnalyticsEvent } from "@/components/analytics/ActivityTracker";

export default function OnboardingPage() {
  const router = useRouter();

  const [spiritualGoal, setSpiritualGoal] = useState("build prayer habit");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [dailyTime, setDailyTime] = useState("10 minutes");
  const [firstStep, setFirstStep] = useState<"today" | "chat" | "inner-life" | "scripture">("today");

  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function completeOnboarding(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          spiritualGoal,
          experienceLevel,
          dailyTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not save onboarding.");
        return;
      }

      await recordAnalyticsEvent(`onboarding_choice_${firstStep.replace("-", "_")}`);
      router.push(`/dashboard?start=${firstStep}`);
      router.refresh();
    } catch {
      setError("Network error while saving onboarding.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Setup
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950">
          Set up your OrthodoxAI rhythm.
        </h1>

        <p className="mt-4 text-sm leading-6 text-gray-600">
          Choose your main focus so OrthodoxAI can guide you toward a realistic
          prayer, Scripture, fasting, and reflection rhythm.
        </p>

        {error && (
          <div id="form-error-4" role="alert" tabIndex={-1} className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={completeOnboarding} className="mt-8 space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-gray-800">
              What is your main goal right now?
            </legend>

            <div className="mt-3 grid gap-3">
              {[
                {
                  value: "build prayer habit",
                  label: "Build a daily prayer habit",
                },
                {
                  value: "understand fasting",
                  label: "Understand Orthodox fasting",
                },
                {
                  value: "read Scripture",
                  label: "Read Scripture more consistently",
                },
                {
                  value: "use spiritual journal",
                  label: "Use a spiritual journal",
                },
                {
                  value: "learn Orthodox basics",
                  label: "Learn Orthodox Christian basics",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={
                    spiritualGoal === option.value
                      ? "cursor-pointer rounded-xl border border-gray-950 bg-gray-50 p-4 text-sm font-medium text-gray-950"
                      : "cursor-pointer rounded-xl border border-gray-200 bg-white p-4 text-sm font-medium text-gray-700 hover:border-gray-400"
                  }
                >
                  <input aria-describedby={error ? "form-error-4" : undefined}
                    type="radio"
                    name="spiritualGoal"
                    value={option.value}
                    checked={spiritualGoal === option.value}
                    onChange={(event) => setSpiritualGoal(event.target.value)}
                    className="mr-3"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="onboarding-page-field-1" className="text-sm font-semibold text-gray-800">
              Experience level
            </label>

            <select aria-describedby={error ? "form-error-4" : undefined} id="onboarding-page-field-1"
              value={experienceLevel}
              onChange={(event) => setExperienceLevel(event.target.value)}
              className="mt-3 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-950 outline-none focus:border-gray-950"
            >
              <option value="beginner">Beginner</option>
              <option value="returning">Returning after a break</option>
              <option value="regular but inconsistent">
                Regular but inconsistent
              </option>
              <option value="experienced">Experienced</option>
            </select>
          </div>

          <div>
            <label htmlFor="onboarding-page-field-2" className="text-sm font-semibold text-gray-800">
              How much time can you realistically give each day?
            </label>

            <select aria-describedby={error ? "form-error-4" : undefined} id="onboarding-page-field-2"
              value={dailyTime}
              onChange={(event) => setDailyTime(event.target.value)}
              className="mt-3 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-950 outline-none focus:border-gray-950"
            >
              <option value="5 minutes">5 minutes</option>
              <option value="10 minutes">10 minutes</option>
              <option value="15 minutes">15 minutes</option>
              <option value="20 minutes">20 minutes</option>
              <option value="30 minutes">30 minutes</option>
            </select>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-gray-800">
              What would you like to do first?
            </legend>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Choose one small starting point. You can explore everything else later.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                { value: "today", title: "Follow today's readings", detail: "Prayer, Gospel and one reflection." },
                { value: "chat", title: "Ask an Orthodox question", detail: "Explore one topic with source references." },
                { value: "inner-life", title: "Listen to The Inner Life", detail: "An audio lesson and a practical step." },
                { value: "scripture", title: "Start reading Scripture", detail: "A short, realistic reading plan." },
              ].map(option => (
                <label key={option.value} className={firstStep === option.value
                  ? "cursor-pointer rounded-xl border-2 border-gray-950 bg-gray-50 p-4"
                  : "cursor-pointer rounded-xl border border-gray-200 p-4 hover:border-gray-400"}>
                  <input type="radio" name="firstStep" value={option.value} checked={firstStep === option.value}
                    onChange={() => setFirstStep(option.value as typeof firstStep)} className="mr-2" />
                  <span className="text-sm font-semibold text-gray-950">{option.title}</span>
                  <span className="mt-2 block text-xs leading-5 text-gray-600">{option.detail}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Choose my first step"}
          </button>
        </form>
      </section>
    </main>
  );
}
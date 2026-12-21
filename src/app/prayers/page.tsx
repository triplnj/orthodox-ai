import Link from "next/link";
import { ChatBox } from "@/components/chat/ChatBox";
import { productCopy } from "@/lib/productCopy";
import { PrayerPlanForm } from "@/components/pro/PrayerPlanForm";
import { getCurrentUser } from "@/lib/auth";
import { isProUser } from "@/lib/subscription";
import { UpgradeBox } from "@/components/upgrade/UpgradeBox";

const prayers = [
  {
    title: "The Jesus Prayer",
    text: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.",
    description:
      "A short and central prayer used throughout Orthodox Christian life.",
  },
  {
    title: "Before Meals",
    text: "Christ God, bless the food and drink of Your servants, for You are holy, always, now and ever, and unto ages of ages. Amen.",
    description:
      "A simple blessing before receiving food with gratitude.",
  },
  {
    title: "After Meals",
    text: "We thank You, Christ our God, that You have satisfied us with Your earthly gifts. Do not deprive us of Your heavenly Kingdom.",
    description:
      "A short thanksgiving after meals, remembering that all good things come from God.",
  },
  {
    title: "Morning Beginning",
    text: "Glory to You, our God, glory to You.",
    description:
      "A simple phrase to begin the day with attention and gratitude.",
  },
];


export default async function PrayersPage() {
  const user = await getCurrentUser();
  const isPro = user ? isProUser(user) : false;
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Prayer
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950">
          Build a simple and steady Orthodox prayer rhythm.
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-7 text-gray-600">
          OrthodoxAI can help you understand prayers, begin a realistic prayer
          habit, and organize your daily prayer rhythm. It does not replace a
          priest, confession, or personal pastoral guidance.
        </p>
      </section>

      <nav aria-label="Prayer page sections" className="mt-8 flex flex-wrap gap-3">
        <a href="#learn-prayer" className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Learn</a>
        <a href="#daily-practice" className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Practice</a>
        <a href="#prayer-reflection" className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Reflect</a>
        <a href="#prayer-collection" className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Prayer collection</a>
      </nav>

      <section id="learn-prayer" aria-labelledby="learn-prayer-heading" className="mt-10 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">01 · Learn</p>
        <h2 id="learn-prayer-heading" className="mt-3 text-2xl font-semibold text-gray-950">Prayer begins with attention, not complexity</h2>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-gray-700">
          Orthodox prayer is not a technique for producing a particular feeling. It is a personal
          turning toward God with repentance, thanksgiving, and trust. The Jesus Prayer provides
          a simple starting point; the Lord&apos;s Prayer (Matthew 6:9–13) provides the pattern
          given by Christ Himself.
        </p>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-gray-700">
          A brief, attentive beginning is more helpful than promising an elaborate rule that
          cannot be sustained. If you already follow a rule given by your priest or spiritual
          father, keep that guidance rather than replacing it with this introductory exercise.
        </p>
        <Link href="/today#morning-prayer" className="mt-5 inline-flex text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600">See today&apos;s selected morning prayer</Link>
      </section>

      <section id="daily-practice" aria-labelledby="daily-practice-heading" className="mt-6 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">02 · Practice</p>
        <h2 id="daily-practice-heading" className="mt-3 text-2xl font-semibold text-gray-950">A small daily rhythm</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-gray-700">
          This is an optional introductory example, not a prescribed prayer rule. Adjust it to
          your circumstances, health, and pastoral guidance. Consistency matters more than counting minutes.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { when: "Morning", time: "About 2 minutes", title: "Begin with gratitude", detail: "Make the sign of the Cross if it is your practice, stand or sit attentively, offer the Jesus Prayer, and give thanks for the day." },
            { when: "During the day", time: "A brief pause", title: "Remember God", detail: "Stop before a difficult conversation or an ordinary task. Pray briefly for patience, honesty, and love toward the people around you." },
            { when: "Evening", time: "About 3 minutes", title: "Examine the day", detail: "Give thanks, acknowledge where you fell short without despair, ask forgiveness, and pray for those you encountered." },
          ].map(step => (
            <article key={step.when} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{step.when} · {step.time}</p>
              <h3 className="mt-3 text-lg font-semibold text-gray-950">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-gray-700">{step.detail}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/today" className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">Follow OrthodoxAI Today</Link>
          <Link href="/scripture" className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Add Scripture reading</Link>
        </div>
      </section>

      <section id="prayer-reflection" aria-labelledby="prayer-reflection-heading" className="mt-6 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">03 · Reflect</p>
        <h2 id="prayer-reflection-heading" className="mt-3 text-2xl font-semibold text-gray-950">One question for the evening</h2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-gray-800">
          Did my prayer today help me become more attentive and patient with another person?
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-gray-700">
          Reflection is not a performance score. Notice one moment of gratitude, one
          difficulty, and one small action you might take tomorrow. Journaling is optional.
        </p>
        <Link href="/journal" className="mt-5 inline-flex rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100">Write a private reflection</Link>
      </section>

      <section id="prayer-collection" aria-labelledby="prayer-collection-heading" className="mt-10 scroll-mt-24">\n        <h2 id="prayer-collection-heading" className="text-2xl font-semibold text-gray-950">Short prayers for daily life</h2>\n      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {prayers.map((prayer) => (
          <article
            key={prayer.title}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
              {prayer.title}
            </p>

            <blockquote className="mt-4 text-lg font-medium leading-8 text-gray-950">
              “{prayer.text}”
            </blockquote>

            <p className="mt-4 text-sm leading-6 text-gray-600">
              {prayer.description}
            </p>
          </article>
        ))}
      </section>

      </div>\n      </section>\n\n      <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
  <ChatBox
    contextKey="prayers"
    title="Ask OrthodoxAI about prayer"
    subtitle="Ask about beginning a prayer rule, understanding a prayer, or building a realistic daily rhythm."
     />

  {isPro ? (
  <PrayerPlanForm />
) : (
  <UpgradeBox
    title="Personal Prayer Plan"
    message="Full Access includes personalized prayer plans tailored to your experience, time, and spiritual focus."
    ctaHref="/pricing"
    ctaLabel="Full Access"
  />
)}
</section>

      <p className="mt-8 text-xs leading-5 text-gray-500">
        {productCopy.disclaimer}
      </p>
    </main>
  );
}
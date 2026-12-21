import Link from "next/link";
import { productCopy } from "@/lib/productCopy";

export const metadata = {
  title: "The Church Fathers | OrthodoxAI",
  description: "A guided introduction to the Church Fathers, their writings, and Orthodox Christian spiritual learning.",
};

const fathers = [
  {
    name: "St. Athanasius the Great",
    era: "4th century",
    focus: "The Incarnation and the life of the Church",
    works: ["On the Incarnation", "Orations Against the Arians"],
    question: "How does St. Athanasius explain the purpose of the Incarnation?",
  },
  {
    name: "St. Basil the Great",
    era: "4th century",
    focus: "The Holy Spirit, creation, and Christian living",
    works: ["On the Holy Spirit", "Hexaemeron"],
    question: "What does St. Basil teach about the Holy Spirit?",
  },
  {
    name: "St. Gregory of Nyssa",
    era: "4th century",
    focus: "Human nature, spiritual growth, and the life of Moses",
    works: ["The Life of Moses", "On the Soul and the Resurrection"],
    question: "How does St. Gregory of Nyssa describe spiritual growth?",
  },
  {
    name: "St. John Chrysostom",
    era: "4th–5th century",
    focus: "Scripture, prayer, and practical Christian life",
    works: ["Homilies on the Gospel of Matthew", "Homilies on Ephesians"],
    question: "What does St. John Chrysostom teach about raising children?",
  },
  {
    name: "St. Maximus the Confessor",
    era: "7th century",
    focus: "The passions, love, and union with God",
    works: ["Four Hundred Texts on Love", "Mystagogia", "Ambigua"],
    question: "What does St. Maximus the Confessor teach about the passions?",
  },
  {
    name: "St. John of Damascus",
    era: "7th–8th century",
    focus: "Orthodox doctrine and the defense of holy icons",
    works: ["An Exact Exposition of the Orthodox Faith", "Three Treatises on the Divine Images"],
    question: "Why does St. John of Damascus defend the veneration of icons?",
  },
];

export default function ChurchFathersPage() {
  return (
    <main className="min-h-screen bg-[#0c1722] px-5 py-12 text-[#f7f1e8] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="text-sm text-[#d2c6b2]">
          <Link href="/dashboard" className="underline underline-offset-4 hover:text-white">Dashboard</Link>
          <span aria-hidden="true" className="px-2">/</span>The Church Fathers
        </nav>
        <header className="mt-7 max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e9c886]">OrthodoxAI · Learn</p>
          <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">The Church Fathers</h1>
          <p className="mt-5 text-base leading-8 text-[#d5dfeb]">
            Begin with six influential voices of the Orthodox tradition. Learn what each Father wrote,
            identify the questions behind his teaching, and return to the original texts when studying further.
            This guide is a starting point, not a complete patristic library.
          </p>
        </header>

        <section className="mt-10 grid gap-4 md:grid-cols-3" aria-label="Learning path">
          {[
            { number: "01", title: "Learn", text: "Choose a Father and a major work. Begin with the historical and theological context." },
            { number: "02", title: "Practice", text: "Consider one teaching in the context of prayer, humility, love, and daily conduct." },
            { number: "03", title: "Reflect", text: "Return to Scripture and the cited primary text, and keep a question for further reading." },
          ].map(step => (
            <div key={step.number} className="rounded-xl border border-[#33485a] bg-[#172738] p-6">
              <p className="text-sm font-semibold text-[#e8c381]">{step.number} · {step.title}</p>
              <p className="mt-3 text-sm leading-7 text-[#d7e0e9]">{step.text}</p>
            </div>
          ))}
        </section>

        <section className="mt-12" aria-labelledby="fathers-title">
          <h2 id="fathers-title" className="font-serif text-3xl font-semibold">Where to begin</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#cbd5e0]">
            The titles below identify works associated with these authors. They are not fabricated quotations or promises
            that every edition is available in the OrthodoxAI source index.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {fathers.map((father, index) => (
              <article key={father.name} className="rounded-2xl border border-[#344b60] bg-[#172738] p-6 shadow-lg">
                <div className="flex items-start gap-4">
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#344456] font-serif text-xl text-[#f1cd88]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-xs text-[#c6ae83]">{father.era}</p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold">{father.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#d4dfed]">{father.focus}</p>
                  </div>
                </div>
                <div className="mt-5 border-t border-[#344b60] pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#e8c381]">Selected works</p>
                  <ul className="mt-3 space-y-2 text-sm text-[#e3e9ef]">
                    {father.works.map(work => <li key={work}>• {work}</li>)}
                  </ul>
                  <p className="mt-5 text-sm italic leading-6 text-[#d4dfed]">A question to explore: {father.question}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#514a3d] bg-[#222b32] p-7">
          <h2 className="font-serif text-2xl font-semibold">Continue your study</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#e5e0d7]">
            Ask OrthodoxAI about a specific Father or work, request clearly identified sources, and
            check quotations against reliable editions. For longer original OrthodoxAI essays, use the Blog.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/chat" className="rounded-lg bg-[#eac37d] px-5 py-3 text-sm font-semibold text-[#16202a] hover:bg-[#ffdda1]">Ask a patristic question</Link>
            <Link href="/blog" className="rounded-lg border border-[#9faabb] px-5 py-3 text-sm font-semibold text-white hover:bg-[#354457]">Browse articles</Link>
            <Link href="/prayers#daily-practice" className="rounded-lg border border-[#9faabb] px-5 py-3 text-sm font-semibold text-white hover:bg-[#354457]">Put learning into practice</Link>
          </div>
        </section>
        <p className="mt-9 text-xs leading-6 text-[#b8c4d2]">{productCopy.disclaimer}</p>
      </div>
    </main>
  );
}

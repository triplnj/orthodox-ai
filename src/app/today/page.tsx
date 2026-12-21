import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { DailyReminderPreference } from "@/components/settings/DailyReminderPreference";
import { ChatBox } from "@/components/chat/ChatBox";
import { productCopy } from "@/lib/productCopy";
import { dailyOhridHomilyFor } from "@/lib/ohridHomily";
import { dailyPrayers } from "@/lib/wisdomRotation";
import { dailyScriptureReadingsFor } from "@/lib/dailyScriptureReadings";
import { innerPeaceTopics, utcTodayLabel } from "@/lib/todayContent";
import { gospelReflectionsFor } from "@/lib/gospelDailyReflection";

export const dynamic = "force-dynamic";

const jesusPrayer = "Lord Jesus Christ, Son of God, have mercy on me, a sinner.";

export default async function TodayPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const formatCalendarDate = (date: Date) => new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", month: "long", day: "numeric", year: "numeric",
  }).format(date);
  const gregorianDateLabel = formatCalendarDate(now);
  const julianDateLabel = formatCalendarDate(new Date(Date.UTC(
    now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13,
  )));
  const todayIndex = Math.floor(now.getTime() / 86400000);
  const prayer = dailyPrayers[((todayIndex % dailyPrayers.length) + dailyPrayers.length) % dailyPrayers.length];
  const [dailyHomily, scriptureReadings] = await Promise.all([
    dailyOhridHomilyFor(now), dailyScriptureReadingsFor(now),
  ]);
  const gospelReflection = await gospelReflectionsFor(scriptureReadings);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="today-title" className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-600">
          OrthodoxAI · Daily Prayer &amp; Wisdom
        </p>
        <p className="mt-2 text-sm text-gray-500">Daily edition · {utcTodayLabel(now)} (UTC)</p>
        <h1 id="today-title" className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-gray-950 sm:text-5xl">
          Make room for faith in your everyday life.
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700">
          A few quiet minutes for Orthodox prayer, a Scripture-based reflection, and one practical
          step for the day. Start anywhere and return tomorrow for another reflection.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#morning-prayer" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gray-950 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800">
            Begin with prayer
          </a>
          <a href="#daily-wisdom" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-900 hover:bg-gray-100">
            Read today&apos;s reflection
          </a>
        </div>
      </section>

      {user && <div className="mt-4"><DailyReminderPreference compact /></div>}

      <nav aria-label="Today sections" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "#morning-prayer", label: "Morning Prayer", hint: "Read and reflect", icon: "01" },
          { href: "#daily-wisdom", label: "Daily Wisdom", hint: "Scripture and practice", icon: "02" },
          { href: "#prologue-of-ochrid", label: "Prologue of Ochrid", hint: "Reflection and Homily", icon: "03" },
          { href: "#scripture-readings", label: "Daily Readings", hint: "Epistle and Gospel", icon: "04" },
          { href: "#spiritual-series", label: "Spiritual Series", hint: "Seven-day preview", icon: "06" },
          { href: "#evening-reflection", label: "Evening Reflection", hint: "End the day", icon: "05" },
        ].map(item => (
          <a key={item.href} href={item.href} className="flex min-w-0 items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-50">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-sm font-semibold text-white">{item.icon}</span>
            <span className="min-w-0">
              <span className="block font-semibold text-gray-950">{item.label}</span>
              <span className="block text-xs text-gray-600">{item.hint}</span>
            </span>
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-6">
        <section id="morning-prayer" aria-labelledby="morning-title" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">01 · Morning Prayer</p>
          <h2 id="morning-title" className="mt-3 text-2xl font-semibold text-gray-950">Begin in stillness</h2>
          <p className="mt-3 text-sm leading-7 text-gray-700">
            A prayer from the Orthodox tradition is selected each day for attentive reading.
            This selection is not a replacement for your regular morning and evening prayers.
          </p>
          <h3 className="mt-5 text-base font-semibold text-gray-950">{prayer.title}</h3>
          <blockquote className="mt-3 rounded-xl border-l-4 border-gray-800 bg-gray-50 px-5 py-4 text-lg leading-8 text-gray-950">
            {prayer.text}
          </blockquote>
          <p className="mt-3 text-xs leading-5 text-gray-600">
            {prayer.attribution} · Modern English translation for private prayer and study: Mainline Christian (2026), public domain (CC0); not an official jurisdictional liturgical translation.{" "}
            <a href={prayer.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Prayer book source</a>
          </p>
          <p className="mt-4 text-sm text-gray-700">
            You may also offer the Jesus Prayer: <span className="italic">{jesusPrayer}</span>
          </p>
          <p className="mt-4 text-sm leading-7 text-gray-700">
            Take a moment for gratitude and pray for those who need your care today.
            This is a short starting point, not a replacement for your prayer rule.
          </p>
          <Link href="/prayers" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-gray-950 underline underline-offset-4 hover:text-gray-600">
            Open the prayer collection
          </Link>
        </section>

        <section id="daily-wisdom" aria-labelledby="wisdom-title" className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">02 · Daily Wisdom</p>
          {gospelReflection ? (
            <>
              <h2 id="wisdom-title" className="mt-3 text-2xl font-semibold text-gray-950">{gospelReflection.wisdomTitle}</h2>
              <p className="mt-3 text-sm font-medium text-gray-800">Read: {gospelReflection.reference}</p>
              <p className="mt-3 text-sm leading-7 text-gray-700">{gospelReflection.wisdomIntroduction}</p>
              <h3 className="mt-5 text-base font-semibold text-gray-950">Reflect</h3>
              <p className="mt-2 text-sm leading-7 text-gray-700">{gospelReflection.wisdomReflection}</p>
              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-950">A small practice for today</p>
                <p className="mt-2 text-sm leading-7 text-gray-700">{gospelReflection.wisdomPractice}</p>
              </div>
              <p className="mt-4 text-xs leading-5 text-gray-600">
                OrthodoxAI's original {gospelReflection.generated ? "AI-assisted" : "editorial fallback"} reflection,
                grounded in today's Gospel, not a quotation from the Church Fathers.
                Scripture schedule: Pravoslavno.rs; English passage: World English Bible.
                {scriptureReadings?.teofanSourceUrl && (
                  <> Theological context: St. Theophan the Recluse,{" "}
                    <a href={scriptureReadings.teofanSourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      Thoughts for Every Day
                    </a>. OrthodoxAI's text is an original reflection, not a translation of the commentary.
                  </>
                )}
              </p>
            </>
          ) : (
            <div>
              <h2 id="wisdom-title" className="mt-3 text-2xl font-semibold text-gray-950">Today's Gospel Reflection</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                The Gospel reading is temporarily unavailable, so no interpretation has been generated.
                You can still read today's Prologue of Ochrid reflection and homily below.
              </p>
            </div>
          )}
          <Link href="/scripture" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-gray-950 underline underline-offset-4 hover:text-gray-600">
            Explore Scripture reading
          </Link>
        </section>
      </div>

      <section id="prologue-of-ochrid" aria-labelledby="prologue-title" className="mt-6 scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          03 · Prologue of Ochrid by St. Nikolai Velimirovich
        </p>
        <h2 id="prologue-title" className="mt-3 text-2xl font-semibold text-gray-950">
          Today's Reflection and Homily
        </h2>
        <p className="mt-3 text-sm text-gray-600">
          Gregorian Calendar: {gregorianDateLabel} · Julian Calendar: {julianDateLabel}
        </p>
        {dailyHomily ? (
          <div className="mt-6 grid gap-6 xl:grid-cols-2 xl:items-start">
            <article id="prologue-reflection" className="scroll-mt-24 min-w-0 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
              <h3 className="text-xl font-semibold text-gray-950">Reflection for Today</h3>
              <div className="mt-4 space-y-4">
                {dailyHomily.reflection.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line text-sm leading-7 text-gray-700">{paragraph}</p>
                ))}
              </div>
            </article>
            <article className="min-w-0 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
              <h3 className="text-xl font-semibold text-gray-950">Daily Homily</h3>
              <h4 className="mt-3 text-base font-semibold capitalize leading-7 text-gray-900">{dailyHomily.title}</h4>
              <div className="mt-4 space-y-4">
                {dailyHomily.paragraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line text-sm leading-7 text-gray-700">{paragraph}</p>
                ))}
              </div>
            </article>
          </div>
        ) : (
          <p id="prologue-reflection" className="scroll-mt-24 mt-5 text-sm leading-7 text-gray-600">
            Today's reflection and homily could not be loaded.{" "}
            <a href="https://ochrid.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
              Read the Prologue at OCHRID.COM
            </a>.
          </p>
        )}
        <p className="mt-5 text-xs leading-6 text-gray-600">
          The Prologue from Ochrid by St. Nikolai Velimirovich, translated by Marcian Sakarya,{" "}
          <a href="https://ochrid.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">OCHRID.COM</a>.
          {" "}English translation licensed under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a>.
          {dailyHomily && (
            <>{" "}<a href={dailyHomily.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">View today's source</a>.</>
          )}
        </p>
      </section>

      <section id="scripture-readings" aria-labelledby="scripture-readings-title" className="mt-6 scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">04 · Daily Scripture Readings</p>
        <h2 id="scripture-readings-title" className="mt-3 text-2xl font-semibold text-gray-950">Today's Epistle and Gospel</h2>
        <p className="mt-3 text-sm leading-7 text-gray-700">
          The daily Orthodox reading references are obtained from Pravoslavno.rs and matched to the
          public-domain World English Bible. Scripture selection may vary between Church calendars.
        </p>
        {scriptureReadings && scriptureReadings.readings.length ? (
          <div className="mt-6 space-y-5">
            {scriptureReadings.readings.map((reading, index) => (
              <article key={`${reading.reference}-${index}`} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{reading.label}</p>
                <h3 className="mt-2 text-lg font-semibold text-gray-950">{reading.reference}</h3>
                {reading.englishText ? (
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-800">{reading.englishText}</p>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    English text is temporarily unavailable. Follow the source link for today's assigned reading.
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-sm leading-7 text-gray-600">
            Today's reading references are temporarily unavailable. Consult the original daily reading schedule.
          </p>
        )}
        <p className="mt-5 text-xs leading-6 text-gray-600">
          Daily reading schedule:{" "}
          <a href={scriptureReadings?.sourceUrl ?? "https://www.pravoslavno.rs/citanja"} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Pravoslavno.rs</a>.
          {" "}English Scripture: World English Bible (public domain), via bible-api.com.
          OrthodoxAI provides a corresponding English Bible edition, not a machine translation of the Serbian page.
        </p>
      </section>

      <section id="evening-reflection" aria-labelledby="evening-title" className="mt-6 scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">05 · Evening Reflection</p>
        <h2 id="evening-title" className="mt-3 text-2xl font-semibold text-gray-950">
          {gospelReflection?.eveningTitle ?? "Reflect on Today's Gospel"}
        </h2>
        {gospelReflection ? (
          <>
            <p className="mt-3 text-sm font-medium text-gray-800">
              A reflection on {gospelReflection.reference}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-700">
              {gospelReflection.eveningReflection}
            </p>
            <div className="mt-5 rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-semibold text-gray-950">Tonight&apos;s journal question</p>
              <p className="mt-2 text-base leading-7 text-gray-800">{gospelReflection.journalQuestion}</p>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-600">
              Original OrthodoxAI {gospelReflection.generated ? "AI-assisted" : "editorial fallback"} reflection based on today's Gospel.
              A personal journal is optional and private.
            </p>
          </>
        ) : (
          <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-600">
            An evening Gospel reflection cannot be prepared until today's reading has been retrieved.
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-4">
          <Link href="/journal" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
            Open Spiritual Journal
          </Link>
          <Link href="/prayers" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-950 hover:bg-gray-100">
            Return to prayer
          </Link>
        </div>
      </section>

      <section id="spiritual-series" aria-labelledby="series-title" className="mt-6 scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">06 · Spiritual Series</p>
            <h2 id="series-title" className="mt-3 text-2xl font-semibold text-gray-950">Seven Days of Inner Peace</h2>
            <p className="mt-3 text-sm leading-7 text-gray-700">
              A forthcoming guided series connecting prayer, Scripture, and practical reflection.
              The first topics are outlined below. Recorded audio and videos are not available yet.
            </p>
          </div>
          <span className="self-start rounded-full bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700">Series preview</span>
        </div>
        <Link href="/inner-life" className="mt-5 inline-flex rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">Listen to The Inner Life</Link>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {innerPeaceTopics.map((topic, index) => (
            <li key={topic} className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-800">{index + 1}</span>
              <span className="text-sm font-medium leading-6 text-gray-900">{topic}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">ORTHODOXAI COMMUNITY · PILOT</p>
        <h2 className="mt-3 text-xl font-semibold">Explore today&apos;s teaching together</h2>
        <p className="mt-3 text-sm leading-7 text-gray-700">Bring a thoughtful question from today&apos;s Scripture readings or reflections to the moderated Community.</p>
        <Link className="mt-4 inline-block text-sm font-semibold underline" href="/community/scripture">Discuss Scripture & the Church Fathers</Link>
      </section>

      <aside className="mt-6 rounded-xl border border-gray-200 bg-gray-100 p-5 text-sm leading-7 text-gray-700">
        <p className="font-semibold text-gray-900">A note about fasting and church calendars</p>
        <p className="mt-1">
          The prayer selection follows an editorial rotation. Daily Wisdom and Evening Reflection share the Gospel retrieved from the dated Pravoslavno.rs schedule, not a jurisdiction-specific
          liturgical calendar. For feast days, fasting requirements, and personal prayer rules,
          follow your parish and priest&apos;s guidance.
        </p>
      </aside>

      <section className="mt-10">
        <ChatBox
          contextKey="today"
          title="Ask OrthodoxAI about today"
          subtitle="Ask about the Scripture passage, a prayer, a fasting question, or today&apos;s spiritual focus."
        />
      </section>

      <p className="mt-8 text-xs leading-5 text-gray-500">{productCopy.disclaimer}</p>
    </main>
  );
}

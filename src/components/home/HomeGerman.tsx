"use client";

import Link from "next/link";
import HeroBackgroundSlider from "@/components/layout/HeroBackgroundSlider";
import { FULL_ACCESS_DAILY_CHAT_LIMIT } from "@/lib/features";

const features = [
  { title: "Fragen zum orthodoxen Glauben", description: "Stelle Fragen zu Gebet, Fasten, Heiliger Schrift, Gottesdienst, Heiligen und dem orthodoxen Leben. Wo verfügbar, findest du Quellenangaben zu den Antworten.", href: "/chat", action: "Frage stellen" },
  { title: "OrthodoxAI Heute", description: "Begleite deinen Tag mit Gebet, Evangelium, Schriftlesungen, einer praktischen Betrachtung und einem Rückblick am Abend.", href: "/today", action: "Tagesseite öffnen" },
  { title: "Der Prolog von Ochrid", description: "Lies die tägliche Betrachtung und Predigt des heiligen Nikolaj Velimirović mit gregorianischem und julianischem Datum und Quellenverweisen.", href: "/today#prologue-of-ochrid", action: "Prolog lesen" },
  { title: "Tägliche Schriftlesungen", description: "Entdecke die vorgesehenen Apostel- und Evangelienlesungen des Tages mit englischen Bibeltexten und dem Leseplan.", href: "/today#scripture-readings", action: "Schriftlesungen öffnen" },
  { title: "Das innere Leben – Audio", description: "Höre eigens eingesprochene Betrachtungen über das orthodoxe geistliche Leben. Mit einer kleinen Übung und einer Frage für den Abend. Pilotprojekt.", href: "/inner-life", action: "Audiofolgen entdecken" },
  { title: "OrthodoxAI Gemeinschaft", description: "Nimm an einem moderierten Pilotprojekt für Gespräche über die Heilige Schrift, die Kirchenväter und den orthodoxen Alltag teil. Verifizierte Mitglieder können Themen vorschlagen und eine Einladung anfragen.", href: "/community", action: "Gemeinschaft entdecken" },
  { title: "Gebet und geistliche Übung", description: "Entdecke orthodoxe Gebete und finde einen beständigen Rhythmus geistlicher Übungen. Die Begleitung durch deinen Priester wird dadurch nicht ersetzt.", href: "/prayers", action: "Gebete entdecken" },
  { title: "Persönliche Reflexion", description: "Halte private Gedanken fest und sammle Fragen für ein Gespräch mit deinem Priester. Deine Einträge werden nicht mit der Gemeinschaft geteilt.", href: "/journal", action: "Tagebuch öffnen" },
  { title: "Orthodoxe Artikel und Wissen", description: "Lies ausführliche Beiträge über orthodoxe Spiritualität, die Kirchenväter, christliches Leben und gelebten Glauben.", href: "/blog", action: "Artikel lesen" },
];

const fullAccess = [
  `${FULL_ACCESS_DAILY_CHAT_LIMIT} KI-Fragen pro Tag`,
  "Persönliche Gebetspläne",
  "Bibel-Lesepläne",
  "Geistliches Tagebuch",
  "Vertiefende Erklärungen zu Festen und Fasten",
  "Gesprächsverlauf",
  "Zugang zur moderierten Community-Pilotphase nach Zustimmung zu ihren Regeln",
];

export default function HomeGerman() {
  return (
    <main lang="de">
      <HeroBackgroundSlider>
        <div className="relative z-10 mx-auto grid min-h-[680px] max-w-6xl gap-10 px-6 pb-10 pt-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#e2d9ca]">Dein täglicher orthodox-christlicher Begleiter</p>
            <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-[#fffaf0] sm:text-5xl lg:text-6xl">
              Orthodoxes Christentum im Alltag: Gebet, Fasten, Heilige Schrift und geistliche Übung.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#f3ece0]">
              Stelle Fragen, finde einen Gebetsrhythmus, verstehe die Fastenzeiten, denke über die Heilige Schrift nach und vertiefe dein orthodoxes Glaubensleben.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className="rounded-lg bg-[#0d1927] px-6 py-3 text-center text-sm font-semibold text-white shadow-md hover:bg-[#2c4055]">Zur Übersicht</Link>
              <Link href="/chat" className="rounded-lg border border-white/45 bg-[#18293b]/70 px-6 py-3 text-center text-sm font-semibold text-white hover:border-white hover:bg-[#30485f]">OrthodoxAI fragen</Link>
              <Link href="/pricing" className="rounded-lg border border-white/45 bg-[#18293b]/70 px-6 py-3 text-center text-sm font-semibold text-white hover:border-white hover:bg-[#30485f]">Vollzugang ansehen</Link>
            </div>
            <p className="mt-6 max-w-2xl text-xs leading-5 text-[#e9dfd1]">
              OrthodoxAI dient der Bildung und Orientierung. Es ersetzt weder die Kirche noch einen Priester, Beichte, Seelsorge, medizinische oder psychologische Beratung oder Notfalldienste.
            </p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-[#0e1926]/85 p-6 shadow-2xl backdrop-blur-md">
            <div className="rounded-xl bg-[#253242]/75 p-5 shadow-sm">
              <p className="text-sm font-medium text-[#dfd5c8]">Heute</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#fffaf0]">Ein einfacher orthodoxer Tagesrhythmus</h2>
              <div className="mt-5 space-y-4 text-sm leading-6 text-[#f0e8db]">
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">Gebet</p>
                  <p className="mt-1">Herr Jesus Christus, Sohn Gottes, erbarme dich meiner, des Sünders.</p>
                </div>
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">Betrachtung</p>
                  <p className="mt-1">Eine kleine, treu eingehaltene Gebetsregel ist besser als eine große, die bald aufgegeben wird.</p>
                </div>
                <div className="rounded-lg border border-white/15 bg-[#101b27]/90 p-4">
                  <p className="font-medium text-white">KI-Unterstützung</p>
                  <p className="mt-1">Frage nach einem Gebetsplan, einer Bibellesung oder einer Erklärung zum Fasten.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </HeroBackgroundSlider>

      <section id="try-orthodoxai" aria-labelledby="try-orthodoxai-title" className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">Öffentliche Vorschau · Ohne Anmeldung</p>
          <h2 id="try-orthodoxai-title" className="mt-3 text-3xl font-bold tracking-tight text-gray-950">So kann OrthodoxAI helfen</h2>
          <p className="mt-3 max-w-3xl text-gray-700">Entdecke ein Beispiel, bevor du ein Konto erstellst. Dies ist eine Veranschaulichung, keine aktuelle KI-Antwort und kein überprüftes Kirchenväterzitat.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Beispielfrage</p>
              <p className="mt-3 text-lg font-medium text-gray-950">Woran erkenne ich, dass meine Reue aufrichtig ist und ich nicht nur meine Fehler bedauere?</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Veranschaulichende Antwort</p>
              <p className="mt-3 leading-7 text-gray-700">Bedauern richtet sich oft auf die Folgen unseres Handelns. Wahre Umkehr geht weiter: Wir erkennen an, was wir getan haben, wenden uns ohne Ausreden Gott zu und beginnen, unser Verhalten gegenüber anderen zu verändern. Ihre Aufrichtigkeit zeigt sich nicht allein in starken Gefühlen, sondern in Demut, Bereitschaft zur Vergebung und geduldigem Bemühen um Veränderung. Umkehr ist ein fortdauernder Weg des Herzens, keine bloße Selbstverurteilung.</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800">Kostenloses Konto erstellen</Link>
            <Link href="/login?next=/chat" className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-900 hover:border-gray-950">Anmelden und Chat testen</Link>
          </div>
          <p className="mt-3 text-xs text-gray-600">Für den Chat benötigst du ein Konto und eine bestätigte E-Mail-Adresse. OrthodoxAI ersetzt keine seelsorgliche Begleitung.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-bold tracking-tight text-gray-950">Mehr als ein Chatbot</h2>
          <p className="mt-4 text-base leading-7 text-gray-600">OrthodoxAI verbindet, wo verfügbar, überprüfbare orthodoxe Quellen mit täglichen Schriftlesungen und Gebeten, der Weisheit der Kirchenväter, eigenen Audio-Beiträgen, persönlicher Reflexion und einer wachsenden Gemeinschaft. Lernen, praktizieren und nachdenken – für ein gelebtes orthodoxes Christentum.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {features.map(feature => (
            <div key={feature.href} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-950">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">{feature.description}</p>
              <Link href={feature.href} className="mt-5 inline-block text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600">{feature.action}</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-950">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white">OrthodoxAI Vollzugang</h2>
            <p className="mt-4 text-base leading-7 text-gray-300">Für Menschen, die sich ${FULL_ACCESS_DAILY_CHAT_LIMIT} Chat-Fragen täglich, persönliche Gebetspläne, einen Leseplan, vertiefende Erläuterungen und ein geistliches Tagebuch wünschen.</p>
            <Link href="/pricing" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-950 hover:bg-gray-100">Vollzugang entdecken</Link>
            <p className="mt-3 text-sm text-gray-500">Vollzugang — 7,99 USD pro Monat zum aktuellen Einführungspreis. Jederzeit kündbar.</p>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <ul className="space-y-3 text-sm text-gray-200">
              {fullAccess.map(feature => <li key={feature} className="rounded-lg bg-gray-800 p-3">{feature}</li>)}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

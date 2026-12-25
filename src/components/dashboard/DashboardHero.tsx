"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "@/components/layout/LanguageSwitch";

const photos = [
  {
    label: "Rila Monastery courtyard",
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/2016-07-31_Bulgaria%2C_Rila_Monastery_DSC_9184_DxO_2.jpg/1920px-2016-07-31_Bulgaria%2C_Rila_Monastery_DSC_9184_DxO_2.jpg",
  },
  {
    label: "Orthodox monastery at sunrise",
    src: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Rila_Monastery_Sunrise.jpg",
  },
  {
    label: "Rakovica Monastery church",
    src: "https://upload.wikimedia.org/wikipedia/commons/5/53/Manastir_Rakovica%2C_unutra%C5%A1njost_crkve_i_ikonostas.jpg",
  },
  {
    label: "Orthodox church candles",
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Candles_in_ortodox_church.jpg/1920px-Candles_in_ortodox_church.jpg",
  },
] as const;

export default function DashboardHero({ language, name }: { language: Language; name?: string | null }) {
  const [selected, setSelected] = useState(0);
  const dayRef = useRef<number | null>(null);

  useEffect(() => {
    const syncDay = () => {
      const utcDay = Math.floor(Date.now() / 86_400_000);
      if (dayRef.current !== utcDay) {
        dayRef.current = utcDay;
        setSelected(utcDay % photos.length);
      }
    };
    syncDay();
    const interval = window.setInterval(syncDay, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section aria-label={language === "de" ? "Einführung zur Übersicht" : "Dashboard introduction"} className="relative isolate min-h-[330px] overflow-hidden border-b border-white/10 bg-[#14202d] text-[#fff8ec] sm:min-h-[370px]">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {photos.map((photo, index) => (
          <div key={photo.src}
            className={`dashboard-hero-photo absolute inset-0 bg-cover bg-center transition-opacity duration-[1300ms] ${selected === index ? "opacity-100" : "opacity-0"}`}
            style={{ backgroundImage: `url("${photo.src}")` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#08121d]/90 via-[#0b1722]/55 to-[#0b1722]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1621]/75 via-transparent to-[#0b1621]/15" />
      </div>
      <div className="mx-auto flex min-h-[300px] max-w-7xl flex-col justify-center px-6 py-14 sm:min-h-[345px] sm:px-10">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#ead9b3]">{language === "de" ? "Deine OrthodoxAI-Übersicht" : "Your OrthodoxAI Dashboard"}</p>
        <h1 className="max-w-3xl font-serif text-4xl font-semibold tracking-tight text-[#fff8ed] drop-shadow-lg sm:text-5xl">
          {language === "de" ? "Willkommen zurück" : "Welcome back"}{name?.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-[#f7eee2] drop-shadow-md sm:text-lg">
          {language === "de" ? "Setze deinen täglichen geistlichen Weg in der orthodoxen Tradition fort." : "Continue your daily spiritual journey in the Orthodox tradition."}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1" role="group" aria-label={language === "de" ? "Hintergrundbilder der Übersicht" : "Dashboard background photographs"}>
        {photos.map((photo, index) => (
          <button key={photo.src} type="button"
            onClick={() => setSelected(index)}
            aria-label={language === "de" ? `Hintergrund ${index + 1} anzeigen: ${photo.label}` : `Show background ${index + 1}: ${photo.label}`}
            aria-pressed={selected === index}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-white">
            <span aria-hidden="true" className={`block h-2.5 w-2.5 shrink-0 rounded-full border border-white transition-colors ${selected === index ? "bg-white" : "bg-transparent"}`} />
          </button>
        ))}
      </div>
      <style jsx>{`
        @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
          .dashboard-hero-photo { background-attachment: fixed; }
        }
        @media (prefers-reduced-motion: reduce) {
          .dashboard-hero-photo { transition: none; }
        }
      `}</style>
    </section>
  );
}

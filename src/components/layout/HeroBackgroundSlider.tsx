"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Each UTC calendar day selects the next photograph. This is shared across
 * visitors and does not depend on keeping a browser tab open for 24 hours.
 * Dots preview the other photographs without changing tomorrow's cycle.
 */
const slides = [
  {
    label: "Monastery at sunrise",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Rila_Monastery_Sunrise.jpg",
    author: "Brianagervat", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Rila_Monastery_Sunrise.jpg",
  },
  {
    label: "Inside an Orthodox church",
    image: "https://upload.wikimedia.org/wikipedia/commons/d/d7/ChurchInterior.jpg",
    author: "Farquhar82", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://commons.wikimedia.org/wiki/File:ChurchInterior.jpg",
  },
  {
    label: "Censer and icon of Christ",
    image: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Censer_in_the_Church_of_the_Transfiguration%2C_Brus.jpg",
    author: "Bis-Serjetà?", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://commons.wikimedia.org/wiki/File:Censer_in_the_Church_of_the_Transfiguration,_Brus.jpg",
  },
  {
    label: "Candles in an Orthodox church",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/94/Candles_in_ortodox_church.jpg",
    author: "Biso", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Candles_in_ortodox_church.jpg",
  },
] as const;

const dailyIndex = () => Math.floor(Date.now() / 86_400_000) % slides.length;

export default function HeroBackgroundSlider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(dailyIndex);
  const dayRef = useRef<number | null>(null);

  useEffect(() => {
    dayRef.current = Math.floor(Date.now() / 86_400_000);
    // Pick up a daily change even when the home page stays open overnight.
    const interval = window.setInterval(() => {
      const day = Math.floor(Date.now() / 86_400_000);
      if (day !== dayRef.current) {
        dayRef.current = day;
        setActive(day % slides.length);
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="orthodox-hero relative isolate overflow-hidden bg-[#14202d] text-[#f8f5ec]">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {slides.map((slide, index) => (
          <div
            key={slide.source}
            className={`orthodox-hero-photo absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${active === index ? "opacity-100" : "opacity-0"}`}
            style={{ backgroundImage: `url("${slide.image}")` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101a26]/90 via-[#101a26]/65 to-[#101a26]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101a26]/75 via-transparent to-[#101a26]/30" />
      </div>

      {children}

      <div className="relative z-10 flex items-center justify-center gap-1 px-6 pb-5" role="group" aria-label="Background photographs">
        {slides.map((slide, index) => (
          <button key={slide.source} type="button" onClick={() => setActive(index)}
            aria-label={`Show photograph ${index + 1}: ${slide.label}`}
            aria-pressed={active === index}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-white"
          >
            <span aria-hidden="true"
              className={`block h-2.5 w-2.5 shrink-0 rounded-full border border-white/90 transition-colors ${active === index ? "bg-white" : "bg-transparent"}`}
            />
          </button>
        ))}
      </div>
      <style jsx>{`
        .orthodox-hero-photo {
          background-repeat: no-repeat;
          background-position: center;
          background-size: cover;
        }
        @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
          .orthodox-hero-photo { background-attachment: fixed; }
        }
        @media (prefers-reduced-motion: reduce) {
          .orthodox-hero-photo { transition: none; }
        }
      `}</style>
    </section>
  );
}

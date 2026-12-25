"use client";
import { useLanguage, tr } from "@/components/layout/LanguageSwitch";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

export function SupportAppealBanner() {
  const pathname = usePathname();
  const language = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || pathname === "/pricing") return null;

  return (
    <aside aria-label={tr(language,"Support OrthodoxAI","OrthodoxAI unterstützen")} className="border-b border-[#bd9b5c]/45 bg-[#1d2a35] px-4 py-4 text-[#fff9ef] sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 rounded-xl md:flex-row border border-[#bd9b5c]/55 bg-[#253240] px-4 py-4 shadow-sm sm:items-center sm:px-6">
        <span aria-hidden="true" className="mt-1 hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#bd9b5c]/50 bg-[#3a3935] text-[#f0cf91] sm:flex">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
            <path d="M12 21s-8-4.6-8-10.3A4.7 4.7 0 0 1 12 7.4a4.7 4.7 0 0 1 8 3.3C20 16.4 12 21 12 21Z" />
            <path d="M12 3v4M9.8 5h4.4"/>
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-[#f7d99c]">{tr(language,"Help Keep OrthodoxAI Growing","Hilf mit, OrthodoxAI weiterzuentwickeln")}</h2>
          <p className="mt-1 text-sm leading-6 text-[#f0e7d9]">
            {tr(language,
              "OrthodoxAI is maintained by two people who develop the platform and prepare original articles. Your Full Access subscription helps cover essential operating costs, supports our content creator, and makes continued improvements possible.",
              "OrthodoxAI wird von zwei Menschen betreut, die die Plattform entwickeln und eigene Artikel verfassen. Mit einem Vollzugang-Abonnement hilfst du, die laufenden Kosten zu decken, unsere redaktionelle Arbeit zu unterstützen und das Angebot weiterzuentwickeln."
            )}
          </p>
          <p className="mt-1 text-xs text-[#dfd4c2]">{tr(language,"Independent work, supported by readers like you. Full Access: $7.99/month · Cancel anytime.","Unabhängige Arbeit, unterstützt von Menschen wie dir. Vollzugang: 7,99 USD/Monat · Jederzeit kündbar.")}</p>
        </div>
        <div className="flex w-full items-center justify-between gap-2 self-start md:w-auto md:shrink-0 md:self-center">
          <Link
            href="/pricing"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#e8bf76] px-4 py-2 text-center text-sm font-semibold text-[#15202b] hover:bg-[#f6d598] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {tr(language,"Support OrthodoxAI","OrthodoxAI unterstützen")}
          </Link>
          <button type="button" aria-label={tr(language,"Dismiss support message","Unterstützungsaufruf schließen")} title={tr(language,"Dismiss support message","Unterstützungsaufruf schließen")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-[#182635] text-white hover:bg-[#35465a]"
            onClick={() => setDismissed(true)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M5 5 19 19M19 5 5 19"/></svg>
          </button>
        </div>
      </div>
    </aside>
  );
}

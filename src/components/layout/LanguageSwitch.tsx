"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Language = "en" | "de";
const key = "orthodoxai-language";
const event = "orthodoxai-language-changed";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(event, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(event, callback);
  };
}
function snapshot(): Language {
  try { return localStorage.getItem(key) === "de" ? "de" : "en"; }
  catch { return "en"; }
}
function serverSnapshot(): Language { return "en"; }

export function useLanguage(): Language {
  const language = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return language;
}
export function chooseLanguage(language: Language) {
  try { localStorage.setItem(key, language); } catch { /* browser storage unavailable */ }
  document.documentElement.lang = language;
  window.dispatchEvent(new Event(event));
}
export function tr(language: Language, english: string, german: string) {
  return language === "de" ? german : english;
}

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const language = useLanguage();
  return (
    <div role="group" aria-label="Language / Sprache" className={`flex shrink-0 items-center gap-1 ${compact ? "" : "rounded-lg border border-gray-200 p-1"}`}>
      <button type="button" lang="en" aria-label="Switch to English" title="English"
        aria-pressed={language === "en"} onClick={() => chooseLanguage("en")}
        className={`flex h-10 w-10 items-center justify-center rounded-md text-sm font-bold transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${language === "en" ? "bg-gray-100 ring-2 ring-amber-600" : ""}`}>
        <span aria-hidden="true">EN</span>
      </button>
      <button type="button" lang="de" aria-label="Auf Deutsch wechseln" title="Deutsch"
        aria-pressed={language === "de"} onClick={() => chooseLanguage("de")}
        className={`flex h-10 w-10 items-center justify-center rounded-md text-sm font-bold transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${language === "de" ? "bg-gray-100 ring-2 ring-amber-600" : ""}`}>
        <span aria-hidden="true">DE</span>
      </button>
    </div>
  );
}

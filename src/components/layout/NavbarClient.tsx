"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LanguageSwitch, useLanguage, tr } from "@/components/layout/LanguageSwitch";

function SettingsLink({ onClick, compact = false }: { onClick?: () => void; compact?: boolean }) {
  return <Link href="/settings" onClick={onClick} aria-label="Account settings" title="Account settings"
    className={compact
      ? "inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
      : "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:border-gray-400 hover:bg-gray-50"}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
      <path d="m19.4 15 .1.1 1.2 1.9-2.2 2.2-1.9-1.2a8.6 8.6 0 0 1-1.5.6l-.5 2.2h-3.2l-.5-2.2a8.6 8.6 0 0 1-1.5-.6l-1.9 1.2-2.2-2.2 1.2-1.9a8.6 8.6 0 0 1-.6-1.5L3.7 13v-3.2l2.2-.5a8.6 8.6 0 0 1 .6-1.5L5.3 5.9l2.2-2.2 1.9 1.2a8.6 8.6 0 0 1 1.5-.6l.5-2.2h3.2l.5 2.2a8.6 8.6 0 0 1 1.5.6l1.9-1.2 2.2 2.2-1.2 1.9a8.6 8.6 0 0 1 .6 1.5l2.2.5V13l-2.2.5a8.6 8.6 0 0 1-.7 1.5Z" transform="translate(0 0)" />
    </svg>
    {compact && <span>Settings</span>}
  </Link>;
}

type NavbarClientProps = {
  user: {
    email: string;
    plan: "FREE" | "PRO";
    subscriptionStatus?: string | null;
    adminAccess?: boolean;
  } | null;
  isPro: boolean;
};

const primaryNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
  },
  {
    href: "/today",
    label: "Today",
  },
  {
    href: "/chat",
    label: "Chat",
  },
  {
    href: "/prayers",
    label: "Prayers",
  },
  {
    href: "/fasting",
    label: "Fasting",
  },
  {
    href: "/confession",
    label: "Confession",
  },
  {
    href: "/scripture",
    label: "Scripture",
  },
  {
    href: "/community",
    label: "Community",
  },
  {
    href: "/inner-life",
    label: "The Inner Life",
  },
  {
    href: "/blog",
    label: "Blog",
  },
];

export function NavbarClient({ user, isPro }: NavbarClientProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const language = useLanguage();
  const closeMenu = () => setIsOpen(false);
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const links = (items: typeof primaryNavItems) => items.map(item => <Link key={item.href} href={item.href}
    onClick={closeMenu} aria-current={active(item.href) ? "page" : undefined}
    className={`rounded-lg px-3 py-3 text-sm font-medium ${active(item.href) ? "bg-gray-100 text-gray-950 underline underline-offset-4" : "text-gray-700 hover:bg-gray-50"}`}>{language === "de" ? ({ Dashboard:"Übersicht", Today:"Heute", Chat:"Chat", Prayers:"Gebete", Fasting:"Fasten", Confession:"Beichte", Scripture:"Bibel", Community:"Gemeinschaft", "The Inner Life":"Das innere Leben", Blog:"Blog" } as Record<string,string>)[item.label] ?? item.label : item.label}</Link>);
  return <header className="border-b border-gray-200 bg-white" onKeyDown={event => {
    if (event.key === "Escape" && isOpen) { closeMenu(); toggle.current?.focus(); }
  }}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
        <Link href="/" onClick={closeMenu} className="text-lg font-semibold text-gray-950">OrthodoxAI</Link>
        <div className="ml-auto hidden flex-wrap items-center justify-end gap-3 lg:flex">
          <ThemeToggle />
          {user ? <><SettingsLink /><LogoutButton /></>
            : <><Link className="px-3 py-3 text-sm" href="/login">{tr(language, "Sign in", "Anmelden")}</Link><Link className="rounded-lg bg-gray-950 px-4 py-3 text-sm text-white" href="/register">{tr(language, "Register", "Registrieren")}</Link></>}
          {!isPro && <Link className="rounded-lg bg-gray-950 px-4 py-3 text-sm text-white" href="/pricing">{tr(language, "Full Access", "Vollzugang")}</Link>}
          {user?.adminAccess && <Link href="/admin/community" className="rounded-lg border border-gray-300 px-3 py-3 text-sm font-semibold text-gray-950">{tr(language, "Community Admin", "Community-Verwaltung")}</Link>}
          {user?.adminAccess && <Link href="/admin/audio" className="rounded-lg border border-gray-300 px-3 py-3 text-sm font-semibold text-gray-950">{tr(language, "Audio Admin", "Audio-Verwaltung")}</Link>}
          <LanguageSwitch />
        </div>
        <div className="ml-auto flex items-center gap-2 lg:hidden"><ThemeToggle />
        <button ref={toggle} type="button" aria-expanded={isOpen} aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setIsOpen(current => !current)} className="rounded-lg border border-gray-300 px-3 py-3 text-sm lg:hidden">
          <span aria-hidden="true" className="inline-block space-y-1"><span className="block h-0.5 w-5 bg-current" /><span className="block h-0.5 w-5 bg-current" /><span className="block h-0.5 w-5 bg-current" /></span> Menu
        </button><LanguageSwitch compact /></div>
      </div>
      <div className="hidden border-t border-gray-100 py-2 lg:block">
        <nav aria-label="Primary" className="site-primary-nav flex flex-wrap">{links(primaryNavItems)}</nav>
      </div>
      {<div hidden={!isOpen} id="mobile-navigation" className="border-t border-gray-100 py-3 lg:hidden">
        <nav aria-label="Mobile primary" className="site-mobile-nav grid grid-cols-2 gap-1">{links(primaryNavItems)}</nav>
        <div className="mt-3 grid gap-3 border-t border-gray-100 pt-3">
          {user ? <><SettingsLink compact onClick={closeMenu}/><LogoutButton /></> : <><Link href="/login" onClick={closeMenu} className="rounded-lg border px-4 py-3 text-center">Sign in</Link><Link href="/register" onClick={closeMenu} className="rounded-lg bg-gray-950 px-4 py-3 text-center text-white">Register</Link></>}
          {!isPro && <Link href="/pricing" onClick={closeMenu} className="rounded-lg bg-gray-950 px-4 py-3 text-center text-white">Full Access</Link>}
        </div>
      </div>}
    </div>
  </header>;
}

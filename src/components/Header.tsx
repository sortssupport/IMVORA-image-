"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const NAV_LINKS = [
  { href: "/image-compressor", label: "Compressor" },
  { href: "/image-resizer", label: "Resizer" },
  { href: "/background-remover", label: "BG Remover" },
  { href: "/qr-code-generator", label: "QR Maker" },
  { href: "/blog", label: "Guides" },
  { href: "/about", label: "About" },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isDark = mounted && theme === "dark";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-white/90 dark:bg-[#03051C]/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 sm:h-22 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo with Uploaded Icon & IMVORA Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] rounded-lg py-1"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sorts-logo.png"
            width={140}
            height={128}
            alt="IMVORA logo"
            className="h-14 w-14 sm:h-16 sm:w-16 object-contain transition-transform duration-150 group-hover:scale-105 drop-shadow-[0_0_12px_rgba(18,217,245,0.4)]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/imvora-wordmark.png"
            width={288}
            height={96}
            alt="IMVORA"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                ? false
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] ${
                  isActive
                    ? "sorts-gradient text-white shadow-xs shadow-[#7828F5]/25"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-[#AAB4D0] dark:hover:text-[#F8FAFC] dark:hover:bg-[#0D122B]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-slate-700 dark:text-[#F8FAFC] hover:border-[#7828F5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#12D9F5]" />
            ) : (
              <Moon className="h-4 w-4 text-[#7828F5]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-slate-700 dark:text-[#F8FAFC] transition-colors"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-white dark:bg-[#03051C] px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#0D122B] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

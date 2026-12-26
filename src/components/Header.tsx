import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { UI_TEXT } from "../data/translations";
import type { PageRoute } from "../types";

const NAV_ITEMS: { id: PageRoute; labelKey: keyof typeof UI_TEXT.nav }[] = [
  { id: "home", labelKey: "home" },
  { id: "customer", labelKey: "customer" },
  { id: "worker", labelKey: "worker" },
  { id: "madadgar", labelKey: "madadgar" },
  { id: "admin", labelKey: "admin" },
];

export function Header() {
  const { state, navigate, setLanguage } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const lang = state.language;

  const handleNav = (route: PageRoute) => {
    navigate(route);
    setMobileOpen(false);
  };

  const toggleLanguage = () => {
    setLanguage(lang === "en" ? "ur" : "en");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F2B5B] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1D4ED8] transition-colors"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#1D4ED8" />
            <path
              d="M16 7L24 13.5V23.5C24 24.3284 23.3284 25 22.5 25H9.5C8.67157 25 8 24.3284 8 23.5V13.5L16 7Z"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="17.5" r="2.5" fill="#93C5FD" />
          </svg>
          <span>{UI_TEXT.brand[lang]}</span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active = state.activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "text-[#1D4ED8] font-semibold"
                    : "text-slate-600 hover:text-[#0F2B5B]"
                }`}
              >
                {UI_TEXT.nav[item.labelKey][lang]}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#1D4ED8] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (EN / اردو language toggle) + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={lang === "en" ? "Switch to Urdu" : "Switch to English"}
            className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#163E80] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {UI_TEXT.langToggle[lang]}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-t border-slate-200 px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = state.activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`min-h-[44px] px-3 rounded-lg text-start text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {UI_TEXT.nav[item.labelKey][lang]}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

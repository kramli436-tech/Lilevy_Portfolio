"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { AudioIcon, CloseIcon } from "@/components/icons/TacticalIcons";
import profileData from "@content/profile.json";

interface TopNavProps {
  activeSection: string;
  onSectionJump: () => void;
}

const NAV_ITEMS = [
  { id: "information", href: "#information", key: "information" as const },
  { id: "downloads", href: "#downloads", key: "downloads" as const },
  { id: "works", href: "#works", key: "works" as const },
  { id: "about", href: "#about", key: "about" as const },
  { id: "channels", href: "#channels", key: "channels" as const }
];

const MOBILE_DOCK_ITEMS = [
  { id: "top", href: "#top", labelId: "Home", labelEn: "Home" },
  { id: "information", href: "#information", labelId: "Feed", labelEn: "Feed" },
  { id: "downloads", href: "#downloads", labelId: "APK", labelEn: "APK" },
  { id: "works", href: "#works", labelId: "Karya", labelEn: "Works" },
  { id: "channels", href: "#channels", labelId: "Kanal", labelEn: "Links" }
];

export function TopNav({ activeSection, onSectionJump }: TopNavProps) {
  const { locale, setLocale, t } = useLanguage();
  const { enabled: audioEnabled, toggleAudio, play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [menuOpen]);

  const handleCloseMenu = () => {
    play("close");
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-40 px-2.5 pt-2.5 sm:px-5">
        <div className="liquid-glass-nav hud-scan-line pointer-events-auto mx-auto flex h-14 max-w-345 items-center justify-between gap-2.5 rounded-2xl px-3.5 sm:px-5">
          <a
            href="#top"
            onClick={() => {
              play("click");
              onSectionJump();
            }}
            className="flex min-h-11 items-center gap-2.5 pr-1"
          >
            <div className="relative">
              <img
                src={`${profileData.avatars.primary}&s=64`}
                alt="Lilevy avatar"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full border border-[#7ec8ff]/50 object-cover"
              />
              <span
                aria-hidden="true"
                className="live-pulse-dot absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-[#060814] bg-[#4ade80]"
              />
            </div>
            <div className="leading-tight">
              <span className="font-display block whitespace-nowrap text-sm font-bold tracking-[0.06em] text-(--fg-primary) sm:text-base">
                Lilevy Studio
              </span>
              <span className="font-mono-tech hidden text-[9px] tracking-[0.16em] text-(--accent-teal) sm:block">
                Astral Portfolio
              </span>
            </div>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    play("switch");
                    onSectionJump();
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold tracking-[0.09em] transition-colors ${
                    isActive
                      ? "text-(--accent-indigo-ink)"
                      : "text-(--fg-body) hover:text-(--fg-primary)"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "topnav-active-pill"}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-linear-to-r from-[#f6f9ff] via-[#dce8ff] to-[#d6cbff] shadow-[0_0_20px_-6px_rgba(126,200,255,0.75)]"
                    />
                  )}
                  <span className="font-display relative z-10">{t.nav[item.key]}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="liquid-glass-pill flex overflow-hidden rounded-xl"
              role="group"
              aria-label={t.nav.langToggleLabel}
            >
              <button
                type="button"
                aria-pressed={locale === "id"}
                onClick={() => {
                  play("switch");
                  setLocale("id");
                }}
                className={`font-mono-tech min-h-10 min-w-10 px-2.5 text-[11px] font-bold tracking-wider transition-colors ${
                  locale === "id"
                    ? "bg-(--accent-indigo) text-(--accent-indigo-ink)"
                    : "bg-transparent text-(--fg-body) hover:text-(--fg-primary)"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                aria-pressed={locale === "en"}
                onClick={() => {
                  play("switch");
                  setLocale("en");
                }}
                className={`font-mono-tech min-h-10 min-w-10 border-l border-white/15 px-2.5 text-[11px] font-bold tracking-wider transition-colors ${
                  locale === "en"
                    ? "bg-(--accent-indigo) text-(--accent-indigo-ink)"
                    : "bg-transparent text-(--fg-body) hover:text-(--fg-primary)"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={toggleAudio}
              aria-label={`${audioEnabled ? t.nav.audioOn : t.nav.audioOff} (${t.nav.audioToggleLabel})`}
              aria-pressed={audioEnabled}
              className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-[11px] font-semibold tracking-[0.06em] transition-colors sm:px-3.5 ${
                audioEnabled
                  ? "gfx-btn-primary"
                  : "liquid-glass-pill text-(--fg-primary)"
              }`}
            >
              <AudioIcon enabled={audioEnabled} className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono-tech hidden sm:inline">
                {audioEnabled ? t.nav.audioOn : t.nav.audioOff}
              </span>
              {audioEnabled && (
                <span className="inline-flex h-2.5 items-end gap-0.5" aria-hidden="true">
                  <span className="signal-eq-bar h-2.5 w-0.5 bg-current" />
                  <span
                    className="signal-eq-bar h-2.5 w-0.5 bg-current"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <span
                    className="signal-eq-bar h-2.5 w-0.5 bg-current"
                    style={{ animationDelay: "0.4s" }}
                  />
                </span>
              )}
            </button>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => {
                play("click");
                setMenuOpen(true);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="liquid-glass-pill inline-flex min-h-10 min-w-11 items-center justify-center rounded-xl px-3 font-mono-tech text-[11px] font-bold tracking-widest text-(--fg-primary) lg:hidden"
            >
              {t.nav.menuOpen}
            </button>
          </div>
        </div>
      </header>

      {/* Android/Mobile thumb-friendly floating translucent bottom navigation & beat dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="safe-pb pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 lg:hidden"
      >
        <div className="liquid-glass-pill hud-frame pointer-events-auto flex w-full max-w-md items-center justify-between gap-1 rounded-2xl px-2 py-1.5">
          {MOBILE_DOCK_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  play("switch");
                  onSectionJump();
                }}
                aria-current={active ? "location" : undefined}
                className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-xl px-1.5 text-center transition-colors ${
                  active
                    ? "bg-linear-to-r from-[#f6f9ff] to-[#d6cbff] text-(--accent-indigo-ink)"
                    : "text-(--fg-body) hover:text-(--fg-primary)"
                }`}
              >
                <span className="font-display text-xs font-bold leading-none">
                  {locale === "id" ? item.labelId : item.labelEn}
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080d1e]/18 p-5 backdrop-blur-sm lg:hidden"
        >
          <div>
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-4">
              <span className="font-display text-lg font-bold tracking-[0.08em] text-(--fg-primary)">
                Lilevy Studio
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleCloseMenu}
                aria-label={t.nav.menuClose}
                className="liquid-glass-pill inline-flex min-h-11 min-w-11 items-center gap-2 rounded-xl px-4 font-mono-tech text-xs font-bold text-(--fg-primary)"
              >
                <CloseIcon className="h-4 w-4" />
                <span>{t.nav.menuClose}</span>
              </button>
            </div>

            <nav aria-label="Mobile sections" className="mt-5 flex flex-col gap-2.5">
              <a
                href="#top"
                onClick={() => {
                  onSectionJump();
                  handleCloseMenu();
                }}
                className="liquid-glass flex min-h-13 items-center rounded-2xl px-4 font-display text-base font-bold text-(--fg-primary)"
              >
                <span>{t.nav.home}</span>
              </a>
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    onSectionJump();
                    handleCloseMenu();
                  }}
                  className={`flex min-h-13 items-center rounded-2xl px-4 font-display text-base font-bold ${
                    activeSection === item.id
                      ? "gfx-btn-primary"
                      : "liquid-glass text-(--fg-primary)"
                  }`}
                >
                  <span>{t.nav[item.key]}</span>
                </a>
              ))}
            </nav>
          </div>

          <div className="safe-pb border-t border-(--border-subtle) pt-4">
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={audioEnabled}
              className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 font-mono-tech text-xs font-bold ${
                audioEnabled
                  ? "gfx-btn-primary"
                  : "liquid-glass-pill text-(--fg-primary)"
              }`}
            >
              <AudioIcon enabled={audioEnabled} />
              <span>{audioEnabled ? t.nav.audioOn : t.nav.audioOff}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

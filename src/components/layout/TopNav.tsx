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
  { id: "information", href: "#information", code: "02", key: "information" as const },
  { id: "downloads", href: "#downloads", code: "03", key: "downloads" as const },
  { id: "works", href: "#works", code: "04", key: "works" as const },
  { id: "about", href: "#about", code: "05", key: "about" as const },
  { id: "channels", href: "#channels", code: "06", key: "channels" as const }
];

const MOBILE_DOCK_ITEMS = [
  { id: "top", href: "#top", code: "01", labelId: "Home", labelEn: "Home" },
  { id: "information", href: "#information", code: "02", labelId: "Feed", labelEn: "Feed" },
  { id: "downloads", href: "#downloads", code: "03", labelId: "APK", labelEn: "APK" },
  { id: "works", href: "#works", code: "04", labelId: "Karya", labelEn: "Works" },
  { id: "channels", href: "#channels", code: "06", labelId: "Kanal", labelEn: "Links" }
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
      <header className="liquid-glass-nav sticky top-0 z-40 border-b border-(--border-subtle)">
        <div className="mx-auto flex h-15 max-w-345 items-center justify-between gap-2.5 px-3.5 sm:px-6">
          <a
            href="#top"
            onClick={() => {
              play("click");
              onSectionJump();
            }}
            className="flex min-h-11 items-center gap-2.5 pr-1"
          >
            <img
              src={profileData.avatars.primary}
              alt="Lilevy avatar"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full border border-white/30 object-cover"
            />
            <div className="leading-tight">
              <span className="font-display block whitespace-nowrap text-sm font-bold tracking-[0.06em] text-(--fg-primary) sm:text-base">
                Lilevy Studio
              </span>
              <span className="font-mono-tech hidden text-[9px] tracking-[0.18em] text-(--fg-muted) sm:block">
                ASTRAL // ARCHIVE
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
                  className={`relative flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-[0.08em] transition-colors ${
                    isActive
                      ? "text-(--accent-indigo-ink)"
                      : "text-(--fg-muted) hover:text-(--fg-primary)"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "topnav-active-pill"}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-(--accent-indigo)"
                    />
                  )}
                  <span
                    className={`font-mono-tech relative z-10 text-[10px] ${
                      isActive ? "opacity-75" : "text-(--accent-teal)"
                    }`}
                  >
                    {item.code}
                  </span>
                  <span className="font-display relative z-10">{t.nav[item.key]}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="liquid-glass-pill flex overflow-hidden rounded-full"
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
                className={`font-mono-tech min-h-11 min-w-10 px-2.5 text-[11px] font-bold tracking-wider transition-colors ${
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
                className={`font-mono-tech min-h-11 min-w-10 border-l border-white/15 px-2.5 text-[11px] font-bold tracking-wider transition-colors ${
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
              aria-label={t.nav.audioToggleLabel}
              aria-pressed={audioEnabled}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[11px] font-semibold tracking-[0.06em] transition-colors sm:px-3.5 ${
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
              className="liquid-glass-pill inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 font-mono-tech text-[11px] font-bold tracking-widest text-(--fg-primary) lg:hidden"
            >
              {t.nav.menuOpen}
            </button>
          </div>
        </div>
        <div aria-hidden="true" className="astral-accent-line h-px w-full opacity-55" />
      </header>

      {/* Android/Mobile thumb-friendly floating translucent bottom navigation & beat dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="safe-pb pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 lg:hidden"
      >
        <div className="liquid-glass-pill pointer-events-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full px-2 py-1.5">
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
                className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-full px-1.5 text-center transition-colors ${
                  active
                    ? "bg-(--accent-indigo) text-(--accent-indigo-ink)"
                    : "text-(--fg-body) hover:text-(--fg-primary)"
                }`}
              >
                <span className="font-mono-tech text-[9px] font-bold leading-none opacity-80">
                  {item.code}
                </span>
                <span className="font-display mt-0.5 text-[11px] font-bold leading-none">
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
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#060814]/96 p-5 lg:hidden"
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
                className="liquid-glass-pill inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full px-4 font-mono-tech text-xs font-bold text-(--fg-primary)"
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
                className="liquid-glass flex min-h-13 items-center justify-between rounded-2xl px-4 font-display text-base font-bold text-(--fg-primary)"
              >
                <span>{t.nav.home}</span>
                <span className="font-mono-tech text-xs text-(--accent-teal)">01</span>
              </a>
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    onSectionJump();
                    handleCloseMenu();
                  }}
                  className={`flex min-h-13 items-center justify-between rounded-2xl px-4 font-display text-base font-bold ${
                    activeSection === item.id
                      ? "gfx-btn-primary"
                      : "liquid-glass text-(--fg-primary)"
                  }`}
                >
                  <span>{t.nav[item.key]}</span>
                  <span className="font-mono-tech text-xs">{item.code}</span>
                </a>
              ))}
            </nav>
          </div>

          <div className="safe-pb border-t border-(--border-subtle) pt-4">
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={audioEnabled}
              className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 font-mono-tech text-xs font-bold ${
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

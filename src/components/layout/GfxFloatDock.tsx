"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { AudioIcon } from "@/components/icons/TacticalIcons";

interface GfxFloatDockProps {
  activeSection: string;
  onSectionJump: () => void;
}

const SECTIONS = [
  { id: "top", key: "home" as const },
  { id: "information", key: "information" as const },
  { id: "downloads", key: "downloads" as const },
  { id: "works", key: "works" as const },
  { id: "about", key: "about" as const },
  { id: "channels", key: "channels" as const }
];

export function GfxFloatDock({ activeSection, onSectionJump }: GfxFloatDockProps) {
  const { t } = useLanguage();
  const { enabled: audioEnabled, volume, setVolume, toggleAudio, play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let lastPct = -1;
    let rafId = 0;

    const measure = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const sync = () => {
      rafId = 0;
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      if (pct !== lastPct) {
        lastPct = pct;
        setScrollPct(pct);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    sync();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (scrollPct / 100) * circumference;

  return (
    <aside
      aria-label="GFX navigation and audio widgets"
      className="fixed top-1/2 right-3.5 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 xl:flex"
    >
      <nav
        aria-label="Quick section index"
        className="liquid-glass-pill relative flex flex-col items-center gap-1 rounded-2xl p-1.5"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 bottom-4 left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-transparent via-[#7ec8ff]/40 to-transparent"
        />
        {SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => {
                play("switch");
                onSectionJump();
              }}
              aria-current={active ? "location" : undefined}
              aria-label={t.nav[sec.key]}
              title={t.nav[sec.key]}
              className="group relative flex min-h-8.5 min-w-8.5 items-center justify-center rounded-xl text-xs font-semibold"
            >
              {active && (
                <motion.span
                  layoutId={prefersReduced ? undefined : "active-rail-pill"}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-linear-to-br from-[#f6f9ff] to-[#d0bdff] shadow-[0_0_16px_-4px_rgba(126,200,255,0.85)]"
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 rounded-full transition-all ${
                  active
                    ? "h-2.5 w-2.5 bg-(--accent-indigo-ink)"
                    : "h-1.5 w-1.5 bg-(--fg-muted) group-hover:scale-125 group-hover:bg-(--fg-primary)"
                }`}
              />
              <span className="liquid-glass-pill font-mono-tech pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-xl px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-(--fg-primary) opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t.nav[sec.key]}
              </span>
            </a>
          );
        })}
      </nav>

      <div
        className="liquid-glass-pill flex flex-col items-center rounded-2xl p-2"
        aria-label={`${t.nav.scrollRingLabel}: ${scrollPct}%`}
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <svg viewBox="0 0 46 46" className="h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="astral-scroll-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7ec8ff" />
                <stop offset="100%" stopColor="#d0bdff" />
              </linearGradient>
            </defs>
            <circle
              cx="23"
              cy="23"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2.8"
            />
            <circle
              cx="23"
              cy="23"
              r={radius}
              fill="none"
              stroke="url(#astral-scroll-grad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 140ms ease-out" }}
            />
          </svg>
          <span className="font-mono-tech absolute text-[10px] font-bold text-(--fg-primary)">
            {scrollPct}%
          </span>
        </div>
      </div>

      <div className="liquid-glass-pill flex flex-col items-center gap-2 rounded-2xl px-1.5 py-2.5">
        <label htmlFor="gfx-volume-slider" className="sr-only">
          {t.nav.volumeSliderLabel}
        </label>
        <input
          id="gfx-volume-slider"
          type="range"
          min={0}
          max={100}
          value={audioEnabled ? Math.round(volume * 100) : 0}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          aria-label={t.nav.volumeSliderLabel}
          className="gfx-vertical-range h-20 w-4"
        />
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={t.nav.audioToggleLabel}
          aria-pressed={audioEnabled}
          className={`flex h-8.5 w-8.5 items-center justify-center rounded-xl border transition-colors ${
            audioEnabled
              ? "border-white/70 bg-linear-to-br from-[#f6f9ff] to-[#d0bdff] text-(--accent-indigo-ink)"
              : "border-white/25 bg-white/8 text-(--fg-primary)"
          }`}
        >
          <AudioIcon enabled={audioEnabled} className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}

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
  { id: "top", code: "01", key: "home" as const },
  { id: "information", code: "02", key: "information" as const },
  { id: "downloads", code: "03", key: "downloads" as const },
  { id: "works", code: "04", key: "works" as const },
  { id: "about", code: "05", key: "about" as const },
  { id: "channels", code: "06", key: "channels" as const }
];

export function GfxFloatDock({ activeSection, onSectionJump }: GfxFloatDockProps) {
  const { t } = useLanguage();
  const { enabled: audioEnabled, volume, setVolume, toggleAudio, play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollPct(pct);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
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
        className="liquid-glass-pill flex flex-col items-center gap-1 rounded-full p-1.5"
      >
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
              title={`${sec.code} ${t.nav[sec.key]}`}
              className="group relative flex min-h-8.5 min-w-8.5 items-center justify-center rounded-full text-xs font-semibold"
            >
              {active && (
                <motion.span
                  layoutId={prefersReduced ? undefined : "active-rail-pill"}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-(--accent-indigo)"
                />
              )}
              <span
                className={`font-mono-tech relative z-10 text-[10px] font-bold transition-colors ${
                  active
                    ? "text-(--accent-indigo-ink)"
                    : "text-(--fg-body) group-hover:text-(--fg-primary)"
                }`}
              >
                {sec.code}
              </span>
              <span className="liquid-glass-pill font-mono-tech pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-(--fg-primary) opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t.nav[sec.key]}
              </span>
            </a>
          );
        })}
      </nav>

      <div
        className="liquid-glass-pill flex flex-col items-center rounded-full p-2"
        aria-label={`${t.nav.scrollRingLabel}: ${scrollPct}%`}
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <svg viewBox="0 0 46 46" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="23"
              cy="23"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="3"
            />
            <circle
              cx="23"
              cy="23"
              r={radius}
              fill="none"
              stroke="var(--accent-teal)"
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

      <div className="liquid-glass-pill flex flex-col items-center gap-2 rounded-full px-1.5 py-2.5">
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
          className={`flex h-8.5 w-8.5 items-center justify-center rounded-full border transition-colors ${
            audioEnabled
              ? "border-(--accent-indigo) bg-(--accent-indigo) text-(--accent-indigo-ink)"
              : "border-white/25 bg-[#172045]/75 text-(--fg-primary)"
          }`}
        >
          <AudioIcon enabled={audioEnabled} className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}

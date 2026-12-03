"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { GithubRepoItem, SourceSyncStatus } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import {
  AudioIcon,
  DownloadIcon,
  PauseIcon,
  PlayIcon
} from "@/components/icons/TacticalIcons";
import profileData from "@content/profile.json";

interface HeroStageProps {
  repos: GithubRepoItem[];
  syncStatus: SourceSyncStatus;
  wallpaperPaused: boolean;
  cinemaPeek: boolean;
  onToggleWallpaper: () => void;
  onToggleCinema: () => void;
  onSectionJump: () => void;
}

export function HeroStage({
  repos,
  syncStatus,
  wallpaperPaused,
  cinemaPeek,
  onToggleWallpaper,
  onToggleCinema,
  onSectionJump
}: HeroStageProps) {
  const { t } = useLanguage();
  const { enabled: musicPlaying, toggleAudio, play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [tickerPaused, setTickerPaused] = useState(false);

  const primaryRepo =
    repos.find((r) => r.isPrimary || r.name.toLowerCase() === "lilevy_comics") ??
    repos[0];
  const primaryRelease = primaryRepo?.releases[0];
  const primaryAsset = primaryRelease?.assets[0];

  return (
    <section
      id="top"
      aria-label="Hero showcase"
      className="relative overflow-hidden border-b border-(--border-subtle) lg:min-h-[calc(100dvh-60px)]"
    >
      {/* Left-only directional veil preserving the character face & black-hole beat spectrum. */}
      <div
        aria-hidden="true"
        className={`hero-face-safe-scrim pointer-events-none absolute inset-0 hidden transition-opacity duration-500 lg:block ${
          cinemaPeek ? "opacity-10" : "opacity-100"
        }`}
      />
      <div
        aria-hidden="true"
        className={`hero-bottom-vignette pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          cinemaPeek ? "opacity-30" : "opacity-100"
        }`}
      />

      {/* Minimal GFX perimeter diagonal hairlines & 4-point star registration marks away from face. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 860"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      >
        <line x1="220" y1="0" x2="140" y2="80" stroke="rgba(126,200,255,0.28)" strokeWidth="1" />
        <line x1="0" y1="310" x2="58" y2="252" stroke="rgba(201,181,255,0.24)" strokeWidth="1" />
        <line x1="1395" y1="0" x2="1305" y2="90" stroke="rgba(126,200,255,0.28)" strokeWidth="1" />
        <line x1="1440" y1="745" x2="1340" y2="860" stroke="rgba(201,181,255,0.24)" strokeWidth="1" />
        <path
          d="M520 96 L523 105 L532 108 L523 111 L520 120 L517 111 L508 108 L517 105 Z"
          fill="rgba(126,200,255,0.55)"
        />
        <path
          d="M1284 652 L1286.5 659.5 L1294 662 L1286.5 664.5 L1284 672 L1281.5 664.5 L1274 662 L1281.5 659.5 Z"
          fill="rgba(201,181,255,0.6)"
        />
        <path d="M1270 76 h20 v20" fill="none" stroke="rgba(238,243,255,0.32)" strokeWidth="1" />
        <path d="M1290 676 v20 h-20" fill="none" stroke="rgba(126,200,255,0.38)" strokeWidth="1" />
      </svg>

      {/* Android/Mobile unobstructed character + black-hole beat spectrum window above Hero card */}
      <div className="relative flex h-[40svh] min-h-64 max-h-88 items-start justify-between gap-2 px-3.5 pt-3 sm:px-5 lg:hidden">
        <button
          type="button"
          onClick={toggleAudio}
          aria-pressed={musicPlaying}
          aria-label={t.nav.audioToggleLabel}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 font-mono-tech text-[10px] font-bold ${
            musicPlaying
              ? "gfx-btn-primary"
              : "liquid-glass-pill text-(--fg-primary)"
          }`}
        >
          <AudioIcon enabled={musicPlaying} className="h-3.5 w-3.5" />
          <span>{musicPlaying ? t.nav.audioOn : t.nav.audioOff}</span>
          <span className="inline-flex h-2.5 items-end gap-0.5" aria-hidden="true">
            <span
              className={`signal-eq-bar h-2.5 w-0.5 bg-current ${!musicPlaying ? "motion-paused" : ""}`}
            />
            <span
              className={`signal-eq-bar h-2.5 w-0.5 bg-current ${!musicPlaying ? "motion-paused" : ""}`}
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className={`signal-eq-bar h-2.5 w-0.5 bg-current ${!musicPlaying ? "motion-paused" : ""}`}
              style={{ animationDelay: "0.4s" }}
            />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            play("click");
            onToggleWallpaper();
          }}
          aria-pressed={wallpaperPaused}
          aria-label={wallpaperPaused ? t.hero.orbitPlay : t.hero.orbitPause}
          className="liquid-glass-pill inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-mono-tech text-[10px] font-bold text-(--fg-primary)"
        >
          {wallpaperPaused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
          <span>{wallpaperPaused ? t.hero.wallpaperPaused : t.hero.wallpaperActive}</span>
        </button>
      </div>

      <div className="relative z-10 mx-auto flex max-w-345 flex-col justify-between px-3.5 pt-2 pb-6 sm:px-6 lg:min-h-[calc(100dvh-60px)] lg:pt-7 lg:pb-7 xl:pr-24">
        {/* Minimalist coordinate bar */}
        <div
          className={`liquid-glass-pill flex flex-wrap items-center justify-between gap-2 rounded-full px-4 py-2 font-mono-tech text-[10px] tracking-[0.16em] text-(--fg-body) transition-opacity duration-300 ${
            cinemaPeek ? "lg:opacity-0" : "opacity-100"
          }`}
        >
          <CipherDecodeText text={t.hero.regCode} />
          <span className="inline-flex items-center gap-2 text-[#7ec8ff]">
            <span className="live-pulse-dot h-1.5 w-1.5 rounded-full bg-[#4ade80]" aria-hidden="true" />
            <span>REALTIME {syncStatus.liveCount}/7 LIVE</span>
          </span>
          <span className="hidden sm:inline">ASTRAL // SINGULARITY</span>
        </div>

        {/* Asymmetric Editorial Hero Stage: Left negative-space translucent card (<= 36% desktop width) */}
        <div className="my-3.5 flex flex-col justify-between gap-5 lg:my-6 lg:flex-row lg:items-end">
          <div
            className={`liquid-glass relative w-full rounded-3xl p-4 transition-all duration-500 sm:p-6 lg:max-w-108 ${
              cinemaPeek
                ? "lg:pointer-events-none lg:-translate-x-8 lg:opacity-0"
                : "opacity-100"
            }`}
          >
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="font-editorial text-xl font-semibold italic text-[#d5c5ff] sm:text-2xl"
            >
              {t.hero.greetingLead}
            </motion.p>

            <h1
              className="font-display mt-1 font-extrabold tracking-tight text-[#f4f7ff]"
              style={{
                fontSize: "clamp(2.15rem, 4.1vw, 3.65rem)",
                lineHeight: 1.05
              }}
            >
              <KineticSplitText text={t.hero.titlePrimary} immediate delay={0.04} className="block" />
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="liquid-glass-pill mt-2 inline-flex items-center gap-2 rounded-full px-4 py-1"
              >
                <span className="astral-sheen-text">{t.hero.titleSecondary}</span>
              </motion.span>
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3.5 text-[15px] leading-relaxed text-[#e8eeff]"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center"
            >
              <MagneticWrap className="w-full sm:w-auto">
                <a
                  href="#downloads"
                  onClick={() => {
                    play("confirm");
                    onSectionJump();
                  }}
                  className="gfx-btn-primary inline-flex min-h-11.5 w-full items-center justify-center gap-2 rounded-full px-5 font-display text-sm font-bold tracking-[0.02em] sm:w-auto"
                >
                  <DownloadIcon className="h-4 w-4" />
                  <span>{t.hero.ctaDownloads}</span>
                </a>
              </MagneticWrap>
              <MagneticWrap className="w-full sm:w-auto">
                <a
                  href="#information"
                  onClick={() => {
                    play("switch");
                    onSectionJump();
                  }}
                  className="gfx-btn-outline inline-flex min-h-11.5 w-full items-center justify-center gap-2 rounded-full px-5 font-display text-sm font-semibold tracking-[0.02em] sm:w-auto"
                >
                  <span>{t.hero.ctaInformation}</span>
                </a>
              </MagneticWrap>
            </motion.div>

            {/* Flagship Lilevy_Comics Quick Spotlight Card inside Hero */}
            {primaryRepo && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="gfx-shimmer-card mt-5 overflow-hidden rounded-2xl border border-white/20 bg-white/6"
              >
                <div aria-hidden="true" className="astral-accent-line h-px w-full" />
                <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {primaryRepo.previewImage && (
                      <img
                        src={primaryRepo.previewImage}
                        alt={primaryRepo.name}
                        width={46}
                        height={46}
                        className="h-11.5 w-11.5 shrink-0 rounded-xl border border-white/25 object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px]">
                        <span className="rounded-full bg-[#231d47]/90 px-2 py-0.5 font-bold text-[#d5c5ff]">
                          {t.hero.primaryProjectTag}
                        </span>
                        {primaryRelease && (
                          <span className="font-semibold text-[#7ec8ff]">
                            v{primaryRelease.tag.replace(/^v/i, "")}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-display text-sm font-bold text-[#f4f7ff]">
                        {primaryRepo.name}
                        {primaryAsset ? ` / ${primaryAsset.sizeLabel}` : ""}
                      </p>
                    </div>
                  </div>
                  <a
                    href={primaryAsset?.downloadUrl || primaryRepo.sourceZipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => play("confirm")}
                    className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>{t.hero.quickDownload}</span>
                  </a>
                </div>
              </motion.div>
            )}
          </div>

          {/* Desktop bottom-right translucent Music Beat + Wallpaper HUD pill */}
          <div className="liquid-glass-pill hidden items-center gap-1.5 rounded-full p-1.5 lg:inline-flex">
            <div className="inline-flex items-center gap-2 pl-2 pr-1">
              <img
                src={profileData.avatars.primary}
                alt=""
                width={22}
                height={22}
                className="h-5.5 w-5.5 rounded-full border border-white/25 object-cover"
              />
              <span className="font-mono-tech text-[10px] font-bold tracking-wider text-[#f4f7ff]">
                @LILEVY
              </span>
              <span className="inline-flex h-3 items-end gap-0.5" aria-hidden="true">
                <span
                  className={`signal-eq-bar h-3 w-0.5 bg-[#7ec8ff] ${!musicPlaying ? "motion-paused" : ""}`}
                />
                <span
                  className={`signal-eq-bar h-3 w-0.5 bg-[#c9b5ff] ${!musicPlaying ? "motion-paused" : ""}`}
                  style={{ animationDelay: "0.22s" }}
                />
                <span
                  className={`signal-eq-bar h-3 w-0.5 bg-[#f4f7ff] ${!musicPlaying ? "motion-paused" : ""}`}
                  style={{ animationDelay: "0.44s" }}
                />
              </span>
            </div>

            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={musicPlaying}
              aria-label={t.nav.audioToggleLabel}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 font-mono-tech text-[10px] font-bold transition-colors ${
                musicPlaying
                  ? "bg-[#e2ebff] text-[#080c1f]"
                  : "border border-white/20 bg-white/8 text-[#f4f7ff] hover:border-[#7ec8ff]"
              }`}
            >
              <AudioIcon enabled={musicPlaying} className="h-3.5 w-3.5" />
              <span>{musicPlaying ? t.nav.audioOn : t.nav.audioOff}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                play("switch");
                onToggleWallpaper();
              }}
              aria-pressed={wallpaperPaused}
              aria-label={wallpaperPaused ? t.hero.orbitPlay : t.hero.orbitPause}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3 font-mono-tech text-[10px] font-bold text-[#f4f7ff] transition-colors hover:border-[#7ec8ff]"
            >
              {wallpaperPaused ? <PlayIcon className="h-3 w-3" /> : <PauseIcon className="h-3 w-3" />}
              <span>{wallpaperPaused ? t.hero.wallpaperPaused : t.hero.wallpaperActive}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                play("click");
                onToggleCinema();
              }}
              aria-pressed={cinemaPeek}
              className={`inline-flex min-h-10 items-center rounded-full px-3.5 font-mono-tech text-[10px] font-bold transition-colors ${
                cinemaPeek
                  ? "bg-[#e2ebff] text-[#080c1f]"
                  : "border border-white/20 bg-white/8 text-[#e2e9fc] hover:border-[#c9b5ff]"
              }`}
            >
              <span>{cinemaPeek ? t.hero.cinemaExit : t.hero.cinemaEnter}</span>
            </button>
          </div>
        </div>

        {/* Translucent bottom status ticker */}
        <div
          className={`liquid-glass-pill flex items-center gap-3 overflow-hidden rounded-full pl-3 transition-opacity duration-300 ${
            cinemaPeek ? "lg:opacity-0" : "opacity-100"
          }`}
        >
          <span className="font-mono-tech hidden shrink-0 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#7ec8ff] sm:inline-block">
            REALTIME
          </span>
          <div className="min-w-0 flex-1 overflow-hidden py-2">
            <div className={`ticker-track gap-8 ${tickerPaused ? "motion-paused" : ""}`}>
              {[...t.hero.tickerItems, ...t.hero.tickerItems].map((line, i) => (
                <span
                  key={`${line}-${i}`}
                  className="font-mono-tech whitespace-nowrap text-[11px] tracking-[0.12em] text-[#e2e9fc]"
                >
                  <span className="mr-2 text-[#7ec8ff]">/</span>
                  {line}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              play("click");
              setTickerPaused((p) => !p);
            }}
            aria-pressed={tickerPaused}
            aria-label={tickerPaused ? t.hero.tickerPlay : t.hero.tickerPause}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border-l border-white/15 text-[#f4f7ff] transition-colors hover:bg-white/10"
          >
            {tickerPaused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}

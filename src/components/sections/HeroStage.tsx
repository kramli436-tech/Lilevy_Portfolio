"use client";

import type { GithubRepoItem } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText } from "@/components/motion/TextEffects";
import { DownloadIcon, ExternalIcon } from "@/components/icons/TacticalIcons";

interface HeroStageProps {
  repos: GithubRepoItem[];
  onSectionJump: () => void;
}

export function HeroStage({ repos, onSectionJump }: HeroStageProps) {
  const { t } = useLanguage();
  const { play } = useUiAudio();

  const primaryRepo =
    repos.find((r) => r.isPrimary || r.name.toLowerCase() === "lilevy_comics") ??
    repos[0];
  const primaryRelease = primaryRepo?.releases[0];
  const primaryAsset = primaryRelease?.assets[0];

  return (
    <section
      id="top"
      aria-label="Hero showcase"
      className="relative overflow-hidden border-b border-(--border-subtle) lg:min-h-[calc(100dvh-68px)]"
    >
      {/* Minimal futuristic HUD perimeter hairlines & star sparks strictly outside the character face. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 860"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      >
        <line x1="180" y1="0" x2="108" y2="72" stroke="rgba(126,200,255,0.28)" strokeWidth="1" />
        <line x1="0" y1="300" x2="54" y2="246" stroke="rgba(201,181,255,0.25)" strokeWidth="1" />
        <line x1="1405" y1="0" x2="1325" y2="80" stroke="rgba(126,200,255,0.28)" strokeWidth="1" />
        <line x1="1440" y1="748" x2="1342" y2="860" stroke="rgba(201,181,255,0.25)" strokeWidth="1" />
        <path
          d="M522 92 L525 101 L534 104 L525 107 L522 116 L519 107 L510 104 L519 101 Z"
          fill="rgba(126,200,255,0.62)"
        />
        <path
          d="M1284 652 L1286.5 659.5 L1294 662 L1286.5 664.5 L1284 672 L1281.5 664.5 L1274 662 L1281.5 659.5 Z"
          fill="rgba(208,189,255,0.68)"
        />
        <path d="M1268 72 h22 v22" fill="none" stroke="rgba(126,200,255,0.45)" strokeWidth="1.2" />
        <path d="M1290 676 v22 h-22" fill="none" stroke="rgba(208,189,255,0.45)" strokeWidth="1.2" />
      </svg>

      {/* Android/Mobile clean unobstructed character & black-hole spectrum window */}
      <div aria-hidden="true" className="h-[40svh] min-h-60 max-h-84 lg:hidden" />

      <div className="relative z-10 mx-auto flex max-w-345 flex-col justify-between px-3.5 pt-2 pb-6 sm:px-6 lg:min-h-[calc(100dvh-68px)] lg:pt-8 lg:pb-6 xl:pr-24">
        {/* Futuristic Spatial Hero Card anchored strictly left (<= 35% desktop width) */}
        <div className="my-3 flex flex-col justify-between gap-5 lg:my-auto lg:flex-row lg:items-end">
          <div className="liquid-glass hud-frame hud-scan-line w-full rounded-2xl p-4 sm:p-6 lg:max-w-108">
            <div className="mb-3 border-b border-white/15 pb-2 font-mono-tech text-[10px] tracking-[0.16em] text-[#bdd0f2]">
              <CipherDecodeText text={t.hero.regCode} />
            </div>

            <h1
              className="font-display font-extrabold tracking-tight text-[#f7faff]"
              style={{
                fontSize: "clamp(2.15rem, 4.1vw, 3.6rem)",
                lineHeight: 1.05
              }}
            >
              <span className="block">{t.hero.titlePrimary}</span>
              <span className="liquid-glass-pill mt-2 inline-flex items-center gap-2 rounded-xl px-4 py-1">
                <span className="astral-sheen-text">{t.hero.titleSecondary}</span>
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] leading-relaxed text-[#eef3ff]">
              {t.hero.subtitle}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              <MagneticWrap className="w-full sm:w-auto">
                <a
                  href="#downloads"
                  onClick={() => {
                    play("confirm");
                    onSectionJump();
                  }}
                  className="gfx-btn-primary inline-flex min-h-11.5 w-full items-center justify-center gap-2 rounded-xl px-5 font-display text-sm font-bold tracking-[0.02em] sm:w-auto"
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
                  className="gfx-btn-outline inline-flex min-h-11.5 w-full items-center justify-center gap-2 rounded-xl px-5 font-display text-sm font-semibold tracking-[0.02em] sm:w-auto"
                >
                  <span>{t.hero.ctaInformation}</span>
                </a>
              </MagneticWrap>
            </div>

            {/* Flagship Lilevy_Comics HUD Dock Card */}
            {primaryRepo && (
              <div className="gfx-shimmer-card mt-5 overflow-hidden rounded-xl border border-[#7ec8ff]/28 bg-white/5">
                <div aria-hidden="true" className="astral-accent-line h-px w-full" />
                <div className="p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {primaryRepo.previewImage && (
                      <img
                        src={primaryRepo.previewImage}
                        alt={primaryRepo.name}
                        width={46}
                        height={46}
                        className="h-11.5 w-11.5 shrink-0 rounded-lg border border-white/25 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px]">
                        <span className="rounded-md border border-[#d0bdff]/35 bg-[#d0bdff]/12 px-2 py-0.5 font-bold text-[#e2d4ff]">
                          {t.hero.primaryProjectTag}
                        </span>
                        {primaryRelease && (
                          <span className="font-semibold text-[#7ec8ff]">
                            v{primaryRelease.tag.replace(/^v/i, "")}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-display text-sm font-bold text-[#f7faff]">
                        {primaryRepo.name}
                        {primaryAsset ? ` / ${primaryAsset.sizeLabel}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <a
                      href={primaryAsset?.downloadUrl || primaryRepo.sourceZipUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => play("confirm")}
                      className="gfx-btn-outline inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 font-mono-tech text-[10.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase"
                    >
                      <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.hero.quickDownload}</span>
                    </a>
                    {primaryRepo.altDownloadUrl && (
                      <a
                        href={primaryRepo.altDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("confirm")}
                        aria-label={`${t.downloads.altDownload} ${primaryRepo.name}${primaryRepo.altDownloadLabel ? ` (${primaryRepo.altDownloadLabel})` : ""}`}
                        className="gfx-btn-outline inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 font-mono-tech text-[10.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase"
                      >
                        <span>
                          {primaryRepo.altDownloadLabel
                            ? `${t.hero.altDownload}: ${primaryRepo.altDownloadLabel}`
                            : t.hero.altDownload}
                        </span>
                        <ExternalIcon className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ultra-slim refractive status ticker */}
        <div className="liquid-glass-pill mt-3 flex items-center overflow-hidden rounded-xl px-3">
          <div className="min-w-0 flex-1 overflow-hidden py-2">
            <div className="ticker-track gap-8">
              {[...t.hero.tickerItems, ...t.hero.tickerItems].map((line, i) => (
                <span
                  key={`${line}-${i}`}
                  className="font-mono-tech whitespace-nowrap text-[11px] tracking-[0.12em] text-[#eef3ff]"
                >
                  <span className="mr-2 text-[#7ec8ff]">/</span>
                  {line}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

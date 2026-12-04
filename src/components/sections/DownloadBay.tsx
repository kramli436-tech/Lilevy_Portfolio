"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { GithubRepoItem } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { formatDateCode } from "@/lib/format";
import { RevealBlock } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import {
  DownloadIcon,
  ExternalIcon
} from "@/components/icons/TacticalIcons";

interface DownloadBayProps {
  repos: GithubRepoItem[];
}

function getBadgeLabel(repo: GithubRepoItem): string {
  const firstAsset = repo.releases[0]?.assets[0]?.name ?? "";
  if (/\.apk$/i.test(firstAsset)) return "APK";
  if (/\.exe$/i.test(firstAsset)) return "EXE";
  if (/\.zip$/i.test(firstAsset)) return "ZIP";
  return "SRC";
}

export function DownloadBay({ repos }: DownloadBayProps) {
  const { t } = useLanguage();
  const { play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const activeRepo = repos[selectedIndex] ?? repos[0];
  const latestRelease = activeRepo?.releases[0] ?? null;

  return (
    <section
      id="downloads"
      className="section-shell-alt relative border-b border-(--border-subtle) py-16 sm:py-22"
    >
      <div className="mx-auto max-w-345 px-4 sm:px-6 xl:pr-24">
        <RevealBlock>
          <div className="border-b border-(--border-subtle) pb-6">
            <p className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-(--accent-teal)">
              <CipherDecodeText text={t.downloads.index} />
            </p>
            <h2
              className="font-display mt-1 font-extrabold tracking-[-0.015em] text-(--fg-primary)"
              style={{
                fontSize: "clamp(1.85rem, 3.4vw, 2.9rem)",
                lineHeight: 1.06
              }}
            >
              <KineticSplitText text={t.downloads.heading} />
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-(--fg-muted) sm:text-base">
              {t.downloads.lead}
            </p>
          </div>
        </RevealBlock>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech mb-3 text-[11px] font-semibold tracking-[0.16em] text-(--fg-muted)">
              {t.downloads.selectorLabel} ({repos.length})
            </p>
            <div
              role="tablist"
              aria-label={t.downloads.selectorLabel}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1"
            >
              {repos.map((repo, idx) => {
                const selected = idx === selectedIndex;
                const badge = getBadgeLabel(repo);
                return (
                  <button
                    key={repo.name}
                    type="button"
                    role="tab"
                    id={`repo-tab-${repo.name}`}
                    aria-selected={selected}
                    aria-controls="repo-dossier-panel"
                    onClick={() => {
                      play("switch");
                      setSelectedIndex(idx);
                    }}
                    className={`relative flex min-h-17 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                      selected
                        ? "border border-(--accent-indigo) text-(--accent-indigo-ink)"
                        : "liquid-glass text-(--fg-primary) hover:border-(--border-strong)"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "repo-active-card"}
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-[15px] bg-linear-to-r from-[#f6f9ff] via-[#dce8ff] to-[#d6cbff] shadow-[0_0_24px_-6px_rgba(126,200,255,0.75)]"
                      />
                    )}
                    <div className="relative z-10 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px]">
                        {repo.isPrimary ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              selected
                                ? "bg-[#080c1f] text-[#eef3ff]"
                                : "border border-[#d0bdff]/35 bg-[#d0bdff]/12 text-[#e2d4ff]"
                            }`}
                          >
                            {t.downloads.primaryBadge}
                          </span>
                        ) : repo.isPinned ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              selected
                                ? "bg-[#080c1f]/15 text-[#080c1f]"
                                : "border border-[#7ec8ff]/35 bg-[#7ec8ff]/12 text-[#7ec8ff]"
                            }`}
                          >
                            {t.downloads.pinnedBadge}
                          </span>
                        ) : (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              selected
                                ? "bg-[#080c1f]/15 text-[#080c1f]"
                                : "border border-white/25 bg-white/6 text-[#c8d8f8]"
                            }`}
                          >
                            {t.downloads.starredBadge}
                          </span>
                        )}
                      </div>
                      <span className="font-display mt-0.5 block truncate text-sm font-bold sm:text-base">
                        {repo.name}
                      </span>
                    </div>
                    <span
                      className={`font-mono-tech relative z-10 shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                        selected
                          ? "border-current opacity-85"
                          : "border-(--border-subtle) bg-transparent text-(--fg-body)"
                      }`}
                    >
                      {badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeRepo && (
            <motion.div
              key={activeRepo.name}
              id="repo-dossier-panel"
              role="tabpanel"
              aria-labelledby={`repo-tab-${activeRepo.name}`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="astral-glass-line hud-frame hud-scan-line overflow-hidden rounded-2xl lg:col-span-8"
            >
              {activeRepo.isPrimary && (
                <div aria-hidden="true" className="astral-accent-line h-0.5 w-full" />
              )}

              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-(--border-subtle) pb-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
                      {activeRepo.isPrimary && (
                        <span className="rounded-full border border-[#d0bdff]/45 bg-transparent px-2.5 py-0.5 font-bold text-[#e2d4ff]">
                          {t.downloads.primaryBadge}
                        </span>
                      )}
                      {activeRepo.isPinned && !activeRepo.isPrimary && (
                        <span className="rounded-full border border-[#7ec8ff]/45 bg-transparent px-2.5 py-0.5 font-bold text-[#7ec8ff]">
                          {t.downloads.pinnedBadge}
                        </span>
                      )}
                      <span className="font-semibold text-(--accent-teal)">
                        {activeRepo.language || t.downloads.languageFallback}
                      </span>
                      <span className="text-(--fg-muted)">
                        {t.downloads.updatedLabel}: {formatDateCode(activeRepo.updatedAt)}
                      </span>
                      <span className="text-(--fg-muted)">
                        {t.downloads.starsLabel}: {activeRepo.stars}
                      </span>
                    </div>
                    <h3 className="font-display mt-2 text-2xl font-extrabold text-(--fg-primary) sm:text-3xl">
                      {activeRepo.name}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-(--fg-body)">
                      {activeRepo.description || t.downloads.noDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeRepo.homepage && (
                      <a
                        href={activeRepo.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("confirm")}
                        className="gfx-btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono-tech text-xs font-bold uppercase"
                      >
                        <span>{t.downloads.openLiveDemo}</span>
                        <ExternalIcon className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={activeRepo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => play("click")}
                      className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono-tech text-xs font-bold uppercase"
                    >
                      <span>{t.downloads.openGithub}</span>
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {activeRepo.previewImage && (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-[#7ec8ff]/22 bg-white/4 p-2.5">
                    <img
                      src={activeRepo.previewImage}
                      alt={`${activeRepo.name} preview`}
                      width={960}
                      height={540}
                      loading="lazy"
                      className="max-h-80 w-full rounded-xl object-contain"
                    />
                  </div>
                )}

                {latestRelease && latestRelease.assets.length > 0 ? (
                  <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono-tech text-xs">
                        <span className="rounded-full bg-(--accent-indigo) px-3 py-0.5 font-bold text-(--accent-indigo-ink)">
                          {t.downloads.latestBadge} {latestRelease.tag}
                        </span>
                        <span className="text-(--fg-muted)">
                          {formatDateCode(latestRelease.publishedAt)}
                        </span>
                      </div>
                      <a
                        href={activeRepo.sourceZipUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("click")}
                        className="font-mono-tech text-xs font-semibold text-(--accent-teal) underline underline-offset-4"
                      >
                        {t.downloads.downloadSourceZip}
                      </a>
                    </div>

                    <div className="space-y-2.5">
                      {latestRelease.assets.map((asset) => (
                        <div
                          key={asset.name}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-white/18 bg-white/4 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-tech truncate text-sm font-bold text-(--fg-primary)">
                              {asset.name}
                            </p>
                            <p className="font-mono-tech mt-1 text-xs text-(--fg-muted)">
                              {t.downloads.fileSize}: {asset.sizeLabel} | {t.downloads.downloadsCount}:{" "}
                              {asset.downloadCount}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={asset.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => play("confirm")}
                              className="gfx-btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 font-display text-xs font-bold tracking-wider uppercase"
                            >
                              <DownloadIcon className="h-4 w-4" />
                              <span>{t.downloads.downloadAsset}</span>
                            </a>
                            {activeRepo.altDownloadUrl && (
                              <a
                                href={activeRepo.altDownloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => play("confirm")}
                                className="gfx-btn-outline inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 font-mono-tech text-xs font-bold tracking-wider uppercase"
                              >
                                <span>
                                  {t.downloads.altDownload}
                                  {activeRepo.altDownloadLabel
                                    ? ` (${activeRepo.altDownloadLabel})`
                                    : ""}
                                </span>
                                <ExternalIcon className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {latestRelease.body && (
                      <div className="rounded-2xl border border-white/16 bg-white/4 p-4">
                        <p className="font-mono-tech text-[11px] font-bold tracking-[0.14em] text-(--accent-teal)">
                          {t.downloads.releaseNotes}
                        </p>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-(--fg-body) sm:text-sm">
                          {latestRelease.body}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-(--border-strong) bg-white/4 p-5">
                    <h4 className="font-display text-base font-bold text-(--fg-primary)">
                      {t.downloads.noBinaryTitle}
                    </h4>
                    <p className="mt-1.5 text-sm text-(--fg-muted)">
                      {t.downloads.noBinaryBody}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={activeRepo.sourceZipUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("confirm")}
                        className="gfx-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-display text-xs font-bold tracking-wider uppercase"
                      >
                        <DownloadIcon className="h-4 w-4" />
                        <span>{t.downloads.downloadSourceZip}</span>
                      </a>
                      {activeRepo.altDownloadUrl && (
                        <a
                          href={activeRepo.altDownloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => play("confirm")}
                          className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono-tech text-xs font-bold tracking-wider uppercase"
                        >
                          <span>
                            {t.downloads.altDownload}
                            {activeRepo.altDownloadLabel
                              ? ` (${activeRepo.altDownloadLabel})`
                              : ""}
                          </span>
                          <ExternalIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type {
  InformationTab,
  PlatformSyncState,
  SourceSyncStatus,
  UnifiedInfoEntry
} from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { formatDateCode } from "@/lib/format";
import { RevealBlock, TiltCard } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import { ExternalIcon, RefreshIcon } from "@/components/icons/TacticalIcons";

interface InformationFeedProps {
  entries: UnifiedInfoEntry[];
  syncStatus: SourceSyncStatus;
  nextSyncIn: number;
  isRefreshing: boolean;
  refreshError: string | null;
  onRefresh: () => void;
  onSelectEntry: (entry: UnifiedInfoEntry) => void;
}

const TABS: InformationTab[] = [
  "all",
  "blogger",
  "github",
  "youtube",
  "wattpad",
  "social"
];

const CHANNEL_BADGES: Array<{
  key: keyof Pick<
    SourceSyncStatus,
    "github" | "blogger" | "youtube" | "wattpad" | "instagram" | "tiktok" | "facebook"
  >;
  label: string;
}> = [
  { key: "github", label: "GITHUB" },
  { key: "blogger", label: "BLOGGER" },
  { key: "youtube", label: "YOUTUBE" },
  { key: "wattpad", label: "WATTPAD" },
  { key: "instagram", label: "IG" },
  { key: "tiktok", label: "TIKTOK" },
  { key: "facebook", label: "FB" }
];

function formatClock(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toISOString().slice(11, 19);
}

function dotColor(state: PlatformSyncState): string {
  if (state === "live") return "#4ade80";
  if (state === "relay") return "#c9b5ff";
  return "#a6b5d9";
}

export function InformationFeed({
  entries,
  syncStatus,
  nextSyncIn,
  isRefreshing,
  refreshError,
  onRefresh,
  onSelectEntry
}: InformationFeedProps) {
  const { locale, t } = useLanguage();
  const { play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<InformationTab>("all");

  const filtered = useMemo(() => {
    if (activeTab === "all") return entries;
    return entries.filter((item) => item.category === activeTab);
  }, [entries, activeTab]);

  const featured = filtered[0] ?? null;
  const listItems = filtered.slice(0, 10);

  const resolveTitle = (item: UnifiedInfoEntry) =>
    item.titleLocalized ? item.titleLocalized[locale] : item.title;

  const resolveSummary = (item: UnifiedInfoEntry) =>
    item.summaryLocalized ? item.summaryLocalized[locale] : item.summary;

  return (
    <section
      id="information"
      className="section-shell-primary relative border-b border-(--border-subtle) py-16 sm:py-22"
    >
      <div className="mx-auto max-w-345 px-4 sm:px-6 xl:pr-24">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-5 border-b border-(--border-subtle) pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-(--accent-teal)">
                <CipherDecodeText text={t.information.index} />
              </p>
              <h2
                className="font-display mt-1 font-extrabold tracking-[-0.015em] text-(--fg-primary)"
                style={{
                  fontSize: "clamp(1.85rem, 3.4vw, 2.9rem)",
                  lineHeight: 1.06
                }}
              >
                <KineticSplitText text={t.information.heading} />
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-(--fg-muted) sm:text-base">
                {t.information.lead}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="liquid-glass-pill inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 font-mono-tech text-[11px] font-semibold text-(--fg-primary)">
                <span
                  className="live-pulse-dot h-2 w-2 rounded-full bg-[#4ade80]"
                  aria-hidden="true"
                />
                <span>{t.information.syncLive}</span>
                <span className="text-(--fg-muted)">
                  {t.information.autoSyncPrefix} {nextSyncIn}s
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  play("switch");
                  onRefresh();
                }}
                disabled={isRefreshing}
                className="gfx-btn-primary inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 font-mono-tech text-[11px] font-bold tracking-wider uppercase"
              >
                <RefreshIcon className={isRefreshing ? "animate-spin" : ""} />
                <span>
                  {isRefreshing ? t.information.refreshing : t.information.refreshButton}
                </span>
              </button>
            </div>
          </div>
        </RevealBlock>

        {/* Per-channel real-time telemetry bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHANNEL_BADGES.map((ch) => {
              const state = syncStatus[ch.key];
              return (
                <span
                  key={ch.key}
                  className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-(--fg-muted)"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: dotColor(state) }}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-(--fg-primary)">{ch.label}</span>
                  <span>
                    {state === "live"
                      ? "LIVE"
                      : state === "relay"
                        ? t.information.syncRelay
                        : t.information.syncCached}
                  </span>
                </span>
              );
            })}
          </div>
          <span className="text-(--fg-muted)">
            {t.information.lastSyncedLabel}: {formatClock(syncStatus.syncedAt)} UTC
          </span>
        </div>

        {/* Clean pill filter tabs */}
        <div
          role="tablist"
          aria-label={t.information.heading}
          className="mt-6 flex flex-wrap gap-2"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            const count =
              tab === "all"
                ? entries.length
                : entries.filter((item) => item.category === tab).length;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`info-tab-${tab}`}
                aria-selected={selected}
                aria-controls="info-feed-panel"
                onClick={() => {
                  play("switch");
                  setActiveTab(tab);
                }}
                className={`relative min-h-11 rounded-full px-4 font-mono-tech text-xs font-bold tracking-wider transition-colors ${
                  selected
                    ? "border border-(--accent-indigo) text-(--accent-indigo-ink)"
                    : "liquid-glass-pill text-(--fg-body) hover:border-(--border-strong)"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "info-active-tab-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-(--accent-indigo)"
                  />
                )}
                <span className="relative z-10">{t.information.tabs[tab]}</span>
                <span
                  className={`relative z-10 ml-1.5 text-[10px] ${
                    selected ? "opacity-75" : "text-(--accent-teal)"
                  }`}
                >
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {refreshError && (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ff8585]/50 bg-[#2a1220]/90 p-4 text-sm text-[#eef3ff]"
          >
            <div>
              <p className="font-semibold text-[#ff8585]">{t.information.syncErrorTitle}</p>
              <p className="mt-0.5 text-xs text-(--fg-muted)">
                {t.information.syncErrorBody} ({refreshError})
              </p>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="gfx-btn-outline min-h-11 rounded-full px-4 font-mono-tech text-xs font-bold uppercase"
            >
              {t.information.retryButton}
            </button>
          </div>
        )}

        <div
          id="info-feed-panel"
          role="tabpanel"
          aria-labelledby={`info-tab-${activeTab}`}
          aria-busy={isRefreshing}
          className="mt-7"
        >
          {isRefreshing && entries.length === 0 ? (
            <div className="astral-glass-line rounded-3xl p-8 text-center">
              <p className="font-mono-tech text-sm text-(--fg-muted)">
                {t.information.loadingText}
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="astral-glass-line rounded-3xl p-10 text-center">
              <h3 className="font-display text-xl font-bold text-(--fg-primary)">
                {t.information.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-(--fg-muted)">
                {t.information.emptyBody}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className="gfx-btn-primary mt-5 min-h-11 rounded-full px-5 font-mono-tech text-xs font-bold uppercase"
              >
                {t.information.resetFilter}
              </button>
            </div>
          ) : (
            <motion.div
              key={activeTab}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {featured && (
                <TiltCard className="lg:col-span-5">
                  <article className="astral-glass-line gfx-shimmer-card flex h-full flex-col justify-between rounded-3xl p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                        <span className="rounded-full bg-(--accent-indigo) px-3 py-0.5 font-bold text-(--accent-indigo-ink)">
                          {t.information.featuredTag}
                        </span>
                        <span className="text-(--fg-muted)">
                          {formatDateCode(featured.publishedAt)}
                        </span>
                      </div>

                      {featured.thumbnail && (
                        <div className="mt-4 overflow-hidden rounded-2xl border border-(--border-subtle) bg-[#060814]">
                          <img
                            src={featured.thumbnail}
                            alt={resolveTitle(featured)}
                            width={640}
                            height={360}
                            loading="lazy"
                            className="aspect-video w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                          />
                        </div>
                      )}

                      <p className="font-mono-tech mt-4 text-[11px] font-semibold tracking-wider text-(--accent-teal) uppercase">
                        {featured.source} // {featured.metaTag}
                      </p>
                      <h3 className="font-display mt-1.5 text-xl font-bold leading-snug text-(--fg-primary) sm:text-2xl">
                        {resolveTitle(featured)}
                      </h3>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-(--fg-muted)">
                        {resolveSummary(featured)}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-(--border-subtle) pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          play("click");
                          onSelectEntry(featured);
                        }}
                        className="gfx-btn-primary min-h-11 rounded-full px-5 font-display text-xs font-bold tracking-wider uppercase"
                      >
                        {t.information.readBriefing}
                      </button>
                      <a
                        href={featured.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("click")}
                        className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono-tech text-xs font-bold uppercase"
                      >
                        <span>{t.information.openSource}</span>
                        <ExternalIcon className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                </TiltCard>
              )}

              <div className="astral-glass-line overflow-hidden rounded-3xl lg:col-span-7">
                <ul className="divide-y divide-(--border-subtle)">
                  {listItems.map((entry, idx) => (
                    <li
                      key={entry.id}
                      className="group flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-white/[0.035] sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                          <span className="text-(--fg-muted)">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-(--fg-muted)">
                            {formatDateCode(entry.publishedAt)}
                          </span>
                          <span className="rounded-full border border-(--border-subtle) bg-[#142044]/75 px-2.5 py-0.5 font-semibold text-(--accent-teal) uppercase">
                            {entry.source}
                          </span>
                        </div>
                        <p className="mt-1.5 truncate text-sm font-semibold text-(--fg-primary) transition-colors group-hover:text-(--accent-teal) sm:text-base">
                          {resolveTitle(entry)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            play("click");
                            onSelectEntry(entry);
                          }}
                          className="gfx-btn-outline min-h-11 rounded-full px-4 font-mono-tech text-[11px] font-bold tracking-wider uppercase"
                        >
                          {t.information.readBriefing}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

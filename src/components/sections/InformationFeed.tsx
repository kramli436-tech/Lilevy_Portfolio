"use client";

import type { UnifiedInfoEntry } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { formatDateCode } from "@/lib/format";
import { RevealBlock, TiltCard } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import { ExternalIcon } from "@/components/icons/TacticalIcons";

interface InformationFeedProps {
  entries: UnifiedInfoEntry[];
  isRefreshing: boolean;
  refreshError: string | null;
  onRefresh: () => void;
  onSelectEntry: (entry: UnifiedInfoEntry) => void;
}

export function InformationFeed({
  entries,
  isRefreshing,
  refreshError,
  onRefresh,
  onSelectEntry
}: InformationFeedProps) {
  const { locale, t } = useLanguage();
  const { play } = useUiAudio();

  const featured = entries[0] ?? null;
  const listItems = entries.slice(0, 10);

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
          <div className="border-b border-(--border-subtle) pb-6">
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
        </RevealBlock>

        {refreshError && (
          <div
            role="alert"
            className="liquid-glass mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[#ff8585]/50 p-4 text-sm text-[#eef3ff]"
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

        <div id="info-feed-panel" aria-busy={isRefreshing} className="mt-7">
          {isRefreshing && entries.length === 0 ? (
            <div className="astral-glass-line rounded-2xl p-8 text-center">
              <p className="font-mono-tech text-sm text-(--fg-muted)">
                {t.information.loadingText}
              </p>
            </div>
          ) : entries.length === 0 ? (
            <div className="astral-glass-line rounded-2xl p-10 text-center">
              <h3 className="font-display text-xl font-bold text-(--fg-primary)">
                {t.information.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-(--fg-muted)">
                {t.information.emptyBody}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {featured && (
                <TiltCard className="lg:col-span-5">
                  <article className="astral-glass-line hud-frame hud-scan-line gfx-shimmer-card flex h-full flex-col justify-between rounded-2xl p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                        <span className="rounded-full bg-(--accent-indigo) px-3 py-0.5 font-bold text-(--accent-indigo-ink) text-shadow-none">
                          {t.information.featuredTag}
                        </span>
                        <span className="text-(--fg-muted)">
                          {formatDateCode(featured.publishedAt)}
                        </span>
                      </div>

                      {featured.thumbnail && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-(--border-subtle) bg-white/4">
                          {featured.youtubeId &&
                          /#shorts?\b/i.test(`${resolveTitle(featured)} ${resolveSummary(featured)}`) ? (
                            <div className="flex aspect-video w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(126,200,255,0.14),transparent_72%)] p-2">
                              <div className="aspect-9/16 h-full overflow-hidden rounded-lg border border-white/25 shadow-lg">
                                <img
                                  src={featured.thumbnail}
                                  alt={resolveTitle(featured)}
                                  width={360}
                                  height={640}
                                  loading="lazy"
                                  className="h-full w-full scale-[1.35] object-cover object-center transition-transform duration-500 hover:scale-[1.4]"
                                />
                              </div>
                            </div>
                          ) : (
                            <img
                              src={featured.thumbnail}
                              alt={resolveTitle(featured)}
                              width={640}
                              height={360}
                              loading="lazy"
                              className="aspect-video w-full scale-[1.03] object-cover transition-transform duration-500 hover:scale-[1.06]"
                            />
                          )}
                        </div>
                      )}

                      <p className="font-mono-tech mt-4 text-[11px] font-semibold tracking-wider text-(--accent-teal) uppercase">
                        {featured.metaTag.toLowerCase() === featured.source.toLowerCase()
                          ? featured.source
                          : `${featured.source} · ${featured.metaTag}`}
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

              <div className="astral-glass-line hud-frame overflow-hidden rounded-2xl lg:col-span-7">
                <ul className="divide-y divide-(--border-subtle)">
                  {listItems.map((entry) => (
                    <li
                      key={entry.id}
                      className="group flex flex-col justify-between gap-3 border-l-2 border-l-transparent px-5 py-4 transition-all hover:border-l-[#7ec8ff] hover:bg-white/6 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                          <span className="text-(--fg-muted)">
                            {formatDateCode(entry.publishedAt)}
                          </span>
                          <span className="rounded-full border border-(--border-subtle) bg-white/5 px-2.5 py-0.5 font-semibold text-(--accent-teal) uppercase">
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
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

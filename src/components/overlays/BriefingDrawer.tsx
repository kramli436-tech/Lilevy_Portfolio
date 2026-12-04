"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { UnifiedInfoEntry } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { formatDateCode } from "@/lib/format";
import { CloseIcon, DownloadIcon, ExternalIcon, PlayIcon } from "@/components/icons/TacticalIcons";

interface BriefingDrawerProps {
  entry: UnifiedInfoEntry | null;
  onClose: () => void;
  onPlayVideo?: (videoId: string, title: string) => void;
}

export function BriefingDrawer({
  entry,
  onClose,
  onPlayVideo
}: BriefingDrawerProps) {
  const { locale, t } = useLanguage();
  const { play } = useUiAudio();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!entry) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        play("close");
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      prevFocus?.focus?.();
    };
  }, [entry, onClose, play]);

  const resolvedTitle = entry
    ? entry.titleLocalized
      ? entry.titleLocalized[locale]
      : entry.title
    : "";
  const resolvedSummary = entry
    ? entry.summaryLocalized
      ? entry.summaryLocalized[locale]
      : entry.summary
    : "";

  return (
    <AnimatePresence>
      {entry && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="briefing-drawer-title"
        >
          <motion.button
            type="button"
            aria-label={t.overlays.closeDrawer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              play("close");
              onClose();
            }}
            className="fixed inset-0"
            style={{ backgroundColor: "var(--bg-modal-backdrop)" }}
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-white/22 bg-[#080d1e]/18 text-(--fg-body) shadow-2xl backdrop-blur-sm"
          >
            <div className="flex items-center justify-between border-b border-(--border-subtle) px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-tech rounded-lg bg-(--accent-indigo) px-2.5 py-0.5 text-xs font-bold tracking-wider text-(--accent-indigo-ink)">
                  {entry.metaTag}
                </span>
                <span className="font-mono-tech text-xs text-(--fg-muted)">
                  {t.overlays.publishedOn}: {formatDateCode(entry.publishedAt)}
                </span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  play("close");
                  onClose();
                }}
                aria-label={t.overlays.closeDrawer}
                className="gfx-btn-outline inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
              <h2
                id="briefing-drawer-title"
                className="font-display text-2xl font-extrabold leading-tight text-(--fg-primary) sm:text-3xl"
              >
                {resolvedTitle}
              </h2>

              {entry.thumbnail && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-(--border-subtle) bg-white/4">
                  {entry.youtubeId &&
                  /#shorts?\b/i.test(`${resolvedTitle} ${resolvedSummary}`) ? (
                    <div className="flex aspect-video w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(126,200,255,0.14),transparent_72%)] p-2.5">
                      <div className="aspect-9/16 h-full overflow-hidden rounded-xl border border-white/25 shadow-lg">
                        <img
                          src={entry.thumbnail}
                          alt={resolvedTitle}
                          width={360}
                          height={640}
                          className="h-full w-full scale-[1.35] object-cover object-center"
                        />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={entry.thumbnail}
                      alt={resolvedTitle}
                      width={960}
                      height={540}
                      className="aspect-video w-full scale-[1.03] object-cover"
                    />
                  )}
                </div>
              )}

              <div className="mt-6">
                {entry.contentHtml ? (
                  <div
                    className="briefing-prose text-sm text-(--fg-body) sm:text-base"
                    dangerouslySetInnerHTML={{ __html: entry.contentHtml }}
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-(--fg-body) sm:text-base">
                    {resolvedSummary}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--border-subtle) bg-transparent px-5 py-4 sm:px-6">
              <span className="font-mono-tech text-xs text-(--fg-muted)">
                {t.overlays.pressEscHint}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {entry.youtubeId && onPlayVideo && (
                  <button
                    type="button"
                    onClick={() => {
                      play("confirm");
                      onPlayVideo(entry.youtubeId!, resolvedTitle);
                    }}
                    className="gfx-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-display text-xs font-bold tracking-wider uppercase"
                  >
                    <PlayIcon />
                    <span>{t.overlays.watchVideo}</span>
                  </button>
                )}

                {entry.downloadUrl && (
                  <a
                    href={entry.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => play("confirm")}
                    className="gfx-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-display text-xs font-bold tracking-wider uppercase"
                  >
                    <DownloadIcon />
                    <span>{entry.downloadLabel || t.overlays.directDownload}</span>
                  </a>
                )}

                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play("click")}
                  className="gfx-btn-outline inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-mono-tech text-xs font-bold tracking-wider uppercase"
                >
                  <span>{t.overlays.openExternal}</span>
                  <ExternalIcon />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

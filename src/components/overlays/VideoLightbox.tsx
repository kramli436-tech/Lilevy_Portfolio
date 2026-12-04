"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { CloseIcon, ExternalIcon } from "@/components/icons/TacticalIcons";

export interface ActiveVideoState {
  id: string;
  title: string;
}

interface VideoLightboxProps {
  video: ActiveVideoState | null;
  onClose: () => void;
}

export function VideoLightbox({ video, onClose }: VideoLightboxProps) {
  const { t } = useLanguage();
  const { play } = useUiAudio();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!video) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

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
  }, [video, onClose, play]);

  return (
    <AnimatePresence>
      {video && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-lightbox-title"
        >
          <motion.button
            type="button"
            aria-label={t.overlays.closeLightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              play("close");
              onClose();
            }}
            className="fixed inset-0"
            style={{ backgroundColor: "var(--bg-modal-backdrop)" }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/22 bg-[#080d1e]/18 shadow-2xl backdrop-blur-sm"
          >
            <div className="flex items-center justify-between gap-4 border-b border-(--border-subtle) px-4 py-3.5 sm:px-5">
              <h2
                id="video-lightbox-title"
                className="font-display truncate text-base font-bold text-(--fg-primary) sm:text-lg"
              >
                {video.title}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-mono-tech text-xs font-bold"
                >
                  <span>YouTube</span>
                  <ExternalIcon className="h-3.5 w-3.5" />
                </a>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => {
                    play("close");
                    onClose();
                  }}
                  aria-label={t.overlays.closeLightbox}
                  className="gfx-btn-outline inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full bg-transparent">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                title={video.title}
                width={1280}
                height={720}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

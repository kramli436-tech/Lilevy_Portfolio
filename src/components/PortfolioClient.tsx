"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioFeedPayload, UnifiedInfoEntry } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { TopNav } from "./layout/TopNav";
import { GfxFloatDock } from "./layout/GfxFloatDock";
import { LiveWallpaperBg } from "./motion/LiveWallpaperBg";
import { SmoothScroll } from "./motion/SmoothScroll";
import { TacticalShutter } from "./motion/TacticalShutter";
import {
  CursorReticle,
  ScrollProgressBar,
  SectionJumpSweep
} from "./motion/MotionPrimitives";
import { HeroStage } from "./sections/HeroStage";
import { InformationFeed } from "./sections/InformationFeed";
import { DownloadBay } from "./sections/DownloadBay";
import { CreativeArchive } from "./sections/CreativeArchive";
import { OperatorDossier } from "./sections/OperatorDossier";
import { ChannelFooter } from "./sections/ChannelFooter";
import { BriefingDrawer } from "./overlays/BriefingDrawer";
import { VideoLightbox, type ActiveVideoState } from "./overlays/VideoLightbox";

interface PortfolioClientProps {
  initialData: PortfolioFeedPayload;
}

const SECTION_IDS = ["top", "information", "downloads", "works", "about", "channels"];
const AUTO_SYNC_MS = 45000;

export function PortfolioClient({ initialData }: PortfolioClientProps) {
  const { t } = useLanguage();
  const { pauseMusic } = useUiAudio();
  const [data, setData] = useState<PortfolioFeedPayload>(initialData);
  const [activeSection, setActiveSection] = useState("top");
  const [jumpKey, setJumpKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [activeBriefing, setActiveBriefing] = useState<UnifiedInfoEntry | null>(null);
  const [activeVideo, setActiveVideo] = useState<ActiveVideoState | null>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let cachedOffsets: Array<{ id: string; top: number }> = [];
    let cachedMaxScroll = 0;
    let lastActive = "top";

    const measure = () => {
      const doc = document.documentElement;
      cachedMaxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      cachedOffsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return el ? { id, top: el.offsetTop } : null;
      }).filter((x): x is { id: string; top: number } => x !== null);
    };

    const syncActiveSection = () => {
      rafId = 0;
      const y = window.scrollY;
      let current = SECTION_IDS[0];
      if (cachedMaxScroll > 0 && y >= cachedMaxScroll - 48) {
        current = "channels";
      } else {
        const triggerY = y + Math.min(260, window.innerHeight * 0.34);
        for (const sec of cachedOffsets) {
          if (sec.top <= triggerY) {
            current = sec.id;
          }
        }
      }
      if (current !== lastActive) {
        lastActive = current;
        setActiveSection(current);
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActiveSection);
      }
    };

    const onResize = () => {
      measure();
      scheduleSync();
    };

    measure();
    syncActiveSection();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const triggerSectionJump = useCallback(() => {
    setJumpKey((k) => k + 1);
  }, []);

  const handleRefresh = useCallback(async (silent = false) => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    if (!silent) setIsRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch(`/api/feeds?ts=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const next = (await res.json()) as PortfolioFeedPayload;
      setData(next);
    } catch (err) {
      if (!silent) {
        setRefreshError(err instanceof Error ? err.message : "Sync failed");
      }
    } finally {
      syncingRef.current = false;
      if (!silent) setIsRefreshing(false);
    }
  }, []);

  // Silent background auto-sync every 45s while visible + instant sync on tab return.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void handleRefresh(true);
      }
    }, AUTO_SYNC_MS);

    const onVisibility = () => {
      if (document.hidden) {
        document.documentElement.dataset.docHidden = "true";
      } else {
        delete document.documentElement.dataset.docHidden;
        void handleRefresh(true);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [handleRefresh]);

  const handlePlayVideo = useCallback(
    (videoId: string, title: string) => {
      pauseMusic();
      setActiveBriefing(null);
      setActiveVideo({ id: videoId, title });
    },
    [pauseMusic]
  );

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-(--accent-indigo) focus:px-4 focus:py-2 focus:font-mono-tech focus:text-xs focus:font-bold focus:text-(--accent-indigo-ink)"
      >
        {t.skipToContent}
      </a>

      <LiveWallpaperBg paused={false} cinemaPeek={false} />
      <SmoothScroll />
      <CursorReticle />
      <ScrollProgressBar />
      <SectionJumpSweep triggerKey={jumpKey} />
      <TacticalShutter />

      <div className="relative z-10">
        <TopNav activeSection={activeSection} onSectionJump={triggerSectionJump} />
        <GfxFloatDock activeSection={activeSection} onSectionJump={triggerSectionJump} />

        <main id="main-content">
          <HeroStage repos={data.repos} onSectionJump={triggerSectionJump} />

          <InformationFeed
            entries={data.informationEntries}
            isRefreshing={isRefreshing}
            refreshError={refreshError}
            onRefresh={() => void handleRefresh(false)}
            onSelectEntry={setActiveBriefing}
          />

          <DownloadBay repos={data.repos} />

          <CreativeArchive
            youtubeVideos={data.youtubeVideos}
            socialHighlights={data.socialHighlights}
            wattpadWorks={data.wattpadWorks}
            bloggerPosts={data.bloggerPosts}
            onPlayVideo={handlePlayVideo}
            onOpenBriefing={setActiveBriefing}
          />

          <OperatorDossier />
        </main>

        <ChannelFooter onSectionJump={triggerSectionJump} />
      </div>

      <BriefingDrawer
        entry={activeBriefing}
        onClose={() => setActiveBriefing(null)}
        onPlayVideo={handlePlayVideo}
      />

      <VideoLightbox video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}

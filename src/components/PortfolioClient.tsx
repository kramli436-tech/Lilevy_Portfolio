"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioFeedPayload, UnifiedInfoEntry } from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { TopNav } from "./layout/TopNav";
import { GfxFloatDock } from "./layout/GfxFloatDock";
import { LiveWallpaperBg } from "./motion/LiveWallpaperBg";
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
const AUTO_SYNC_SECONDS = 45;

export function PortfolioClient({ initialData }: PortfolioClientProps) {
  const { t } = useLanguage();
  const { pauseMusic } = useUiAudio();
  const [data, setData] = useState<PortfolioFeedPayload>(initialData);
  const [activeSection, setActiveSection] = useState("top");
  const [jumpKey, setJumpKey] = useState(0);
  const [wallpaperPaused, setWallpaperPaused] = useState(false);
  const [cinemaPeek, setCinemaPeek] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [nextSyncIn, setNextSyncIn] = useState(AUTO_SYNC_SECONDS);
  const [activeBriefing, setActiveBriefing] = useState<UnifiedInfoEntry | null>(null);
  const [activeVideo, setActiveVideo] = useState<ActiveVideoState | null>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const triggerSectionJump = useCallback(() => {
    setCinemaPeek(false);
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
      setNextSyncIn(AUTO_SYNC_SECONDS);
    } catch (err) {
      if (!silent) {
        setRefreshError(err instanceof Error ? err.message : "Sync failed");
      }
    } finally {
      syncingRef.current = false;
      if (!silent) setIsRefreshing(false);
    }
  }, []);

  // Real-time auto-polling every 45s while visible + instant sync on tab return.
  useEffect(() => {
    const tick = window.setInterval(() => {
      if (document.hidden) return;
      setNextSyncIn((prev) => {
        if (prev <= 1) {
          void handleRefresh(true);
          return AUTO_SYNC_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    const onVisibility = () => {
      if (!document.hidden) {
        void handleRefresh(true);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(tick);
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

      <LiveWallpaperBg paused={wallpaperPaused} cinemaPeek={cinemaPeek} />
      <CursorReticle />
      <ScrollProgressBar />
      <SectionJumpSweep triggerKey={jumpKey} />
      <TacticalShutter />

      <div className="relative z-10">
        <TopNav activeSection={activeSection} onSectionJump={triggerSectionJump} />
        <GfxFloatDock activeSection={activeSection} onSectionJump={triggerSectionJump} />

        <main id="main-content">
          <HeroStage
            repos={data.repos}
            syncStatus={data.syncStatus}
            wallpaperPaused={wallpaperPaused}
            cinemaPeek={cinemaPeek}
            onToggleWallpaper={() => setWallpaperPaused((p) => !p)}
            onToggleCinema={() => setCinemaPeek((c) => !c)}
            onSectionJump={triggerSectionJump}
          />

          <InformationFeed
            entries={data.informationEntries}
            syncStatus={data.syncStatus}
            nextSyncIn={nextSyncIn}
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

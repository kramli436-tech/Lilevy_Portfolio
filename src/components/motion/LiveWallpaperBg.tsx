"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useUiAudio } from "@/lib/audio";

interface LiveWallpaperBgProps {
  paused: boolean;
  cinemaPeek: boolean;
}

interface StarMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: string;
}

interface Shockwave {
  radius: number;
  alpha: number;
  speed: number;
}

// Measured pixel-exact Black Hole center & horizon radius in the 16:9 wallpaper frame.
const VIDEO_ASPECT_W = 2560;
const VIDEO_ASPECT_H = 1440;
const BH_NORM_X = 0.4515;
const BH_NORM_Y = 0.5745;
const BH_NORM_RADIUS_H = 0.095;

type VideoTier = "qhd" | "fhd" | "mobile";

interface TierSpec {
  src: string;
  width: number;
  height: number;
}

const VIDEO_TIERS: Record<VideoTier, TierSpec> = {
  qhd: { src: "/media/live-wallpaper-2k-v3.mp4", width: 2560, height: 1440 },
  fhd: { src: "/media/live-wallpaper-fhd-v3.mp4", width: 1920, height: 1080 },
  mobile: { src: "/media/live-wallpaper-mobile-v3.mp4", width: 1280, height: 720 }
};

function detectOptimalTier(): { tier: VideoTier; lowPower: boolean } {
  const width = window.innerWidth;
  const dpr = window.devicePixelRatio || 1;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  const effType = nav.connection?.effectiveType || "4g";
  const slowNet = saveData || effType === "slow-2g" || effType === "2g" || effType === "3g";
  const lowPower = width < 768 || slowNet || cores <= 4 || memory <= 4;

  if (slowNet) {
    return { tier: "mobile", lowPower: true };
  }
  if (width >= 1024) {
    if (cores <= 4 && memory <= 4) {
      return { tier: "fhd", lowPower: true };
    }
    return { tier: "qhd", lowPower: false };
  }
  if (width >= 768) {
    return { tier: "fhd", lowPower: cores <= 4 };
  }
  // High-end modern Android / iOS phones with sharp screens and fast connections get crisp Full HD;
  // standard Android & compact mobile devices get lightweight 720p30 for smooth, cool playback.
  if (dpr >= 2.5 && cores >= 6 && memory >= 6 && effType === "4g") {
    return { tier: "fhd", lowPower: false };
  }
  return { tier: "mobile", lowPower: true };
}

export function LiveWallpaperBg({ paused, cinemaPeek }: LiveWallpaperBgProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const prefersReduced = useReducedMotion();
  const { readSpectrum } = useUiAudio();
  const readSpectrumRef = useRef(readSpectrum);
  readSpectrumRef.current = readSpectrum;

  // Defer stream mount slightly past initial hydration so LCP & TBT stay ultra-fast while
  // the pixel-matched WebP poster displays instantly, then hand off invisibly to the live video.
  const [tierState, setTierState] = useState<{ tier: VideoTier; lowPower: boolean } | null>(null);

  useEffect(() => {
    const sync = () => setTierState(detectOptimalTier());
    const timer = window.setTimeout(sync, 280);
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const activeTier = tierState ? VIDEO_TIERS[tierState.tier] : null;
  const videoSrc = activeTier?.src ?? null;
  const lowPowerRef = useRef(false);
  lowPowerRef.current = tierState?.lowPower ?? false;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;

    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.loop = true;

    if (paused) {
      vid.pause();
      return;
    }

    let lastCheckedTime = -1;
    let frozenTicks = 0;
    let resumeTimer = 0;

    const tryPlay = () => {
      if (pausedRef.current) return;
      vid.muted = true;
      vid.loop = true;
      const promise = vid.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          // Retries automatically on ready, visibility, watchdog, or first gesture.
        });
      }
    };

    const restartFromBeginning = () => {
      if (pausedRef.current) return;
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore seek error while metadata initializes.
      }
      tryPlay();
    };

    tryPlay();

    const onReady = () => tryPlay();
    const onEnded = () => {
      if (vid.ended) restartFromBeginning();
    };

    const onUnexpectedPause = () => {
      if (pausedRef.current || document.hidden) return;
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        if (pausedRef.current || document.hidden) return;
        if (vid.ended) {
          restartFromBeginning();
        } else if (vid.paused) {
          tryPlay();
        }
      }, 220);
    };

    const onVisibilityOrFocus = () => {
      if (!document.hidden && !pausedRef.current) {
        if (vid.ended) {
          restartFromBeginning();
        } else if (vid.paused) {
          tryPlay();
        }
      }
    };

    const onGesture = () => {
      if (!pausedRef.current && vid.paused) {
        tryPlay();
      }
    };

    const watchdog = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      if (vid.ended) {
        restartFromBeginning();
        frozenTicks = 0;
        return;
      }
      if (vid.paused) {
        tryPlay();
        return;
      }
      if (vid.readyState >= 2) {
        if (Math.abs(vid.currentTime - lastCheckedTime) < 0.01) {
          frozenTicks += 1;
          if (frozenTicks >= 3) {
            frozenTicks = 0;
            restartFromBeginning();
          }
        } else {
          frozenTicks = 0;
        }
        lastCheckedTime = vid.currentTime;
      }
    }, 3500);

    vid.addEventListener("loadedmetadata", onReady);
    vid.addEventListener("loadeddata", onReady);
    vid.addEventListener("canplay", onReady);
    vid.addEventListener("ended", onEnded);
    vid.addEventListener("pause", onUnexpectedPause);
    vid.addEventListener("stalled", onReady);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });

    return () => {
      window.clearTimeout(resumeTimer);
      window.clearInterval(watchdog);
      vid.removeEventListener("loadedmetadata", onReady);
      vid.removeEventListener("loadeddata", onReady);
      vid.removeEventListener("canplay", onReady);
      vid.removeEventListener("ended", onEnded);
      vid.removeEventListener("pause", onUnexpectedPause);
      vid.removeEventListener("stalled", onReady);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [paused, videoSrc]);

  // Unified GPU-lightweight canvas: Black-Hole Circular Wave Music Beat Spectrum + subtle starlight motes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || paused || prefersReduced) return;
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;

    let rafId = 0;
    let lastDraw = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let phase = 0;
    let smoothBass = 0;
    let smoothMid = 0;
    let smoothHigh = 0;
    let avgBass = 0.22;
    let lastBeatAt = 0;

    const bins = new Uint8Array(256);
    const shockwaves: Shockwave[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const palette = ["#eef3ff", "#7ec8ff", "#c9b5ff"];
    const moteCount = width < 768 ? 12 : 22;
    const motes: StarMote[] = Array.from({ length: moteCount }, (_, i) => ({
      x: (((i * 197) % 1000) / 1000) * width,
      y: (((i * 353) % 1000) / 1000) * height,
      r: 0.9 + (i % 3) * 0.45,
      vx: -0.36 - (i % 4) * 0.12,
      vy: -0.18 - (i % 3) * 0.07,
      alpha: 0.2 + (i % 4) * 0.1,
      hue: palette[i % palette.length]
    }));

    const drawRibbonWave = (
      cx: number,
      cy: number,
      baseR: number,
      strands: number,
      strandSpread: number,
      harmonics: number,
      rotSpeed: number,
      amp: number,
      binOffset: number,
      binSpan: number,
      strokeRgb: string,
      maxAlpha: number,
      playing: boolean
    ) => {
      const steps = width < 768 ? 64 : 96;
      const twoPi = Math.PI * 2;

      for (let s = 0; s < strands; s += 1) {
        const frac = strands > 1 ? s / (strands - 1) : 0.5;
        const offsetR = (frac - 0.5) * strandSpread;
        const strandPhase = phase * rotSpeed + frac * 1.15;
        const edgeFade = 1 - Math.abs(frac - 0.5) * 1.25;
        const alpha = Math.max(0.06, maxAlpha * edgeFade);

        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const theta = (i / steps) * twoPi;
          // Mirror FFT spectrum symmetrically around the circle for continuous closure.
          const symIdx = i <= steps / 2 ? i : steps - i;
          const binIndex =
            binOffset +
            Math.floor((symIdx / (steps / 2)) * Math.max(1, binSpan - 1));
          const rawFft = playing ? (bins[binIndex] || 0) / 255 : 0;
          const fftVal = playing ? Math.min(1, Math.pow(rawFft * 1.05, 0.92)) : 0;

          const wave1 = Math.sin(theta * harmonics + strandPhase);
          const wave2 = Math.cos(theta * (harmonics + 2) - strandPhase * 0.72) * 0.55;
          const idleRipple = (wave1 + wave2) * (baseR * (playing ? 0.068 : 0.055));
          const beatDisplacement = playing
            ? fftVal * amp * (0.62 + 0.38 * Math.sin(theta * harmonics + strandPhase * 1.45))
            : 0;

          const r = baseR + offsetR + idleRipple + beatDisplacement;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${strokeRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = s === Math.floor(strands / 2) ? (playing ? 1.45 : 1.2) : playing ? 0.8 : 0.7;
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const spec = readSpectrumRef.current(bins);
      const compact = width < 768 || lowPowerRef.current;
      const minInterval = spec.playing ? (compact ? 30 : 16) : compact ? 66 : 50;
      if (now - lastDraw < minInterval) return;
      const dt = Math.min(0.06, (now - lastDraw) / 1000 || 0.033);
      lastDraw = now;

      // Balanced beat envelopes + controlled transient kick punch
      smoothBass += (spec.bass - smoothBass) * (spec.bass > smoothBass ? 0.52 : 0.24);
      smoothMid += (spec.mid - smoothMid) * (spec.mid > smoothMid ? 0.48 : 0.22);
      smoothHigh += (spec.high - smoothHigh) * (spec.high > smoothHigh ? 0.48 : 0.22);
      avgBass += (spec.bass - avgBass) * 0.06;
      const beatPunch = spec.playing ? Math.max(0, spec.bass - avgBass * 1.1) : 0;

      phase += dt * (spec.playing ? 1.55 + smoothMid * 1.7 + beatPunch * 1.8 : 0.68);

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle drifting starlight dust
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < -8) m.x = width + 8;
        if (m.y < -8) m.y = height + 8;
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.hue;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Project exact CSS object-cover + object-position coordinates onto the Black Hole
      const isDesktop = width >= 1024;
      const objPosX = isDesktop ? 0.62 : 0.52;
      const objPosY = isDesktop ? 0.2 : 0.3;
      const scale = Math.max(width / VIDEO_ASPECT_W, height / VIDEO_ASPECT_H);
      const renderedW = VIDEO_ASPECT_W * scale;
      const renderedH = VIDEO_ASPECT_H * scale;
      const offsetX = (width - renderedW) * objPosX;
      const offsetY = (height - renderedH) * objPosY;

      const bhX = offsetX + BH_NORM_X * renderedW;
      const bhY = offsetY + BH_NORM_Y * renderedH;
      const baseR = BH_NORM_RADIUS_H * renderedH;

      // Spawn gravitational beat shockwave on distinct bass kicks
      if (spec.playing && (smoothBass > 0.42 || beatPunch > 0.12) && now - lastBeatAt > 240) {
        lastBeatAt = now;
        shockwaves.push({
          radius: baseR * 1.04,
          alpha: Math.min(0.7, 0.4 + smoothBass * 0.24 + beatPunch * 0.28),
          speed: baseR * (1.35 + beatPunch * 0.9)
        });
      }

      const outerStrands = compact ? 6 : 11;
      const midStrands = compact ? 6 : 11;
      const innerStrands = compact ? 4 : 8;
      const bassExpand = spec.playing
        ? smoothBass * baseR * 0.18 + beatPunch * baseR * 0.2
        : 0;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Controlled radial bass aura tightly framing the event horizon
      const glowR = baseR * (1.38 + smoothBass * 0.38 + beatPunch * 0.22);
      const aura = ctx.createRadialGradient(bhX, bhY, baseR * 0.74, bhX, bhY, glowR);
      aura.addColorStop(0, "rgba(126, 200, 255, 0)");
      aura.addColorStop(
        0.5,
        `rgba(126, 200, 255, ${(0.09 + smoothBass * 0.22 + beatPunch * 0.14).toFixed(3)})`
      );
      aura.addColorStop(
        0.78,
        `rgba(167, 139, 250, ${(0.07 + smoothMid * 0.18).toFixed(3)})`
      );
      aura.addColorStop(1, "rgba(126, 200, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(bhX, bhY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Compact radial FFT beat ticks around the event horizon when music plays
      if (spec.playing) {
        const rayCount = compact ? 32 : 56;
        const twoPi = Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i < rayCount; i += 1) {
          const theta = (i / rayCount) * twoPi + phase * 0.18;
          const sym = i <= rayCount / 2 ? i : rayCount - i;
          const binIdx = 2 + Math.floor((sym / (rayCount / 2)) * 68);
          const raw = (bins[binIdx] || 0) / 255;
          const boosted = Math.min(1, Math.pow(raw * 1.08, 0.92));
          const innerR = baseR * 0.97 + bassExpand * 0.4;
          const outerR = innerR + baseR * (0.04 + boosted * 0.28 + beatPunch * 0.14);
          const cos = Math.cos(theta);
          const sin = Math.sin(theta);
          ctx.moveTo(bhX + cos * innerR, bhY + sin * innerR);
          ctx.lineTo(bhX + cos * outerR, bhY + sin * outerR);
        }
        ctx.strokeStyle = `rgba(148, 214, 255, ${(0.16 + smoothMid * 0.24).toFixed(3)})`;
        ctx.lineWidth = compact ? 1.05 : 1.25;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Ribbon 1: Outer Singularity Violet-Lavender (Bass + Kick)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 1.12 + bassExpand,
        outerStrands,
        baseR * (0.24 + smoothBass * 0.22 + beatPunch * 0.16),
        4,
        0.85,
        baseR * 0.48,
        1,
        24,
        "192, 132, 252",
        spec.playing ? 0.72 : 0.28,
        spec.playing
      );

      // Ribbon 2: Primary Event-Horizon Starlight Cyan (Mid + Vocals)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 1.03 + bassExpand * 0.75,
        midStrands,
        baseR * (0.2 + smoothMid * 0.2 + beatPunch * 0.12),
        5,
        -1.12,
        baseR * 0.44,
        12,
        42,
        "126, 200, 255",
        spec.playing ? 0.78 : 0.32,
        spec.playing
      );

      // Ribbon 3: Inner Accretion Silver-White Crest (High Shimmer + Snare)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 0.96 + bassExpand * 0.45,
        innerStrands,
        baseR * (0.12 + smoothHigh * 0.14),
        7,
        1.5,
        baseR * 0.28,
        44,
        64,
        "240, 246, 255",
        spec.playing ? 0.64 : 0.22,
        spec.playing
      );

      // Expanding beat shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += sw.speed * dt;
        sw.alpha -= dt * 1.2;
        if (sw.alpha <= 0.01) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(bhX, bhY, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(126, 200, 255, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }

      ctx.restore();
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        lastDraw = 0;
        startLoop();
      }
    };

    startLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
    };
  }, [paused, prefersReduced]);

  return (
    <div
      aria-hidden="true"
      style={{ contain: "strict" }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060814]"
    >
      <picture className="absolute inset-0 z-0 h-full w-full">
        <source
          media="(max-width: 767px)"
          srcSet="/media/live-wallpaper-poster-mobile-v3.webp"
          type="image/webp"
        />
        <img
          src="/media/live-wallpaper-poster-2k-v3.webp"
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[52%_30%] lg:object-[62%_20%]"
        />
      </picture>

      {activeTier && (
        <video
          ref={videoRef}
          key={activeTier.src}
          src={activeTier.src}
          width={activeTier.width}
          height={activeTier.height}
          autoPlay={!paused}
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="metadata"
          style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
          className="relative z-10 h-full w-full will-change-transform object-cover object-[52%_30%] lg:object-[62%_20%]"
        />
      )}

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 z-20 h-full w-full transition-opacity duration-500 ${
          cinemaPeek ? "opacity-95" : "opacity-90"
        }`}
      />
    </div>
  );
}

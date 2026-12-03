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

// Measured pixel-exact Black Hole center & horizon radius in the 16:9 live wallpaper frame.
const VIDEO_ASPECT_W = 1280;
const VIDEO_ASPECT_H = 720;
const BH_NORM_X = 0.4515;
const BH_NORM_Y = 0.5745;
const BH_NORM_RADIUS_H = 0.095;

export function LiveWallpaperBg({ paused, cinemaPeek }: LiveWallpaperBgProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const prefersReduced = useReducedMotion();
  const { readSpectrum } = useUiAudio();
  const readSpectrumRef = useRef(readSpectrum);
  readSpectrumRef.current = readSpectrum;

  // Serve lightweight 540p24 stream on Android/mobile and crisp 720p30 stream on desktop.
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const videoSrc = isMobileViewport
    ? "/media/live-wallpaper-mobile.mp4"
    : "/media/live-wallpaper-720p30.mp4";

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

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
    const onEnded = () => restartFromBeginning();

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
      }, 150);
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
          if (frozenTicks >= 2) {
            frozenTicks = 0;
            restartFromBeginning();
          }
        } else {
          frozenTicks = 0;
        }
        lastCheckedTime = vid.currentTime;
      }
    }, 2500);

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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastDraw = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let phase = 0;
    let smoothBass = 0;
    let smoothMid = 0;
    let smoothHigh = 0;
    let lastBeatAt = 0;

    const bins = new Uint8Array(128);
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
          const fftVal = playing ? (bins[binIndex] || 0) / 255 : 0;

          const wave1 = Math.sin(theta * harmonics + strandPhase);
          const wave2 = Math.cos(theta * (harmonics + 2) - strandPhase * 0.72) * 0.55;
          const idleRipple = (wave1 + wave2) * (baseR * 0.065);
          const beatDisplacement = playing
            ? fftVal * amp * (0.62 + 0.38 * Math.sin(theta * harmonics + strandPhase * 1.4))
            : 0;

          const r = baseR + offsetR + idleRipple + beatDisplacement;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${strokeRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = s === Math.floor(strands / 2) ? 1.35 : 0.75;
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const spec = readSpectrumRef.current(bins);
      const minInterval = spec.playing ? 32 : 42;
      if (now - lastDraw < minInterval) return;
      const dt = Math.min(0.06, (now - lastDraw) / 1000 || 0.033);
      lastDraw = now;

      smoothBass += (spec.bass - smoothBass) * 0.32;
      smoothMid += (spec.mid - smoothMid) * 0.28;
      smoothHigh += (spec.high - smoothHigh) * 0.28;
      phase += dt * (spec.playing ? 1.55 + smoothMid * 1.8 : 0.7);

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

      // Spawn gravitational beat shockwave on bass kicks
      if (spec.playing && smoothBass > 0.44 && now - lastBeatAt > 260) {
        lastBeatAt = now;
        shockwaves.push({
          radius: baseR * 1.08,
          alpha: 0.48 + smoothBass * 0.3,
          speed: baseR * 1.55
        });
      }

      const compact = width < 768;
      const outerStrands = compact ? 7 : 12;
      const midStrands = compact ? 7 : 12;
      const innerStrands = compact ? 5 : 8;
      const bassExpand = spec.playing ? smoothBass * baseR * 0.22 : 0;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Soft radial bass aura around event horizon
      const glowR = baseR * (1.55 + smoothBass * 0.5);
      const aura = ctx.createRadialGradient(bhX, bhY, baseR * 0.72, bhX, bhY, glowR);
      aura.addColorStop(0, "rgba(126, 200, 255, 0)");
      aura.addColorStop(
        0.52,
        `rgba(126, 200, 255, ${(0.1 + smoothBass * 0.24).toFixed(3)})`
      );
      aura.addColorStop(
        0.78,
        `rgba(167, 139, 250, ${(0.08 + smoothMid * 0.2).toFixed(3)})`
      );
      aura.addColorStop(1, "rgba(126, 200, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(bhX, bhY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Ribbon 1: Outer Singularity Violet-Lavender (Bass + Lower Mid)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 1.2 + bassExpand,
        outerStrands,
        baseR * (0.34 + smoothBass * 0.28),
        4,
        0.8,
        baseR * 0.56,
        1,
        14,
        "192, 132, 252",
        spec.playing ? 0.72 : 0.3,
        spec.playing
      );

      // Ribbon 2: Primary Event-Horizon Starlight Cyan (Mid + Vocals)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 1.07 + bassExpand * 0.8,
        midStrands,
        baseR * (0.28 + smoothMid * 0.26),
        5,
        -1.1,
        baseR * 0.52,
        8,
        24,
        "126, 200, 255",
        spec.playing ? 0.78 : 0.34,
        spec.playing
      );

      // Ribbon 3: Inner Accretion Silver-White Crest (High Shimmer)
      drawRibbonWave(
        bhX,
        bhY,
        baseR * 0.98 + bassExpand * 0.5,
        innerStrands,
        baseR * (0.16 + smoothHigh * 0.18),
        7,
        1.5,
        baseR * 0.34,
        26,
        34,
        "240, 246, 255",
        spec.playing ? 0.65 : 0.24,
        spec.playing
      );

      // Expanding beat shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += sw.speed * dt;
        sw.alpha -= dt * 0.95;
        if (sw.alpha <= 0.01) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(bhX, bhY, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(126, 200, 255, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("resize", resize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [paused, prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060814]"
    >
      <img
        src="/media/live-wallpaper-poster-720p.jpg"
        alt=""
        width={1280}
        height={720}
        fetchPriority="high"
        className="absolute inset-0 z-0 h-full w-full object-cover object-[52%_30%] lg:object-[62%_20%]"
      />

      <video
        ref={videoRef}
        key={videoSrc}
        src={videoSrc}
        poster="/media/live-wallpaper-poster-720p.jpg"
        width={isMobileViewport ? 960 : 1280}
        height={isMobileViewport ? 540 : 720}
        autoPlay={!paused}
        loop
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
        className="relative z-10 h-full w-full will-change-transform object-cover object-[52%_30%] lg:object-[62%_20%]"
      />

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 z-20 h-full w-full transition-opacity duration-500 ${
          cinemaPeek ? "opacity-95" : "opacity-90"
        }`}
      />
    </div>
  );
}

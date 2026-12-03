"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";

type SoundKind = "click" | "switch" | "confirm" | "close";

export interface SpectrumSnapshot {
  playing: boolean;
  bass: number;
  mid: number;
  high: number;
  energy: number;
}

interface AudioContextValue {
  enabled: boolean;
  volume: number;
  setVolume: (val: number) => void;
  toggleAudio: () => void;
  pauseMusic: () => void;
  play: (kind?: SoundKind) => void;
  readSpectrum: (binsOut: Uint8Array) => SpectrumSnapshot;
}

const AudioUiContext = createContext<AudioContextValue | null>(null);
const BGM_SRC = "/media/astral-bgm.mp3";

export function AudioProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.72);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const enabledRef = useRef(false);
  const volumeRef = useRef(0.72);

  enabledRef.current = enabled;
  volumeRef.current = volume;

  const ensureAudioGraph = useCallback(() => {
    if (typeof window === "undefined") return null;

    if (!audioElRef.current) {
      const el = new Audio(BGM_SRC);
      el.loop = true;
      el.preload = "metadata";
      el.crossOrigin = "anonymous";
      el.volume = 1;
      el.addEventListener("pause", () => {
        if (!el.ended) setEnabled(false);
      });
      el.addEventListener("play", () => {
        setEnabled(true);
      });
      audioElRef.current = el;
    }

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (AudioCtor && !ctxRef.current) {
      ctxRef.current = new AudioCtor();
    }

    const ctx = ctxRef.current;
    const el = audioElRef.current;

    if (ctx && el && !sourceConnectedRef.current) {
      try {
        const src = ctx.createMediaElementSource(el);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        const gain = ctx.createGain();
        gain.gain.value = volumeRef.current;

        src.connect(analyser);
        analyser.connect(gain);
        gain.connect(ctx.destination);

        analyserRef.current = analyser;
        gainRef.current = gain;
        sourceConnectedRef.current = true;
      } catch {
        // Fallback to direct HTMLAudio volume control if Web Audio graph is unavailable.
        el.volume = volumeRef.current;
      }
    }

    return { el, ctx };
  }, []);

  useEffect(() => {
    return () => {
      const el = audioElRef.current;
      if (el) {
        el.pause();
        el.src = "";
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const synthesizeTap = useCallback((kind: SoundKind, level: number) => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== "running" || level <= 0.02) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const profiles: Record<SoundKind, { f1: number; f2: number; dur: number }> = {
      click: { f1: 920, f2: 1260, dur: 0.045 },
      switch: { f1: 720, f2: 1080, dur: 0.05 },
      confirm: { f1: 860, f2: 1420, dur: 0.065 },
      close: { f1: 620, f2: 410, dur: 0.05 }
    };
    const p = profiles[kind];
    osc.type = "sine";
    osc.frequency.setValueAtTime(p.f1, now);
    osc.frequency.exponentialRampToValueAtTime(p.f2, now + p.dur);

    const peak = Math.max(0.001, 0.022 * level);
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.01);
  }, []);

  const startMusic = useCallback(
    async (targetVol: number) => {
      const graph = ensureAudioGraph();
      if (!graph) return;
      const { el, ctx } = graph;
      if (ctx && ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }
      if (gainRef.current && ctx) {
        gainRef.current.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.04);
      } else {
        el.volume = targetVol;
      }
      try {
        await el.play();
        setEnabled(true);
      } catch {
        setEnabled(false);
      }
    },
    [ensureAudioGraph]
  );

  const pauseMusic = useCallback(() => {
    const el = audioElRef.current;
    if (el && !el.paused) {
      el.pause();
    }
    setEnabled(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (enabledRef.current) {
      pauseMusic();
      return;
    }
    const nextVol = volumeRef.current > 0.02 ? volumeRef.current : 0.72;
    if (volumeRef.current <= 0.02) setVolumeState(nextVol);
    void startMusic(nextVol);
  }, [pauseMusic, startMusic]);

  const setVolume = useCallback(
    (val: number) => {
      const clamped = Math.max(0, Math.min(1, val));
      setVolumeState(clamped);
      volumeRef.current = clamped;

      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(clamped, ctxRef.current.currentTime, 0.03);
      } else if (audioElRef.current) {
        audioElRef.current.volume = clamped;
      }

      if (clamped > 0.01 && !enabledRef.current) {
        void startMusic(clamped);
      } else if (clamped <= 0.01 && enabledRef.current) {
        pauseMusic();
      }
    },
    [pauseMusic, startMusic]
  );

  const play = useCallback(
    (kind: SoundKind = "click") => {
      if (!enabledRef.current) return;
      synthesizeTap(kind, volumeRef.current);
    },
    [synthesizeTap]
  );

  const readSpectrum = useCallback((binsOut: Uint8Array): SpectrumSnapshot => {
    const analyser = analyserRef.current;
    const playing = Boolean(enabledRef.current && audioElRef.current && !audioElRef.current.paused);
    if (!playing || !analyser) {
      binsOut.fill(0);
      return { playing: false, bass: 0, mid: 0, high: 0, energy: 0 };
    }

    analyser.getByteFrequencyData(binsOut as Uint8Array<ArrayBuffer>);

    // Compute normalized band energies (44.1kHz / 256 FFT ~= 172 Hz per bin).
    let bassSum = 0;
    for (let i = 0; i < 6; i += 1) bassSum += binsOut[i] || 0;
    let midSum = 0;
    for (let i = 6; i < 28; i += 1) midSum += binsOut[i] || 0;
    let highSum = 0;
    for (let i = 28; i < 64; i += 1) highSum += binsOut[i] || 0;

    const bass = bassSum / (6 * 255);
    const mid = midSum / (22 * 255);
    const high = highSum / (36 * 255);
    const energy = bass * 0.5 + mid * 0.35 + high * 0.15;

    return { playing: true, bass, mid, high, energy };
  }, []);

  return (
    <AudioUiContext.Provider
      value={{
        enabled,
        volume,
        setVolume,
        toggleAudio,
        pauseMusic,
        play,
        readSpectrum
      }}
    >
      {children}
    </AudioUiContext.Provider>
  );
}

export function useUiAudio(): AudioContextValue {
  const ctx = useContext(AudioUiContext);
  if (!ctx) {
    throw new Error("useUiAudio must be used within AudioProvider");
  }
  return ctx;
}

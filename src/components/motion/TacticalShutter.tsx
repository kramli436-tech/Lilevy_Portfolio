"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/i18n/LanguageContext";

const SESSION_KEY = "lilevy-astral-intro-v3";

export function TacticalShutter() {
  const prefersReduced = useReducedMotion();
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ clipPath: "circle(150% at 50% 50%)", opacity: 1 }}
          exit={{ clipPath: "circle(0% at 58% 36%)", opacity: 0.98 }}
          transition={{ duration: 0.36, ease: [0.55, 0, 0.1, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060814] text-[#eef3ff]"
          role="status"
          aria-live="polite"
        >
          <div className="relative flex flex-col items-center gap-5 px-6 text-center">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="orbital-spin h-full w-full text-[#7ec8ff]"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="1" strokeDasharray="6 6" />
                <circle cx="60" cy="60" r="40" stroke="#c9b5ff" strokeWidth="1.5" />
                <polygon points="60,12 102,60 60,108 18,60" stroke="#eef3ff" strokeWidth="1" />
              </svg>
              <span className="font-editorial absolute text-2xl font-bold italic text-[#eef3ff]">
                L
              </span>
            </div>

            <div className="space-y-1">
              <p className="font-display text-2xl font-bold tracking-[0.14em] text-[#eef3ff]">
                LILEVY STUDIO
              </p>
              <p className="font-mono-tech text-xs tracking-[0.2em] text-[#a9b7da]">
                {t.shutter.initializing}
              </p>
            </div>

            <div className="h-0.75 w-48 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.64, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left bg-[#7ec8ff]"
              />
            </div>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="font-mono-tech mt-1 min-h-11 rounded-xl border border-[#6475a6] bg-[#0f152e] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-[#eef3ff] hover:border-[#7ec8ff]"
            >
              {t.shutter.skip}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect } from "react";
import { useReducedMotion } from "motion/react";

function findScrollableAncestor(target: EventTarget | null, deltaY: number): HTMLElement | null {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 2;
    if (isScrollable) {
      const canScrollDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && el.scrollTop > 1;
      if (canScrollDown || canScrollUp) return el;
    }
    el = el.parentElement;
  }
  return null;
}

/**
 * Frame-rate-independent inertia smooth scroll for desktop mouse/trackpad pointers.
 * Preserves native OS touch physics on Android/iOS and respects prefers-reduced-motion.
 */
export function SmoothScroll() {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement;
    root.dataset.smoothScroll = "active";

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let lastTime = 0;
    let maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
    let lastProgrammaticScroll = -1;

    const updateBounds = () => {
      maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
      targetY = Math.min(maxScroll, Math.max(0, targetY));
    };

    const clampTarget = (val: number) => Math.min(maxScroll, Math.max(0, val));

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      // Exponential critically-damped glide independent of 60/120/144Hz refresh rate
      const factor = 1 - Math.exp(-8.8 * dt);
      const diff = targetY - currentY;

      if (Math.abs(diff) < 0.35) {
        currentY = targetY;
        lastProgrammaticScroll = Math.round(currentY);
        window.scrollTo(0, currentY);
        rafId = 0;
        lastTime = 0;
        return;
      }

      currentY += diff * factor;
      lastProgrammaticScroll = Math.round(currentY);
      window.scrollTo(0, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (findScrollableAncestor(e.target, e.deltaY)) return;

      e.preventDefault();
      updateBounds();

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 34;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

      // Subtle velocity feel without excessive travel on high-DPI wheels
      const clampedDelta = Math.max(-420, Math.min(420, delta * 1.05));
      if (!rafId) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = clampTarget(targetY + clampedDelta);
      kick();
    };

    // Sync immediately when user drags scrollbar, presses keyboard keys, or navigates programmatically
    const onNativeScroll = () => {
      const actual = Math.round(window.scrollY);
      if (lastProgrammaticScroll >= 0 && Math.abs(actual - lastProgrammaticScroll) <= 2) {
        return;
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastProgrammaticScroll = -1;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Glide smoothly on in-page #anchor links
    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!(target instanceof HTMLAnchorElement)) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector(hash);
      if (!(dest instanceof HTMLElement)) return;

      e.preventDefault();
      updateBounds();
      const offsetTop = hash === "#top" ? 0 : dest.getBoundingClientRect().top + window.scrollY - 82;
      currentY = window.scrollY;
      targetY = clampTarget(offsetTop);
      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }
      kick();
    };

    const ro = new ResizeObserver(updateBounds);
    ro.observe(document.body);

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", updateBounds, { passive: true });
    document.addEventListener("click", onAnchorClick);

    return () => {
      delete root.dataset.smoothScroll;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", updateBounds);
      document.removeEventListener("click", onAnchorClick);
    };
  }, [prefersReduced]);

  return null;
}

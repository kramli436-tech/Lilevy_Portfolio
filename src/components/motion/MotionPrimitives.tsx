"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring
} from "motion/react";

export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #7ec8ff 0%, #c9b5ff 55%, #eef3ff 100%)"
      }}
      className="fixed top-0 right-0 left-0 z-50 h-0.75 origin-left"
    />
  );
}

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function RevealBlock({
  children,
  className = "",
  delay = 0
}: RevealBlockProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.56,
        delay,
        ease: [0.16, 1, 0.3, 1]
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export function TiltCard({ children, className = "" }: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true
    });
  };

  const onPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={!prefersReduced && tilt.active ? { perspective: "1100px" } : undefined}
      className={className}
    >
      <div
        style={
          !prefersReduced && tilt.active
            ? {
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                transition: "transform 90ms ease-out"
              }
            : undefined
        }
        className="relative h-full w-full"
      >
        {children}
        {!prefersReduced && tilt.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(126,200,255,0.16), transparent 65%)`
            }}
          />
        )}
      </div>
    </div>
  );
}

export function MagneticWrap({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setOffset({ x, y });
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: prefersReduced
          ? undefined
          : `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)"
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function CursorReticle() {
  const prefersReduced = useReducedMotion();
  const dotWrapRef = useRef<HTMLDivElement | null>(null);
  const ringWrapRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let initialized = false;
    let rafId = 0;

    const loop = () => {
      const dx = tx - rx;
      const dy = ty - ry;
      rx += dx * 0.34;
      ry += dy * 0.34;
      if (ringWrapRef.current) {
        ringWrapRef.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      }
      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        rx = tx;
        ry = ty;
        if (ringWrapRef.current) {
          ringWrapRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        }
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const kickLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!initialized) {
        rx = tx;
        ry = ty;
        initialized = true;
      }
      // Exact 1:1 zero-lag position for the center pinpoint; inner element handles centering.
      if (dotWrapRef.current) {
        dotWrapRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
      kickLoop();
      setVisible(true);
      const target = e.target;
      setInteractive(
        Boolean(
          target instanceof Element &&
            target.closest("a, button, select, input, [role='tab'], [role='button']")
        )
      );
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 480);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <>
      {/* Exact 1:1 center precision dot */}
      <div
        ref={dotWrapRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden transition-opacity duration-150 xl:block ${
          visible ? "opacity-95" : "opacity-0"
        }`}
      >
        <div
          className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150 ${
            interactive ? "bg-[#7ec8ff]" : "bg-[#eef3ff]"
          }`}
        />
      </div>

      {/* Smooth centered outer orbital ring (separate wrapper avoids transform scale drift) */}
      <div
        ref={ringWrapRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden transition-opacity duration-150 xl:block ${
          visible ? "opacity-90" : "opacity-0"
        }`}
      >
        <div className="-translate-x-1/2 -translate-y-1/2">
          <div
            className={`relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ${
              interactive
                ? "scale-125 rotate-45 border-[#7ec8ff] bg-[#7ec8ff]/10"
                : "scale-100 rotate-0 border-[#c9b5ff]/65"
            }`}
          >
            <span className="absolute -top-1 h-1.5 w-px bg-[#7ec8ff]" />
            <span className="absolute -bottom-1 h-1.5 w-px bg-[#7ec8ff]" />
            <span className="absolute -left-1 h-px w-1.5 bg-[#7ec8ff]" />
            <span className="absolute -right-1 h-px w-1.5 bg-[#7ec8ff]" />
          </div>
        </div>
      </div>

      {/* Expanding astral click ripple */}
      {ripples.map((r) => (
        <motion.div
          key={r.id}
          aria-hidden="true"
          initial={{ scale: 0.3, opacity: 0.75 }}
          animate={{ scale: 2.3, opacity: 0 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          style={{ left: r.x, top: r.y }}
          className="pointer-events-none fixed z-50 hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7ec8ff] xl:block"
        />
      ))}
    </>
  );
}

export function SectionJumpSweep({ triggerKey }: { triggerKey: number }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || triggerKey === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={triggerKey}
        aria-hidden="true"
        initial={{ x: "-110%", opacity: 0.9 }}
        animate={{ x: "110%", opacity: 0 }}
        transition={{ duration: 0.44, ease: [0.55, 0, 0.1, 1] }}
        className="pointer-events-none fixed inset-y-0 left-0 z-50 w-1/2 -skew-x-12"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(126,200,255,0.22) 45%, rgba(201,181,255,0.28) 70%, transparent 100%)"
        }}
      />
    </AnimatePresence>
  );
}

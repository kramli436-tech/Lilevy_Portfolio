"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

interface KineticSplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function KineticSplitText({
  text,
  className = "",
  delay = 0,
  immediate = false
}: KineticSplitTextProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: "some" });
  const shouldShow = immediate || inView;
  const words = text.split(" ");

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <Fragment key={`${idx}-${word}`}>
          <span className="inline-block overflow-hidden align-bottom py-[0.08em] my-[-0.08em]">
            <motion.span
              className="inline-block"
              initial={{ y: "100%", opacity: 0 }}
              animate={shouldShow ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
              transition={{
                duration: 0.52,
                delay: delay + idx * 0.05,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}

interface CipherDecodeTextProps {
  text: string;
  className?: string;
}

const GLYPHS = "01/+-#AXZ";

export function CipherDecodeText({ text, className = "" }: CipherDecodeTextProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    if (prefersReduced || !inView) return;
    let frame = 0;
    const totalFrames = Math.min(18, Math.max(10, text.length));
    const timer = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split("")
        .map((ch, i) => {
          if (ch === " " || i < revealed) return ch;
          return GLYPHS[(frame + i * 3) % GLYPHS.length];
        })
        .join("");
      setDisplay(next);
      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setDisplay(text);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [inView, prefersReduced, text]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

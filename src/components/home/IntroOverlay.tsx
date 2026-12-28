"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

const DURATION_MS = 1000;

type IntroOverlayProps = { name: string; onDone: () => void };

/** One-second boot intro: the name types in. Ends by itself, on Skip, or on Escape. */
export function IntroOverlay({ name, onDone }: IntroOverlayProps) {
  const skipRef = useRef<HTMLButtonElement>(null);

  // Take keyboard focus while the intro covers the page.
  useEffect(() => {
    skipRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(onDone, DURATION_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onDone]);

  const letters = Array.from(name);
  const step = 0.6 / letters.length;

  return (
    <div
      data-testid="intro-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Intro"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-void"
    >
      <p className="font-mono text-xs uppercase tracking-hud text-accent">
        Initialising
      </p>
      <p
        className="font-display text-4xl font-bold uppercase tracking-tight text-ink md:text-6xl"
        aria-label={name}
      >
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            className="chrome-text"
            aria-hidden="true"
            initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: i * step, duration: 0.25 }}
          >
            {ch === " " ? "\u00a0" : ch}
          </motion.span>
        ))}
        <span className="ml-1 inline-block h-[0.9em] w-[0.08em] animate-pulse bg-accent align-middle" aria-hidden="true" />
      </p>
      <button
        ref={skipRef}
        type="button"
        onClick={onDone}
        className="absolute bottom-8 right-8 font-mono text-xs uppercase tracking-hud text-ink-muted transition-colors duration-fast hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        Skip intro
      </button>
    </div>
  );
}

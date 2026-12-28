"use client";

import React from "react";
import { motion } from "framer-motion";
import { useMotionTier } from "@/hooks/useMotionTier";
import type { TimelineEntry } from "@/content/site";

/** What Sumit has built and learned, top to bottom along a glowing line. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const { tier } = useMotionTier();
  const isStatic = tier === "static";

  return (
    <ol aria-label="Timeline" className="relative flex flex-col gap-10 border-l border-line pl-8">
      <span
        className="absolute -left-px top-0 h-full w-px bg-gradient-to-b from-accent via-pulse to-transparent shadow-glow"
        aria-hidden="true"
      />
      {entries.map((entry, i) => (
        <motion.li
          key={entry.title}
          className="relative"
          initial={isStatic ? false : { opacity: 0, x: -16 }}
          whileInView={isStatic ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <span
            className="absolute -left-8 top-1.5 h-3 w-3 -translate-x-1/2 rounded-full border border-pulse chrome-metal shadow-glow"
            aria-hidden="true"
          />
          <p className="font-mono text-xs uppercase tracking-hud text-accent">
            {entry.period}
          </p>
          <h2 className="mt-2 font-display text-xl font-bold uppercase tracking-tight text-ink">{entry.title}</h2>
          <p className="mt-1 max-w-prose text-ink-muted">{entry.body}</p>
        </motion.li>
      ))}
    </ol>
  );
}

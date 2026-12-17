"use client";

import React, { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "@astryxdesign/core/Button";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useIntroOnce } from "@/hooks/useIntroOnce";
import { PROFILE } from "@/content/site";
import { IntroOverlay } from "./IntroOverlay";
import { SphereBoundary } from "./SphereBoundary";

const ParticleSphere = dynamic(() => import("./ParticleSphere"), { ssr: false });

/** Shown when there is no WebGL, motion is reduced, or before the tier is known. */
function FallbackOrb() {
  return (
    <div data-testid="hero-fallback" className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="aspect-square w-[min(70vw,34rem)] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--c-signal),var(--c-pulse)_45%,transparent_70%)] opacity-40 blur-2xl" />
    </div>
  );
}

export function Hero() {
  const { tier, isReady } = useMotionTier();
  const { isShowing, dismiss } = useIntroOnce(tier, isReady);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasShowing = useRef(false);

  useEffect(() => {
    if (isShowing) wasShowing.current = true;
    else if (wasShowing.current) headingRef.current?.focus();
  }, [isShowing]);

  const endIntro = useCallback(() => dismiss(), [dismiss]);
  const hasSphere = isReady && tier !== "static";

  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-svh items-center overflow-hidden"
    >
      {isShowing && <IntroOverlay name={PROFILE.name} onDone={endIntro} />}

      {/* Backdrop: faint grid, then the sphere (or its fallback), then a vignette. */}
      <div className="pointer-events-none absolute inset-0 hud-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="absolute inset-0 md:left-1/2">
        {hasSphere ? (
          <SphereBoundary fallback={<FallbackOrb />}>
            <ParticleSphere tier={tier} />
          </SphereBoundary>
        ) : (
          <FallbackOrb />
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" aria-hidden="true" />

      <div className="section-container relative z-10 flex flex-col items-start gap-6 pt-24">
        <p className="font-mono text-xs uppercase tracking-hud text-signal">
          {"// "}
          {PROFILE.role}
        </p>
        <h1
          id="hero-title"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-5xl font-semibold tracking-tight text-ink outline-none sm:text-7xl lg:text-8xl"
        >
          {PROFILE.name}
        </h1>
        <p className="max-w-xl text-lg text-ink-muted md:text-xl">{PROFILE.tagline}</p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button href="#projects" variant="primary" size="lg" label="View projects" />
          <Button href="/contact" variant="secondary" size="lg" label="Hire me" />
        </div>
      </div>

      <p className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 font-mono text-xs uppercase tracking-hud text-ink-muted sm:block" aria-hidden="true">
        Scroll
      </p>
    </section>
  );
}

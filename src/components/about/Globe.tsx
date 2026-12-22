"use client";

import React, { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useColorMode } from "@/hooks/useColorMode";
import { tokenRgb } from "@/lib/tokens";
import { webglSupport } from "@/lib/webgl";

const SIZE = 480;
// New Delhi: where Sumit is based.
const HOME: [number, number] = [28.6139, 77.209];

/** A dotted globe marking India. Spins slowly unless motion is static. */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { tier } = useMotionTier();
  const isMoving = tier !== "static";
  const { mode } = useColorMode();
  // Without WebGL (or if cobe fails to start) show a still disc instead of crashing the page.
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!webglSupport().webgl1) {
      setHasFailed(true);
      return;
    }
    // Draw at the size the canvas is actually shown at (×2 for sharpness).
    let width = canvas.offsetWidth;
    const onResize = () => {
      width = canvas.offsetWidth;
    };
    window.addEventListener("resize", onResize);
    // Start facing India (cobe's location-to-angle formula).
    let phi = Math.PI - ((HOME[1] * Math.PI) / 180 - Math.PI / 2);
    let globe: ReturnType<typeof createGlobe>;
    // Dark when its surroundings are: the page in dark mode, or a black card in light mode.
    const [vr, vg, vb] = tokenRgb("--c-void", [0, 0, 0], canvas);
    const isDark = 0.2126 * vr + 0.7152 * vg + 0.0722 * vb < 0.5;
    try {
      globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi,
      theta: 0.3,
      dark: isDark ? 1 : 0,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: isDark ? 4 : 6,
      baseColor: isDark ? [0.25, 0.27, 0.33] : [1, 1, 1],
      markerColor: tokenRgb("--c-signal", [1, 1, 1], canvas),
      glowColor: isDark ? tokenRgb("--c-pulse", [0.45, 0.45, 0.45], canvas) : [0.9, 0.9, 0.9],
      markers: [{ location: HOME, size: 0.08 }],
      onRender: (state) => {
        state.phi = phi;
        state.width = width * 2;
        state.height = width * 2;
        if (isMoving) phi += 0.003;
      },
    });
    } catch {
      window.removeEventListener("resize", onResize);
      setHasFailed(true);
      return;
    }
    // Stop drawing while the globe is off screen; it costs a WebGL frame every refresh.
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => globe.toggle(entry.isIntersecting));
    io?.observe(canvas);
    return () => {
      io?.disconnect();
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [isMoving, mode]);

  if (hasFailed) {
    return (
      <div
        data-testid="globe-fallback"
        aria-hidden="true"
        className={`aspect-square w-full max-w-[30rem] rounded-full border border-line bg-surface shadow-glow-pulse ${className ?? ""}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", maxWidth: SIZE, aspectRatio: "1" }}
    />
  );
}

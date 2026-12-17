"use client";

import React, { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { useMotionTier } from "@/hooks/useMotionTier";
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
    try {
      globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi,
      theta: 0.3,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 4,
      baseColor: [0.25, 0.27, 0.33],
      markerColor: tokenRgb("--c-signal", [0.13, 0.83, 0.93]),
      glowColor: tokenRgb("--c-pulse", [0.55, 0.36, 0.96]),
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
    return () => {
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [isMoving]);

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

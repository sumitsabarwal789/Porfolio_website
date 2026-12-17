"use client";

import React, { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useMotionTier } from "@/hooks/useMotionTier";
import { tokenRgb } from "@/lib/tokens";

const SIZE = 480;
// New Delhi: where Sumit is based.
const HOME: [number, number] = [28.6139, 77.209];

/** A dotted globe marking India. Spins slowly unless motion is static. */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { tier } = useMotionTier();
  const isMoving = tier !== "static";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Draw at the size the canvas is actually shown at (×2 for sharpness).
    let width = canvas.offsetWidth;
    const onResize = () => {
      width = canvas.offsetWidth;
    };
    window.addEventListener("resize", onResize);
    // Start facing India (cobe's location-to-angle formula).
    let phi = Math.PI - ((HOME[1] * Math.PI) / 180 - Math.PI / 2);
    const globe = createGlobe(canvas, {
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
    return () => {
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [isMoving]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", maxWidth: SIZE, aspectRatio: "1" }}
    />
  );
}

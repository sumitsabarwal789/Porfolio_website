"use client";

import { useEffect, useState } from "react";

export type MotionTier = "full" | "lite" | "static";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const SMALL_SCREEN = "(max-width: 767px)";

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function detectTier(isWebGL: boolean): MotionTier {
  if (window.matchMedia(REDUCED_MOTION).matches || !isWebGL) return "static";
  const cores = navigator.hardwareConcurrency ?? 8;
  if (window.matchMedia(SMALL_SCREEN).matches || cores <= 4) return "lite";
  return "full";
}

/**
 * How much motion this device should get. The first render (and the server
 * render) is always `static` and not ready, so markup never depends on the browser.
 */
export function useMotionTier(): { tier: MotionTier; isReady: boolean } {
  const [state, setState] = useState<{ tier: MotionTier; isReady: boolean }>({
    tier: "static",
    isReady: false,
  });

  useEffect(() => {
    const isWebGL = hasWebGL();
    const update = () => setState({ tier: detectTier(isWebGL), isReady: true });
    update();
    const reduced = window.matchMedia(REDUCED_MOTION);
    const small = window.matchMedia(SMALL_SCREEN);
    reduced.addEventListener("change", update);
    small.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      small.removeEventListener("change", update);
    };
  }, []);

  return state;
}

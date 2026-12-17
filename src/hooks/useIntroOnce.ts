"use client";

import { useCallback, useEffect, useState } from "react";
import type { MotionTier } from "./useMotionTier";

/** Whether to play the home intro: once per browser session, never for static motion. */
export function useIntroOnce(
  tier: MotionTier,
  isReady: boolean,
  key = "intro-seen"
): { isShowing: boolean; dismiss: () => void } {
  const [isSeen, setIsSeen] = useState(true);

  useEffect(() => {
    if (!isReady) return;
    setIsSeen(window.sessionStorage.getItem(key) === "1");
  }, [isReady, key]);

  const dismiss = useCallback(() => {
    window.sessionStorage.setItem(key, "1");
    setIsSeen(true);
  }, [key]);

  return { isShowing: isReady && tier !== "static" && !isSeen, dismiss };
}

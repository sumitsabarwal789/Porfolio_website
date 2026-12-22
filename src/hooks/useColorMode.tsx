"use client";

import React, { createContext, useCallback, useContext, useLayoutEffect, useState } from "react";

export type ColorMode = "light" | "dark";

/** localStorage key for the visitor's choice; the inline script in layout.tsx reads it too. */
export const COLOR_MODE_KEY = "color-mode";

/**
 * Runs in <head> before the page paints: puts a saved choice on <html> so a
 * visitor who picked light never sees a dark first frame. Dark is the default.
 */
export const colorModeScript = `try{var m=localStorage.getItem("${COLOR_MODE_KEY}");if(m==="light"||m==="dark")document.documentElement.setAttribute("data-theme",m)}catch(e){}`;

const ColorModeContext = createContext<{ mode: ColorMode; toggle: () => void }>({
  mode: "dark",
  toggle: () => {},
});

export function ColorModeProvider({ children }: { children: (mode: ColorMode) => React.ReactNode }) {
  // The server always renders dark; the saved choice is picked up before the first paint.
  const [mode, setMode] = useState<ColorMode>("dark");

  // Read storage, not <html>: Theme's own layout effect runs first and has
  // already written the server's "dark" there by now.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(COLOR_MODE_KEY) === "light") setMode("light");
    } catch {
      // Storage off: stay dark.
    }
  }, []);

  const toggle = useCallback(() => {
    const next: ColorMode = mode === "dark" ? "light" : "dark";
    // Set at once, not left to Theme's effect: canvas parts re-read the
    // colour tokens in their own effects, which run before Theme's.
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(COLOR_MODE_KEY, next);
    } catch {
      // Private mode or storage off: the choice lasts for this visit only.
    }
    setMode(next);
  }, [mode]);

  return <ColorModeContext.Provider value={{ mode, toggle }}>{children(mode)}</ColorModeContext.Provider>;
}

/** The page's colour mode and a way to flip it. */
export function useColorMode() {
  return useContext(ColorModeContext);
}

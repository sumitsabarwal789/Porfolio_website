import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/** The portfolio palette (globals.css tokens) applied to Astryx parts, in light and dark. */
export const colorModes = ["light", "dark"];

export const portfolioTheme = defineTheme({
  name: "portfolio",
  extends: neutralTheme,
  typography: {
    body: { family: "var(--font-display)", fallbacks: "system-ui, sans-serif" },
    heading: { family: "var(--font-display)", fallbacks: "system-ui, sans-serif" },
    code: { family: "var(--font-mono)", fallbacks: "ui-monospace, monospace" },
  },
  // [light, dark]: the same values as the globals.css tokens of each mode.
  tokens: {
    "--color-accent": ["#0a0a0a", "#ffffff"],
    "--color-on-accent": ["#fafafa", "#0a0a0a"],
    "--color-text-accent": ["#0a0a0a", "#ffffff"],
    "--color-icon-accent": ["#0a0a0a", "#ffffff"],
    "--color-background-body": ["#fafafa", "#0a0a0a"],
    "--color-background-surface": ["rgb(0 0 0 / 0.03)", "rgb(255 255 255 / 0.04)"],
    "--color-background-card": ["rgb(0 0 0 / 0.03)", "rgb(255 255 255 / 0.04)"],
    "--color-background-popover": ["#ffffff", "#141414"],
    "--color-text-primary": ["#0a0a0a", "#f5f5f5"],
    "--color-text-secondary": ["#525252", "#a3a3a3"],
    "--color-border": ["rgb(0 0 0 / 0.1)", "rgb(255 255 255 / 0.1)"],
    "--color-border-control": ["rgb(0 0 0 / 0.2)", "rgb(255 255 255 / 0.18)"],
  },
});

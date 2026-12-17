import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/** Dark-only theme: the portfolio palette (globals.css tokens) applied to Astryx parts. */
export const colorModes = ["dark"];

export const portfolioTheme = defineTheme({
  name: "portfolio",
  extends: neutralTheme,
  typography: {
    body: { family: "var(--font-display)", fallbacks: "system-ui, sans-serif" },
    heading: { family: "var(--font-display)", fallbacks: "system-ui, sans-serif" },
    code: { family: "var(--font-mono)", fallbacks: "ui-monospace, monospace" },
  },
  tokens: {
    "--color-accent": "#22d3ee",
    "--color-on-accent": "#05060a",
    "--color-text-accent": "#22d3ee",
    "--color-icon-accent": "#22d3ee",
    "--color-background-body": "#05060a",
    "--color-background-surface": "rgb(255 255 255 / 0.04)",
    "--color-background-card": "rgb(255 255 255 / 0.04)",
    "--color-background-popover": "#0b0d14",
    "--color-text-primary": "#e8ecf5",
    "--color-text-secondary": "#8a93a6",
    "--color-border": "rgb(255 255 255 / 0.1)",
    "--color-border-control": "rgb(255 255 255 / 0.18)",
  },
});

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
    "--color-accent": ["#0b0d10", "#eef3f8"],
    "--color-on-accent": ["#eef1f4", "#0b0d10"],
    "--color-text-accent": ["#0b0d10", "#eef3f8"],
    "--color-icon-accent": ["#0b0d10", "#eef3f8"],
    "--color-background-body": ["#eef1f4", "#090a0c"],
    "--color-background-surface": ["rgb(11 13 16 / 0.03)", "rgb(214 226 238 / 0.05)"],
    "--color-background-card": ["rgb(11 13 16 / 0.03)", "rgb(214 226 238 / 0.05)"],
    "--color-background-popover": ["#ffffff", "#14171a"],
    "--color-text-primary": ["#0b0d10", "#f2f5f8"],
    "--color-text-secondary": ["#4d5661", "#a2abb6"],
    "--color-border": ["rgb(11 13 16 / 0.12)", "rgb(214 226 238 / 0.12)"],
    "--color-border-control": ["rgb(11 13 16 / 0.22)", "rgb(214 226 238 / 0.22)"],
  },
  // Primary buttons are polished chrome in both modes (finish in globals.css).
  components: {
    button: {
      // the contact form's button lettering, on every button
      base: { fontSize: "0.75rem", fontWeight: "700", letterSpacing: "0.2em", textTransform: "uppercase" },
      "variant:primary": {
        backgroundImage: "var(--chrome-glint), var(--chrome-metal)",
        backgroundSize: "300% 100%, 100% 100%",
        backgroundPosition: "120% 0, 0 0",
        backgroundRepeat: "no-repeat",
        color: "var(--c-on-metal)",
        boxShadow: "inset 0 1px 0 #ffffff, inset 0 -1px 0 rgb(0 0 0 / 0.35), 0 0 0 1px #76818d",
        transition: "background-position var(--dur-slow) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)",
        ":hover": { backgroundPosition: "-20% 0, 0 0", boxShadow: "0 0 0 1px #76818d, var(--glow-signal)" },
      },
      // Secondary ones are the same shape in dark steel.
      "variant:secondary": {
        backgroundImage: "var(--chrome-chip)",
        color: "#f2f5f8",
        boxShadow: "var(--chrome-bevel), 0 0 0 1px #56616d",
      },
    },
  },
});

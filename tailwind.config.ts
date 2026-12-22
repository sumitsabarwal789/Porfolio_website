import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Portfolio design tokens (values in globals.css :root)
        void: "var(--c-void)",
        surface: "var(--c-surface)",
        line: "var(--c-line)",
        ink: {
          DEFAULT: "var(--c-ink)",
          muted: "var(--c-ink-muted)",
        },
        signal: "var(--c-signal)",
        pulse: "var(--c-pulse)",
        // status lights (values per mode in globals.css)
        status: {
          available: "var(--c-status-available)",
          listening: "var(--c-status-listening)",
          idle: "var(--c-status-idle)",
          ready: "var(--c-status-ready)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        hud: "0.3em",
      },
      transitionTimingFunction: {
        "out-expo": "var(--ease-out)",
      },
      transitionDuration: {
        fast: "var(--dur-fast)",
        base: "var(--dur-base)",
        slow: "var(--dur-slow)",
      },
      boxShadow: {
        glow: "var(--glow-signal)",
        "glow-pulse": "var(--glow-pulse)",
        "glow-listening": "0 0 10px var(--c-status-listening)",
      },
    },
  },
  plugins: [],
};

export default config;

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
      },
      animation: {
        orbit: "orbit var(--orbit-duration, 90s) linear infinite",
        "orbit-reverse": "orbit var(--orbit-duration, 90s) linear infinite reverse",
      },
      keyframes: {
        orbit: {
          to: { transform: "rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

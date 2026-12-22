import React from "react";
import { cn } from "@/lib/utils";

type GlassPanelProps<T extends React.ElementType> = {
  as?: T;
  /**
   * frost (default): the site's frosted panel, for every card and list.
   * liquid: clearer glass with a lit curved rim, kept for small accents with colour moving behind them.
   */
  variant?: "frost" | "liquid";
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children" | "variant">;

const VARIANTS = {
  // glass-card: turns black in light mode (globals.css). No backdrop blur:
  // nothing sits behind these panels, so it only cost GPU time while scrolling.
  frost: "glass-card rounded-2xl border border-line bg-surface",
  liquid: "liquid-glass rounded-2xl",
} as const;

/** The site's one glass surface: every panel, bar and card uses it. */
export function GlassPanel<T extends React.ElementType = "div">({
  as,
  variant = "frost",
  className,
  children,
  ...rest
}: GlassPanelProps<T>) {
  return React.createElement(
    as ?? "div",
    {
      className: cn(VARIANTS[variant], className),
      ...rest,
    },
    children
  );
}

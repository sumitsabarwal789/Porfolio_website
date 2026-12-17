import React from "react";
import { cn } from "@/lib/utils";

type GlassPanelProps<T extends React.ElementType> = {
  as?: T;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

/** The site's one frosted-glass surface: every panel, bar and card uses it. */
export function GlassPanel<T extends React.ElementType = "div">({
  as,
  className,
  children,
  ...rest
}: GlassPanelProps<T>) {
  const Tag = (as ?? "div") as React.ElementType;
  return (
    <Tag
      className={cn(
        "rounded-2xl border border-line bg-surface backdrop-blur-xl",
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

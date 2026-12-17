"use client";

import React from "react";
import Link from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { themes, defaultThemeSlug, themeModes } from "@/astryx-themes";

/** Astryx theme (dark portfolio palette) and Next.js routing for Astryx links. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Theme
      theme={themes[defaultThemeSlug]}
      mode={themeModes[defaultThemeSlug] ?? "dark"}
    >
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}

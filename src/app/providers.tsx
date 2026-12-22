"use client";

import React from "react";
import Link from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { ColorModeProvider } from "@/hooks/useColorMode";

/** Astryx theme in the visitor's colour mode, and Next.js routing for Astryx links. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ColorModeProvider>
      {(mode) => (
        <Theme theme={themes[defaultThemeSlug]} mode={mode}>
          <LinkProvider component={Link}>{children}</LinkProvider>
        </Theme>
      )}
    </ColorModeProvider>
  );
}

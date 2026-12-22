"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconMenu2, IconMoon, IconSun, IconX } from "@tabler/icons-react";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { NAV_ITEMS, PROFILE } from "@/content/site";
import { cn } from "@/lib/utils";
import { useColorMode } from "@/hooks/useColorMode";

const linkClass =
  "rounded-full px-3 py-2 text-sm text-ink-muted transition-colors duration-fast ease-out-expo hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal aria-[current=page]:text-signal";

/** Only whole routes are "current"; hash links point into a page. */
function isCurrent(href: string, pathname: string) {
  return !href.includes("#") && href === pathname;
}

function ColorModeToggle() {
  const { mode, toggle } = useColorMode();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="rounded-full p-2 text-ink-muted transition-colors duration-fast ease-out-expo hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={toggle}
    >
      {mode === "dark" ? (
        <IconSun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <IconMoon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

function StatusDot() {
  return (
    <span className="flex items-center gap-2 font-mono text-xs text-ink-muted">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-available opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-status-available" />
      </span>
      Available for work
    </span>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Close the menu after navigating.
  useEffect(() => setIsOpen(false), [pathname]);

  const links = (onClick?: () => void) =>
    NAV_ITEMS.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        aria-current={isCurrent(item.href, pathname) ? "page" : undefined}
        className={linkClass}
      >
        {item.label}
      </Link>
    ));

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <GlassPanel
        as="nav"
        variant="liquid"
        aria-label="Main"
        data-open={isOpen || undefined}
        className={cn(
          "nav-glass w-full max-w-3xl px-4 py-2 transition-[border-radius] duration-fast",
          isOpen ? "rounded-3xl sm:rounded-full" : "rounded-full"
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-mono text-sm font-semibold tracking-hud text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
            aria-label={`${PROFILE.name}, home`}
          >
            SS
          </Link>

          <div data-testid="nav-links" className="hidden items-center gap-1 sm:flex">
            {links()}
          </div>

          <div className="flex items-center gap-1">
            {PROFILE.isAvailable && (
              <span className="mr-2">
                <StatusDot />
              </span>
            )}
            <ColorModeToggle />
            <button
              type="button"
              className="rounded-full p-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal sm:hidden"
              aria-label="Menu"
              aria-expanded={isOpen}
              aria-controls="nav-menu"
              onClick={() => setIsOpen((v) => !v)}
            >
              {isOpen ? (
                <IconX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <IconMenu2 className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {isOpen && (
          <div
            id="nav-menu"
            data-testid="nav-menu"
            className={cn("flex flex-col gap-1 border-t border-line pt-2 pb-1 mt-2 sm:hidden")}
          >
            {links(() => setIsOpen(false))}
          </div>
        )}
      </GlassPanel>
    </header>
  );
}

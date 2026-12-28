import React from "react";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconFileText,
  IconMail,
} from "@tabler/icons-react";
import { PROFILE, SOCIAL_LINKS, type SocialLink } from "@/content/site";

const ICONS: Record<SocialLink["icon"], React.ComponentType<{ className?: string }>> = {
  github: IconBrandGithub,
  instagram: IconBrandInstagram,
  mail: IconMail,
  resume: IconFileText,
};

export function Footer() {
  return (
    <footer className="chrome-rule border-t">
      <div className="section-container flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <p className="font-mono text-sm text-ink-muted">
          © {new Date().getFullYear()} {PROFILE.name}
        </p>
        <ul className="flex items-center gap-2">
          {SOCIAL_LINKS.map((link) => {
            const Icon = ICONS[link.icon];
            const opensNewTab = link.href.startsWith("http") || link.icon === "resume";
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-label={link.label}
                  {...(opensNewTab
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors duration-fast ease-out-expo hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}

import React from "react";
import { IconCloudComputing, IconLayout, IconServer, IconUsersGroup, type Icon } from "@tabler/icons-react";
import { SectionHeading } from "@/components/kit/SectionHeading";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { SKILL_GROUPS, type SkillGroupId } from "@/content/site";

const ICONS: Record<SkillGroupId, Icon> = {
  frontend: IconLayout,
  backend: IconServer,
  infra: IconCloudComputing,
  soft: IconUsersGroup,
};

/** The skills in four panels (2×2 from tablets up), one per group, each with its name, what it covers and its skills. */
export function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section-container section-top scroll-mt-24">
      <SectionHeading id="skills-title" eyebrow="02 / Stack" title="Skills" />

      <div className="section-grid md:grid-cols-2">
        {SKILL_GROUPS.map((group) => {
          const GroupIcon = ICONS[group.id];
          return (
            <GlassPanel
              key={group.id}
              as="article"
              aria-labelledby={`skills-${group.id}`}
              className="flex flex-col gap-5 p-6 transition-shadow duration-base ease-out-expo hover:shadow-glow"
            >
              <header className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-signal to-pulse text-void">
                  <GroupIcon size={22} stroke={1.75} aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <h3 id={`skills-${group.id}`} className="font-display text-xl font-semibold tracking-tight text-ink">
                      {group.label}
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-ink-muted">
                      {group.skills.length} skills
                    </span>
                  </span>
                  <span className="text-sm text-ink-muted">{group.summary}</span>
                </span>
              </header>

              <ul aria-labelledby={`skills-${group.id}`} className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-line bg-void px-3 py-1.5 text-sm text-ink transition-colors duration-fast hover:border-signal hover:text-signal"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </GlassPanel>
          );
        })}
      </div>
    </section>
  );
}

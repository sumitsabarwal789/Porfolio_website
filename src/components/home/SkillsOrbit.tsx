"use client";

import React from "react";
import { SectionHeading } from "@/components/kit/SectionHeading";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { useMotionTier } from "@/hooks/useMotionTier";
import { SKILL_GROUPS, type SkillGroupId } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * Ring per group, innermost first. Rings are sized by how many chips they carry
 * (infra has fewest, backend most), so chips never crowd.
 */
const RINGS: Record<SkillGroupId, { order: number; size: string; radius: string; duration: string }> = {
  infra: { order: 0, size: "md:h-72 md:w-72", radius: "9rem", duration: "70s" },
  frontend: { order: 1, size: "md:h-[30rem] md:w-[30rem]", radius: "15rem", duration: "110s" },
  backend: { order: 2, size: "md:h-[42rem] md:w-[42rem]", radius: "21rem", duration: "150s" },
};

export function SkillsOrbit() {
  const { tier } = useMotionTier();
  const isMoving = tier !== "static";
  const groups = [...SKILL_GROUPS].sort((a, b) => RINGS[a.id].order - RINGS[b.id].order);

  return (
    <section id="skills" aria-labelledby="skills-title" className="section-container section-top scroll-mt-24 overflow-x-clip">
      <SectionHeading id="skills-title" eyebrow="02 / Stack" title="Skills" />

      {/* Phones: three glass panels. md+: concentric rings around a glowing core. */}
      <div className="orbit relative grid gap-4 sm:grid-cols-3 md:mx-auto md:block md:h-[44rem] md:w-[44rem]">
        <div
          className="pointer-events-none absolute inset-0 m-auto hidden h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-signal to-pulse shadow-glow-pulse md:flex"
          aria-hidden="true"
        >
          <span className="font-mono text-xs uppercase tracking-hud text-void">Core</span>
        </div>

        {groups.map((group) => {
          const ring = RINGS[group.id];
          const step = 360 / group.skills.length;
          return (
            <GlassPanel
              key={group.id}
              data-testid={`orbit-ring-${group.id}`}
              style={{ "--orbit-duration": ring.duration } as React.CSSProperties}
              className={cn(
                "p-5",
                "md:absolute md:inset-0 md:m-auto md:rounded-full md:border-dashed md:bg-transparent md:p-0 md:backdrop-blur-none",
                ring.size,
                isMoving && "md:animate-orbit"
              )}
            >
              <h3
                id={`skills-${group.id}`}
                className="mb-3 font-mono text-xs uppercase tracking-hud text-signal md:sr-only"
              >
                {group.label}
              </h3>
              <ul aria-labelledby={`skills-${group.id}`} className="flex flex-wrap gap-2 md:block">
                {group.skills.map((skill, i) => (
                  <li
                    key={skill}
                    className="orbit-chip"
                    style={{ "--angle": `${i * step}deg`, "--radius": ring.radius } as React.CSSProperties}
                  >
                    <span
                      className={cn(
                        "block whitespace-nowrap rounded-full border border-line bg-void px-3 py-1 font-mono text-xs text-ink transition-colors duration-fast hover:border-signal hover:text-signal",
                        isMoving && "md:animate-orbit-reverse"
                      )}
                    >
                      {skill}
                    </span>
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

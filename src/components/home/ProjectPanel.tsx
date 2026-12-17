"use client";

import React from "react";
import Image from "next/image";
import { IconArrowUpRight, IconBrandGithub } from "@tabler/icons-react";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { useMotionTier } from "@/hooks/useMotionTier";
import type { Project } from "@/content/site";
import { cn } from "@/lib/utils";

const actionClass =
  "inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-xs uppercase tracking-hud text-ink transition-colors duration-fast ease-out-expo hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal";

/** What PanelContent needs from a panel item: CardItem (tilting) or PlainItem (still). */
type ItemComponent = React.ComponentType<{
  as?: React.ElementType;
  translateZ?: number;
  className?: string;
  children?: React.ReactNode;
}>;

function PanelContent({ project, Item }: { project: Project; Item: ItemComponent }) {
  return (
    <>
      <Item translateZ={30} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-2xl font-semibold text-ink">{project.title}</h3>
        <span className="font-mono text-xs text-ink-muted">/{project.slug}</span>
      </Item>
      <Item as="p" translateZ={40} className="mt-2 text-sm leading-relaxed text-ink-muted">
        {project.summary}
      </Item>
      <Item translateZ={70} className="mt-5 w-full overflow-hidden rounded-xl border border-line bg-void">
        <Image
          src={project.image}
          alt={`${project.title} preview`}
          width={1200}
          height={675}
          className={cn(
            "aspect-video w-full",
            project.imageFit === "contain" ? "object-contain object-top" : "object-cover"
          )}
        />
      </Item>
      <Item translateZ={20} className="mt-5">
        <ul aria-label="Tech used" className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-signal"
            >
              {tag}
            </li>
          ))}
        </ul>
      </Item>
      <Item translateZ={30} className="mt-6 flex flex-wrap gap-3">
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
          Live site <IconArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
        {project.repoUrl && (
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <IconBrandGithub className="h-4 w-4" aria-hidden="true" /> Code
          </a>
        )}
      </Item>
    </>
  );
}

/** Stand-in for CardItem when the panel does not tilt: same markup, no depth. */
function PlainItem({
  as = "div",
  translateZ: _translateZ,
  ...rest
}: { as?: React.ElementType; translateZ?: number } & Record<string, unknown>) {
  return React.createElement(as, rest);
}

/** A project as a glass panel; it tilts in 3D toward the pointer unless motion is static. */
export function ProjectPanel({ project }: { project: Project }) {
  const { tier } = useMotionTier();
  const panelClass = "flex h-full w-full flex-col p-6 transition-shadow duration-base ease-out-expo hover:shadow-glow";

  if (tier === "static") {
    return (
      <GlassPanel as="article" className={panelClass}>
        <PanelContent project={project} Item={PlainItem} />
      </GlassPanel>
    );
  }

  return (
    <CardContainer className="w-full" containerClassName="h-full items-stretch py-0">
      <CardBody className="h-full w-full">
        <GlassPanel as="article" className={panelClass}>
          <PanelContent project={project} Item={CardItem as ItemComponent} />
        </GlassPanel>
      </CardBody>
    </CardContainer>
  );
}

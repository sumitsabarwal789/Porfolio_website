import React from "react";
import { SectionHeading } from "@/components/kit/SectionHeading";
import { PROJECTS } from "@/content/site";
import { ProjectsFolder } from "./ProjectsFolder";

export function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-container section-top scroll-mt-24">
      <SectionHeading id="projects-title" eyebrow="01 / Work" title="Projects" />
      <ProjectsFolder projects={PROJECTS} />
    </section>
  );
}

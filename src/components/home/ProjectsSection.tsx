"use client";

import React from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/kit/SectionHeading";
import { useMotionTier } from "@/hooks/useMotionTier";
import { PROJECTS } from "@/content/site";
import { ProjectPanel } from "./ProjectPanel";

export function ProjectsSection() {
  const { tier } = useMotionTier();
  const isStatic = tier === "static";

  return (
    <section id="projects" aria-labelledby="projects-title" className="section-container section-top scroll-mt-24">
      <SectionHeading id="projects-title" eyebrow="01 / Work" title="Projects" />
      <div className="section-grid sm:grid-cols-2">
        {PROJECTS.map((project, i) => (
          <motion.div
            key={project.slug}
            className="flex"
            initial={isStatic ? false : { opacity: 0, y: 40 }}
            whileInView={isStatic ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <ProjectPanel project={project} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

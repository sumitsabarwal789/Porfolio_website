import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { SkillsOrbit } from "@/components/home/SkillsOrbit";

export const metadata: Metadata = {
  title: "Sumit Singh — Software Engineer",
};

export default function Home() {
  return (
    <>
      <Hero />
      <ProjectsSection />
      <SkillsOrbit />
      <div className="section-top" aria-hidden="true" />
    </>
  );
}

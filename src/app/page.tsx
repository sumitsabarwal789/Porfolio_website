import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { SkillsSection } from "@/components/home/SkillsSection";

export const metadata: Metadata = {
  title: "Sumit Singh — Software Engineer",
};

export default function Home() {
  return (
    <>
      <Hero />
      <ProjectsSection />
      <SkillsSection />
      <div className="section-top" aria-hidden="true" />
    </>
  );
}

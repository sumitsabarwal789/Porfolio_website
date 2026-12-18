import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { SkillsSection } from "@/components/home/SkillsSection";
import { ContactCta } from "@/components/home/ContactCta";

export const metadata: Metadata = {
  title: "Sumit Singh — Software Engineer",
};

export default function Home() {
  return (
    <>
      <Hero />
      <ProjectsSection />
      <SkillsSection />
      <ContactCta />
      <div className="section-top" aria-hidden="true" />
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { DatabaseSection } from "@/components/projects/DatabaseSection";
import { PROJECTS } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  return project ? { title: `${project.title} — Sumit Singh`, description: project.summary } : {};
}

const sectionTitle = "font-display text-2xl font-bold uppercase tracking-tight text-ink md:text-3xl";

/** One project's case study: what it solves, what was built, and the decisions behind it. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();
  const { problem, solution, decisions, database } = project.caseStudy;

  return (
    <article className="section-container pt-32 pb-24">
      <header className="section-title-gap flex flex-col items-start gap-5">
        <p className="font-mono text-xs uppercase tracking-hud text-accent">{"// "}Case study</p>
        <h1 className="chrome-text font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-5xl md:text-6xl lg:text-7xl">
          {project.title}
        </h1>
        <p className="max-w-2xl text-lg text-ink-muted md:text-xl">{project.summary}</p>
        <ul aria-label="Tech used" className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-line px-3 py-1.5 font-mono text-sm text-ink">
              {tag}
            </li>
          ))}
        </ul>
        <span className="flex flex-wrap gap-3 pt-2">
          <Button href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" label="Live site" />
          {project.repoUrl && (
            <Button href={project.repoUrl} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg" label="View code" />
          )}
        </span>
      </header>

      <GlassPanel as="figure" className="overflow-hidden p-2">
        <Image
          src={project.image}
          alt={`${project.title} home page`}
          width={1896}
          height={1000}
          sizes="(max-width: 1280px) 100vw, 1200px"
          priority
          className="h-auto w-full rounded-xl"
        />
      </GlassPanel>

      <div className="section-grid section-top md:grid-cols-2 md:gap-12">
        <section className="flex flex-col gap-3">
          <h2 className={sectionTitle}>The problem</h2>
          <p className="text-lg text-ink-muted">{problem}</p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={sectionTitle}>What I built</h2>
          <p className="text-lg text-ink-muted">{solution}</p>
        </section>
      </div>

      <section className="section-top flex flex-col gap-6">
        <h2 className={sectionTitle}>Engineering decisions</h2>
        <div className="section-grid md:grid-cols-2">
          {decisions.map((d) => (
            <GlassPanel key={d.title} className="lively reveal flex flex-col gap-2 p-6">
              <h3 className="font-display text-lg font-semibold tracking-tight text-ink">{d.title}</h3>
              <p className="text-ink-muted">{d.body}</p>
            </GlassPanel>
          ))}
        </div>
      </section>

      <DatabaseSection title={project.title} database={database} headingClassName={sectionTitle} />

      <div className="section-top flex flex-wrap gap-3">
        <Button href="/#projects" variant="secondary" size="lg" label="All projects" />
        <Button href="/contact" variant="primary" size="lg" label="Get in touch" />
      </div>
    </article>
  );
}

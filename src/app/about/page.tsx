import type { Metadata } from "next";
import { Button } from "@astryxdesign/core/Button";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { Globe } from "@/components/about/Globe";
import { Timeline } from "@/components/about/Timeline";
import { PROFILE, TIMELINE } from "@/content/site";

export const metadata: Metadata = {
  title: "About — Sumit Singh",
};

export default function About() {
  return (
    <div className="section-container pt-32 pb-24">
      <header className="section-title-gap flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-hud text-accent">{"// "}About</p>
        <h1 className="chrome-text font-display text-5xl font-bold uppercase leading-none tracking-tight text-ink md:text-6xl lg:text-7xl">
          About
        </h1>
        <p className="max-w-2xl text-lg text-ink-muted md:text-xl">{PROFILE.about}</p>
        <span className="flex pt-2">
          <Button href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" label="View résumé" />
        </span>
      </header>

      <div className="section-grid lg:grid-cols-[3fr_2fr] lg:items-start">
        <Timeline entries={TIMELINE} />
        <GlassPanel as="figure" className="flex flex-col items-center gap-4 p-6 lg:sticky lg:top-28">
          <Globe />
          <figcaption className="font-mono text-xs uppercase tracking-hud text-ink-muted">
            {PROFILE.location}
          </figcaption>
        </GlassPanel>
      </div>
    </div>
  );
}

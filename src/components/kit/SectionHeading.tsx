import React from "react";

type SectionHeadingProps = {
  id?: string;
  eyebrow: string;
  title: string;
};

/** A section's title: a monospace eyebrow label over a level-2 heading. */
export function SectionHeading({ id, eyebrow, title }: SectionHeadingProps) {
  return (
    <header className="section-title-gap flex flex-col items-center gap-3 text-center">
      <p className="font-mono text-xs uppercase tracking-hud text-accent">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="chrome-text font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink md:text-5xl lg:text-6xl"
      >
        {title}
      </h2>
    </header>
  );
}

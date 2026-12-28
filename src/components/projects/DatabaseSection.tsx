import React from "react";
import { GlassPanel } from "@/components/kit/GlassPanel";
import type { DatabaseStory } from "@/content/databases";
import { DatabaseDiagram } from "./DatabaseDiagram";

/** How a project stores its data: a short explanation, the picture, and the choices behind it. */
export function DatabaseSection({ title, database, headingClassName }: { title: string; database: DatabaseStory; headingClassName: string }) {
  const hasCopies = database.links.some((l) => l.isLoose);
  return (
    <section aria-labelledby="database-title" className="section-top flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-hud text-accent">{database.engine}</p>
        <h2 id="database-title" className={headingClassName}>
          The database
        </h2>
        <p className="max-w-3xl text-lg text-ink-muted">{database.intro}</p>
      </header>

      <GlassPanel as="figure" className="reveal flex flex-col gap-4 p-4 md:p-6">
        {/* on phones the picture keeps a readable size and scrolls sideways */}
        <div
          role="group"
          aria-label="Database diagram, scrolls sideways on small screens"
          tabIndex={0}
          className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <DatabaseDiagram title={title} database={database} />
        </div>
        <figcaption className="text-sm text-ink-muted">
          Main fields only. A fork marks the side that can have many rows.
          {hasCopies && " Dashed lines are copied details or saved ids, not enforced links."}
          <span className="lg:hidden"> Swipe sideways to see it all.</span>
        </figcaption>
      </GlassPanel>

      <div className="section-grid md:grid-cols-3">
        {database.points.map((p) => (
          <section key={p.title} className="flex flex-col gap-2">
            <h3 className="font-display text-lg font-semibold tracking-tight text-ink">{p.title}</h3>
            <p className="text-ink-muted">{p.body}</p>
          </section>
        ))}
      </div>
    </section>
  );
}

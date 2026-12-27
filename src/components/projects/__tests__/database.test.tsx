import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PROJECTS } from "@/content/site";
import { DatabaseDiagram } from "../DatabaseDiagram";

describe("DatabaseDiagram", () => {
  // Rendering also proves every link points at a real table and field: an unknown one throws.
  it.each(PROJECTS)("draws every table and link of $title", ({ title, caseStudy: { database } }) => {
    const { container } = render(<DatabaseDiagram title={title} database={database} />);
    expect(screen.getByRole("img", { name: new RegExp(`${title} database diagram`) })).toBeInTheDocument();
    for (const t of database.tables) expect(screen.getAllByText(t.name).length).toBeGreaterThan(0);
    expect(container.querySelectorAll("svg > g")).toHaveLength(database.tables.length + database.links.length);
  });

  it.each(PROJECTS)("gives every $title table its own place", ({ caseStudy: { database } }) => {
    const places = database.tables.map((t) => `${t.col}-${t.row}`);
    expect(new Set(places).size).toBe(places.length);
  });
});

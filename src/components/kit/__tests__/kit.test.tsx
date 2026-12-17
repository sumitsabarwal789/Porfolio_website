import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { SectionHeading } from "@/components/kit/SectionHeading";

describe("SectionHeading", () => {
  it("renders the title as a level-2 heading with the given id", () => {
    render(<SectionHeading id="projects-title" eyebrow="01 / Work" title="Projects" />);
    const heading = screen.getByRole("heading", { level: 2, name: "Projects" });
    expect(heading).toHaveAttribute("id", "projects-title");
    expect(screen.getByText("01 / Work")).toBeInTheDocument();
  });
});

describe("GlassPanel", () => {
  it("renders as the element it is given, with its children", () => {
    const { container } = render(
      <GlassPanel as="section">
        <p>inside</p>
      </GlassPanel>
    );
    const section = container.querySelector("section");
    expect(section).not.toBeNull();
    expect(section).toHaveTextContent("inside");
  });

  it("forwards HTML attributes such as aria-label to the element", () => {
    render(
      <GlassPanel as="nav" aria-label="Main">
        x
      </GlassPanel>
    );
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  });
});

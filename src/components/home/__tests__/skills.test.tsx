import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { SKILL_GROUPS } from "@/content/site";
import { SkillsSection } from "@/components/home/SkillsSection";

describe("SkillsSection", () => {
  it("is the #skills section with a level-2 Skills heading", () => {
    const { container } = render(<SkillsSection />);
    expect(container.querySelector("section#skills")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Skills" })).toBeInTheDocument();
  });

  it("gives every group a visible level-3 heading, in content order", () => {
    render(<SkillsSection />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      SKILL_GROUPS.map((g) => g.label)
    );
  });

  it("lists every skill of each group under that group's name", () => {
    render(<SkillsSection />);
    for (const group of SKILL_GROUPS) {
      const list = screen.getByRole("list", { name: group.label });
      expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(group.skills);
    }
  });

  it("shows each skill exactly once", () => {
    render(<SkillsSection />);
    const total = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
    expect(screen.getAllByRole("listitem")).toHaveLength(total);
  });

  it("says what each group covers and how many skills it holds", () => {
    render(<SkillsSection />);
    for (const group of SKILL_GROUPS) {
      const panel = screen.getByRole("article", { name: group.label });
      expect(panel).toHaveTextContent(group.summary);
      expect(panel).toHaveTextContent(`${group.skills.length} skills`);
    }
  });

  it("holds still: nothing in it spins", () => {
    const { container } = render(<SkillsSection />);
    expect(container.querySelector('[class*="animate-"]')).toBeNull();
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import type { MotionTier } from "@/hooks/useMotionTier";
import { SKILL_GROUPS } from "@/content/site";

const motion = vi.hoisted(() => ({ tier: "full" as MotionTier }));
vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: motion.tier, isReady: true }),
}));

import { SkillsOrbit } from "@/components/home/SkillsOrbit";

describe("SkillsOrbit", () => {
  beforeEach(() => {
    motion.tier = "full";
  });

  it("is the #skills section with a level-2 Skills heading", () => {
    const { container } = render(<SkillsOrbit />);
    expect(container.querySelector("section#skills")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Skills" })).toBeInTheDocument();
  });

  it("lists every skill of each group under that group's name", () => {
    render(<SkillsOrbit />);
    for (const group of SKILL_GROUPS) {
      const list = screen.getByRole("list", { name: group.label });
      expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(
        group.skills
      );
    }
  });

  it("shows each skill exactly once", () => {
    render(<SkillsOrbit />);
    const total = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
    expect(screen.getAllByRole("listitem")).toHaveLength(total);
  });

  it("spins the rings with full motion", () => {
    render(<SkillsOrbit />);
    for (const group of SKILL_GROUPS) {
      expect(screen.getByTestId(`orbit-ring-${group.id}`).className).toContain("animate-orbit");
    }
  });

  it("keeps the rings still for static motion", () => {
    motion.tier = "static";
    render(<SkillsOrbit />);
    for (const group of SKILL_GROUPS) {
      expect(screen.getByTestId(`orbit-ring-${group.id}`).className).not.toContain("animate-orbit");
    }
  });
});

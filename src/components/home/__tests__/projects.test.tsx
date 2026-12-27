import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MotionTier } from "@/hooks/useMotionTier";
import { PROJECTS, type Project } from "@/content/site";

const motion = vi.hoisted(() => ({
  value: { tier: "full" as MotionTier, isReady: true },
}));

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => motion.value,
}));

import { ProjectsSection } from "@/components/home/ProjectsSection";
import { ProjectsFolder } from "@/components/home/ProjectsFolder";

async function openFolder() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Open file" }));
  return user;
}

describe("ProjectsSection", () => {
  beforeEach(() => {
    motion.value = { tier: "full", isReady: true };
  });

  it("is the #projects section with a level-2 Projects heading", () => {
    const { container } = render(<ProjectsSection />);
    expect(container.querySelector("section#projects")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeInTheDocument();
  });

  it("keeps the prints hidden and out of reach until the folder is opened", () => {
    const { container } = render(<ProjectsSection />);
    const button = screen.getByRole("button", { name: "Open file" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryAllByRole("heading", { level: 3 })).toHaveLength(0);
    for (const sheet of container.querySelectorAll(".folio-sheet")) {
      expect(sheet).toHaveAttribute("inert");
    }
  });

  it("shows one level-3 title per project once opened", async () => {
    render(<ProjectsSection />);
    await openFolder();
    expect(screen.getByRole("button", { name: "Close file" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      PROJECTS.map((p) => p.title)
    );
  });

  it("links each print to its live site safely in a new tab", async () => {
    render(<ProjectsSection />);
    await openFolder();
    const links = screen.getAllByRole("link", { name: /Live site/ });
    expect(links.map((a) => a.getAttribute("href"))).toEqual(PROJECTS.map((p) => p.liveUrl));
    for (const a of links) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    }
  });

  it("closes again on Escape", async () => {
    render(<ProjectsSection />);
    const user = await openFolder();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open file" })).toHaveAttribute("aria-expanded", "false");
  });

  it("starts open for static motion, so nothing waits behind a click", () => {
    motion.value = { tier: "static", isReady: true };
    render(<ProjectsSection />);
    expect(screen.getByRole("button", { name: "Close file" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(PROJECTS.length);
  });
});

describe("ProjectsFolder prints", () => {
  const base: Project = {
    slug: "x",
    title: "X",
    summary: "s",
    image: "/PMC.png",
    imageFit: "cover",
    tags: ["React", "Docker"],
    liveUrl: "https://x.example",
    caseStudy: { problem: "p", solution: "s", decisions: [], database: { engine: "", intro: "", tables: [], links: [], points: [] } },
  };

  beforeEach(() => {
    motion.value = { tier: "full", isReady: true };
  });

  it("has no Code link when the project has no public repo", async () => {
    render(<ProjectsFolder projects={[base]} />);
    await openFolder();
    expect(screen.queryByRole("link", { name: /Code/ })).not.toBeInTheDocument();
  });

  it("links to the code when the project has a repo", async () => {
    render(<ProjectsFolder projects={[{ ...base, repoUrl: "https://github.com/x/y" }]} />);
    await openFolder();
    expect(screen.getByRole("link", { name: /Code/ })).toHaveAttribute("href", "https://github.com/x/y");
  });

  it("lists the tech used as tags", async () => {
    render(<ProjectsFolder projects={[base]} />);
    await openFolder();
    const tags = screen.getByRole("list", { name: "Tech used" });
    expect(within(tags).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["React", "Docker"]);
  });

  it("shows a contained screenshot when the project asks for it", async () => {
    render(<ProjectsFolder projects={[{ ...base, imageFit: "contain" }]} />);
    await openFolder();
    expect(screen.getByRole("img", { name: "X preview" }).className).toContain("object-contain");
  });

  it("holds at most four prints", () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ ...base, slug: `p${i}`, title: `P${i}` }));
    const { container } = render(<ProjectsFolder projects={many} />);
    expect(container.querySelectorAll(".folio-sheet")).toHaveLength(4);
  });
});

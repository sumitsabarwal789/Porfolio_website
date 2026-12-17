import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { ProjectPanel } from "@/components/home/ProjectPanel";
import { PROJECTS, type Project } from "@/content/site";

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: "full", isReady: true }),
}));

describe("ProjectsSection", () => {
  it("is the #projects section with a level-2 Projects heading", () => {
    const { container } = render(<ProjectsSection />);
    expect(container.querySelector("section#projects")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeInTheDocument();
  });

  it("shows one level-3 title per project", () => {
    render(<ProjectsSection />);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    ).toEqual(PROJECTS.map((p) => p.title));
  });

  it("links each panel to its live site safely in a new tab", () => {
    render(<ProjectsSection />);
    const links = screen.getAllByRole("link", { name: /Live site/ });
    expect(links.map((a) => a.getAttribute("href"))).toEqual(
      PROJECTS.map((p) => p.liveUrl)
    );
    for (const a of links) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    }
  });
});

describe("ProjectPanel", () => {
  const base: Project = {
    slug: "x",
    title: "X",
    summary: "s",
    image: "/PMC.png",
    imageFit: "cover",
    tags: ["React", "Docker"],
    liveUrl: "https://x.example",
  };

  it("has no Code link when the project has no public repo", () => {
    render(<ProjectPanel project={base} />);
    expect(screen.queryByRole("link", { name: /Code/ })).not.toBeInTheDocument();
  });

  it("links to the code when the project has a repo", () => {
    render(<ProjectPanel project={{ ...base, repoUrl: "https://github.com/x/y" }} />);
    expect(screen.getByRole("link", { name: /Code/ })).toHaveAttribute(
      "href",
      "https://github.com/x/y"
    );
  });

  it("lists the tech used as tags", () => {
    render(<ProjectPanel project={base} />);
    const tags = screen.getByRole("list", { name: "Tech used" });
    expect(within(tags).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "React",
      "Docker",
    ]);
  });

  it("shows a contained image when the project asks for it", () => {
    render(<ProjectPanel project={{ ...base, imageFit: "contain" }} />);
    expect(screen.getByRole("img", { name: "X preview" }).className).toContain("object-contain");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MotionTier } from "@/hooks/useMotionTier";

const motion = vi.hoisted(() => ({
  value: { tier: "full" as MotionTier, isReady: true },
}));

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => motion.value,
}));

import { Hero } from "@/components/home/Hero";

function setTier(tier: MotionTier, isReady = true) {
  motion.value = { tier, isReady };
}

describe("Hero", () => {
  beforeEach(() => {
    setTier("full");
  });

  it("rings the orb with the stack and the project screenshots", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { container } = render(<Hero />);
    const panels = container.querySelectorAll(".orbit-panel");
    expect(panels).toHaveLength(14);
    for (const name of ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Docker", "Redis"]) {
      expect(container.querySelector(".orbit-spin")).toHaveTextContent(name);
    }
    const shots = new Set(
      Array.from(container.querySelectorAll<HTMLElement>(".orbit-face--tile"), (el) => el.dataset.src)
    );
    expect(shots.size).toBe(4);
    for (const src of shots) expect(src).toMatch(/PMC|DOC|AL|CV/);
  });

  it("stands the cut-out avatar at the ring's centre", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { container } = render(<Hero />);
    const avatar = container.querySelector<HTMLImageElement>(".orbit-depth img.orbit-avatar");
    expect(avatar).not.toBeNull();
    expect(avatar!.getAttribute("src")).toContain("avatar-mono.webp");
    // decorative: the heading already names the person
    expect(avatar).toHaveAttribute("alt", "");
  });

  it("keeps the ring out of the accessibility tree", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { container } = render(<Hero />);
    expect(container.querySelector(".orbit-scene")).toHaveAttribute("aria-hidden", "true");
  });

  it("plays the entrance once motion is allowed and the intro is done", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { container } = render(<Hero />);
    expect(container.querySelector("section")).toHaveAttribute("data-motion", "on");
  });

  it("holds the entrance while the intro plays", () => {
    const { container } = render(<Hero />);
    expect(container.querySelector("section")).toHaveAttribute("data-motion", "pending");
  });

  it("skips the entrance and keeps the ring still for static motion", () => {
    setTier("static");
    const { container } = render(<Hero />);
    expect(container.querySelector("section")).toHaveAttribute("data-motion", "off");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sumit Singh");
  });

  it("marks the back-facing panels once placed", () => {
    setTier("static");
    const { container } = render(<Hero />);
    // at rest, the panels at the back of the ring (|angle| > 90°) face away
    expect(container.querySelectorAll(".orbit-panel.is-back")).toHaveLength(9);
  });

  it("reads the heading as one sentence", () => {
    setTier("static");
    render(<Hero />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Sumit Singh builds for the web." })
    ).toBeInTheDocument();
  });

  it("notes availability and the live projects beside the ring", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { container } = render(<Hero />);
    const scene = container.querySelector(".orbit-scene");
    expect(scene).toHaveTextContent("Available for work");
    expect(scene).toHaveTextContent("4 projects live");
    expect(scene).toHaveTextContent("CiteVault, AuditLens, DocBook & PrintMyCase");
  });

  it("opens the intro as a dialog with focus on Skip", () => {
    render(<Hero />);
    expect(screen.getByRole("dialog", { name: "Intro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip intro" })).toHaveFocus();
  });

  it("puts the owner's name in the page's one h1", () => {
    render(<Hero />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent("Sumit Singh");
  });

  it("links the two calls to action to projects and contact", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    render(<Hero />);
    expect(screen.getByRole("link", { name: /View projects/ })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /Hire me/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Résumé/ })).toHaveAttribute("href", "/Sumit-Singh-Resume.pdf");
  });

  it("plays the intro on a first visit with full motion", () => {
    render(<Hero />);
    expect(screen.getByTestId("intro-overlay")).toBeInTheDocument();
  });

  it("never plays the intro for static motion", () => {
    setTier("static");
    render(<Hero />);
    expect(screen.queryByTestId("intro-overlay")).not.toBeInTheDocument();
  });

  it("ends the intro on Escape and moves focus to the heading", async () => {
    const user = userEvent.setup();
    render(<Hero />);
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("intro-overlay")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(window.sessionStorage.getItem("intro-seen")).toBe("1");
  });

  it("ends the intro from the Skip button", async () => {
    const user = userEvent.setup();
    render(<Hero />);
    await user.click(screen.getByRole("button", { name: "Skip intro" }));
    expect(screen.queryByTestId("intro-overlay")).not.toBeInTheDocument();
  });

  it("ends the intro by itself within a second", () => {
    vi.useFakeTimers();
    try {
      render(<Hero />);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.queryByTestId("intro-overlay")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

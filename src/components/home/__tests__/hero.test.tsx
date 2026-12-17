import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MotionTier } from "@/hooks/useMotionTier";

const motion = vi.hoisted(() => ({
  value: { tier: "full" as MotionTier, isReady: true },
  sphereThrows: false,
}));

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => motion.value,
}));

// The real sphere is a WebGL canvas loaded on the client only; stand in for it.
vi.mock("next/dynamic", () => ({
  default: () =>
    function SphereStub({ tier }: { tier: string }) {
      if (motion.sphereThrows) throw new Error("Error creating WebGL context.");
      return <div data-testid="sphere-canvas" data-tier={tier} />;
    },
}));

import { Hero } from "@/components/home/Hero";

function setTier(tier: MotionTier, isReady = true) {
  motion.value = { tier, isReady };
}

describe("Hero", () => {
  beforeEach(() => {
    setTier("full");
    motion.sphereThrows = false;
  });

  it("falls back to the orb, keeping the text, if the sphere fails to start", () => {
    motion.sphereThrows = true;
    window.sessionStorage.setItem("intro-seen", "1");
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Hero />);
    expect(screen.getByTestId("hero-fallback")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sumit Singh");
    vi.mocked(console.error).mockRestore();
  });

  it("opens the intro as a dialog with focus on Skip", () => {
    render(<Hero />);
    expect(screen.getByRole("dialog", { name: "Intro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip intro" })).toHaveFocus();
  });

  it("shows the fallback orb and no canvas when motion is static", () => {
    setTier("static");
    render(<Hero />);
    expect(screen.getByTestId("hero-fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("sphere-canvas")).not.toBeInTheDocument();
  });

  it("shows the fallback orb before the motion tier is known", () => {
    setTier("static", false);
    render(<Hero />);
    expect(screen.getByTestId("hero-fallback")).toBeInTheDocument();
  });

  it("renders the particle sphere at the device's tier", () => {
    setTier("lite");
    window.sessionStorage.setItem("intro-seen", "1");
    render(<Hero />);
    expect(screen.getByTestId("sphere-canvas")).toHaveAttribute("data-tier", "lite");
    expect(screen.queryByTestId("hero-fallback")).not.toBeInTheDocument();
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
    expect(screen.getByRole("link", { name: /View projects/ })).toHaveAttribute(
      "href",
      "#projects"
    );
    expect(screen.getByRole("link", { name: /Hire me/ })).toHaveAttribute(
      "href",
      "/contact"
    );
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

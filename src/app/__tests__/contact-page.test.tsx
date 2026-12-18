import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PROFILE } from "@/content/site";

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: "full", isReady: true }),
}));
vi.mock("@astryxdesign/core/Toast", () => ({ useToast: () => () => {} }));

import Contact from "@/app/contact/page";

describe("Contact page", () => {
  it("has one level-1 heading", () => {
    render(<Contact />);
    expect(screen.getByRole("heading", { level: 1, name: /Let's talk\s*about your next build\./ })).toBeInTheDocument();
  });

  it("keeps the message form", () => {
    render(<Contact />);
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Message/)).toBeInTheDocument();
  });

  it("offers the email address as a direct link", () => {
    render(<Contact />);
    expect(screen.getByRole("link", { name: PROFILE.email })).toHaveAttribute("href", `mailto:${PROFILE.email}`);
  });

  it("keeps the planet out of the accessibility tree", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });
});

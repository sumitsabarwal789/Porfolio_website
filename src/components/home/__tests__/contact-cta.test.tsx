import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: "full", isReady: true }),
}));

import { ContactCta } from "@/components/home/ContactCta";

describe("ContactCta", () => {
  it("is a labelled section with a level-2 heading", () => {
    const { container } = render(<ContactCta />);
    const section = container.querySelector("section#contact-cta");
    expect(section).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: /Got an idea\?\s*Let's build it together\./ })).toBeInTheDocument();
    expect(section).toHaveAttribute("aria-labelledby", "contact-cta-title");
  });

  it("leads to the contact page", () => {
    render(<ContactCta />);
    expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
  });

  it("keeps the particle figure out of the accessibility tree", () => {
    const { container } = render(<ContactCta />);
    const canvas = container.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("starts idle and listens while the visitor is at the card", () => {
    const { container } = render(<ContactCta />);
    const section = container.querySelector("section#contact-cta")!;
    expect(section).toHaveTextContent("Idle");

    fireEvent.focusIn(screen.getByRole("link", { name: "Get in touch" }));
    expect(section).toHaveTextContent("Listening…");

    fireEvent.focusOut(screen.getByRole("link", { name: "Get in touch" }), { relatedTarget: document.body });
    expect(section).toHaveTextContent("Idle");

    fireEvent.pointerEnter(section);
    expect(section).toHaveTextContent("Listening…");
    fireEvent.pointerLeave(section);
    expect(section).toHaveTextContent("Idle");
  });
});

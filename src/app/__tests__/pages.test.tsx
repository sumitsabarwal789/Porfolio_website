import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { TIMELINE } from "@/content/site";

vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: "static", isReady: true }),
}));
vi.mock("next/dynamic", () => ({
  default: () =>
    function DynamicStub() {
      return <div data-testid="dynamic-stub" />;
    },
}));
// The globe draws on a WebGL canvas; stand in for it.
vi.mock("@/components/about/Globe", () => ({
  Globe: () => <div data-testid="globe" />,
}));

import Home from "@/app/page";
import About from "@/app/about/page";

describe("Home page", () => {
  it("has exactly one h1", () => {
    render(<Home />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("contains the projects and skills sections", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("#projects")).not.toBeNull();
    expect(container.querySelector("#skills")).not.toBeNull();
  });
});

describe("About page", () => {
  it("has exactly one h1, reading About", () => {
    render(<About />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent("About");
  });

  it("shows the timeline as an ordered list, one item per entry", () => {
    render(<About />);
    const list = screen.getByRole("list", { name: "Timeline" });
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(TIMELINE.length);
  });

  it("marks every draft entry as a draft", () => {
    render(<About />);
    const list = screen.getByRole("list", { name: "Timeline" });
    const drafts = within(list).queryAllByText("draft");
    expect(drafts).toHaveLength(TIMELINE.filter((e) => e.isDraft).length);
  });

  it("never skips a heading level", () => {
    const { container } = render(<About />);
    const levels = [...container.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) =>
      Number(h.tagName[1])
    );
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  it("shows where the owner is based beside the globe", () => {
    render(<About />);
    expect(screen.getByTestId("globe")).toBeInTheDocument();
    expect(screen.getByText("India · open to remote")).toBeInTheDocument();
  });
});

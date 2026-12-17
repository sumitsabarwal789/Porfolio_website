import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

vi.mock("next/navigation", () => ({ usePathname: () => "/about" }));

describe("Nav", () => {
  it("is a navigation landmark named Main with links to every section", () => {
    render(<Nav />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const desktop = within(nav).getByTestId("nav-links");
    expect(
      within(desktop)
        .getAllByRole("link")
        .map((a) => a.getAttribute("href"))
    ).toEqual(["/", "/#projects", "/#skills", "/about", "/contact"]);
  });

  it("marks the current page", () => {
    render(<Nav />);
    const desktop = screen.getByTestId("nav-links");
    expect(within(desktop).getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(desktop).getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("says the owner is available for work", () => {
    render(<Nav />);
    expect(screen.getByText("Available for work")).toBeInTheDocument();
  });

  it("opens and closes the menu on small screens", async () => {
    const user = userEvent.setup();
    render(<Nav />);
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("nav-menu")).not.toBeInTheDocument();
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(within(screen.getByTestId("nav-menu")).getAllByRole("link")).toHaveLength(5);
    await user.click(button);
    expect(screen.queryByTestId("nav-menu")).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("shows the current year and the owner's name", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} Sumit Singh`);
  });

  it("links email to a mailto address", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:sumitsabarwal7@gmail.com"
    );
  });

  it("has no link to the joke page or flowbite", () => {
    render(<Footer />);
    for (const a of screen.getAllByRole("link")) {
      const href = a.getAttribute("href") ?? "";
      expect(href).not.toContain("onlyf");
      expect(href).not.toContain("flowbite");
    }
  });

  it("opens external links safely in a new tab", () => {
    render(<Footer />);
    const github = screen.getByRole("link", { name: "GitHub" });
    expect(github).toHaveAttribute("target", "_blank");
    expect(github.getAttribute("rel")).toContain("noopener");
  });
});

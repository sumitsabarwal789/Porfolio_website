import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { COLOR_MODE_KEY, ColorModeProvider } from "@/hooks/useColorMode";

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

  it("switches between dark and light mode and remembers the choice", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    render(
      <ColorModeProvider>{() => <Nav />}</ColorModeProvider>
    );
    await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe("light");
    await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe("dark");
  });

  it("starts in the mode the visitor chose last time", () => {
    localStorage.setItem(COLOR_MODE_KEY, "light");
    render(
      <ColorModeProvider>{() => <Nav />}</ColorModeProvider>
    );
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
    localStorage.clear();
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
      "mailto:sumitsabarwal5@gmail.com"
    );
  });

  it("opens the résumé in a new tab", () => {
    render(<Footer />);
    const resume = screen.getByRole("link", { name: "Résumé" });
    expect(resume).toHaveAttribute("href", "/Sumit-Singh-Resume.pdf");
    expect(resume).toHaveAttribute("target", "_blank");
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

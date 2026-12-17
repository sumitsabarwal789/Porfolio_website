import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const toast = vi.hoisted(() => ({ show: vi.fn() }));
vi.mock("@astryxdesign/core/Toast", () => ({ useToast: () => toast.show }));

import { ContactTerminal } from "@/components/contact/ContactTerminal";

const FALLBACK = "Couldn't send your message. Try again or email me directly.";

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Name/), "Ada");
  await user.type(screen.getByLabelText(/Email/), "ada@example.com");
  await user.type(screen.getByLabelText(/Message/), "Hello there");
}

function submitButton() {
  return screen.getByRole("button", { name: /Send message/ });
}

function isBlocked(button: HTMLElement) {
  return (
    button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true"
  );
}

describe("ContactTerminal", () => {
  beforeEach(() => {
    toast.show.mockReset();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps Send disabled until all three fields are filled", async () => {
    const user = userEvent.setup();
    render(<ContactTerminal />);
    expect(isBlocked(submitButton())).toBe(true);
    await user.type(screen.getByLabelText(/Name/), "Ada");
    await user.type(screen.getByLabelText(/Email/), "ada@example.com");
    expect(isBlocked(submitButton())).toBe(true);
    await user.type(screen.getByLabelText(/Message/), "Hi");
    expect(isBlocked(submitButton())).toBe(false);
  });

  it("posts the message, confirms it, and clears the form", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Email sent successfully" }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactTerminal />);
    await fillForm(user);
    await user.click(submitButton());

    await waitFor(() => expect(toast.show).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contactme");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "Hello there",
    });
    expect(toast.show.mock.calls[0][0]).toMatchObject({
      type: "info",
      body: "Message sent — I'll reply soon.",
    });
    expect(screen.getByLabelText(/Name/)).toHaveValue("");
    expect(screen.getByLabelText(/Message/)).toHaveValue("");
  });

  it("shows the server's error and keeps what was typed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "SMTP down" }), { status: 500 })
      )
    );
    const user = userEvent.setup();
    render(<ContactTerminal />);
    await fillForm(user);
    await user.click(submitButton());

    await waitFor(() => expect(toast.show).toHaveBeenCalledTimes(1));
    expect(toast.show.mock.calls[0][0]).toMatchObject({ type: "error", body: "SMTP down" });
    expect(screen.getByLabelText(/Name/)).toHaveValue("Ada");
    expect(screen.getByLabelText(/Message/)).toHaveValue("Hello there");
  });

  it("falls back to a plain error when the network fails, keeping the input", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const user = userEvent.setup();
    render(<ContactTerminal />);
    await fillForm(user);
    await user.click(submitButton());

    await waitFor(() => expect(toast.show).toHaveBeenCalledTimes(1));
    expect(toast.show.mock.calls[0][0]).toMatchObject({ type: "error", body: FALLBACK });
    expect(screen.getByLabelText(/Email/)).toHaveValue("ada@example.com");
  });

  it("falls back to a plain error when the server sends no error text", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("oops", { status: 502 })));
    const user = userEvent.setup();
    render(<ContactTerminal />);
    await fillForm(user);
    await user.click(submitButton());

    await waitFor(() => expect(toast.show).toHaveBeenCalledTimes(1));
    expect(toast.show.mock.calls[0][0]).toMatchObject({ type: "error", body: FALLBACK });
  });
});

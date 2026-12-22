"use client";

import React, { useState } from "react";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import { PROFILE } from "@/content/site";

const EMPTY = { name: "", email: "", message: "" };
const SENT = "Message sent — I'll reply soon.";
const FALLBACK = "Couldn't send your message. Try again or email me directly.";

/** Read the API's error text if it sent JSON with one; otherwise null. */
async function errorText(response: Response): Promise<string | null> {
  try {
    const data = await response.json();
    return typeof data?.error === "string" && data.error ? data.error : null;
  } catch {
    return null;
  }
}

/**
 * The contact form, in the contact page's minimal style (after the 21st.dev
 * "Neural Access Login"): monospace labels over underline-only fields and a
 * white pill to send, with a status line and the email address beneath.
 * Posts to /api/contactme. The look lives in globals.css under .access-form.
 */
export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [isSending, setIsSending] = useState(false);
  const showToast = useToast();

  const isComplete = Boolean(form.name.trim() && form.email.trim() && form.message.trim());
  const set = (key: keyof typeof EMPTY) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isComplete || isSending) return;
    setIsSending(true);
    try {
      const response = await fetch("/api/contactme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        showToast({ type: "info", body: SENT });
        setForm(EMPTY);
      } else {
        showToast({ type: "error", body: (await errorText(response)) ?? FALLBACK });
      }
    } catch {
      showToast({ type: "error", body: FALLBACK });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="access-form flex w-full flex-col gap-7" noValidate>
      <TextInput
        label="Name"
        value={form.name}
        onChange={set("name")}
        isRequired
        autoComplete="name"
        placeholder="Your name"
        width="100%"
        controlClassName="access-control"
      />
      <TextInput
        type="email"
        label="Email"
        value={form.email}
        onChange={set("email")}
        isRequired
        autoComplete="email"
        inputMode="email"
        placeholder="you@company.com"
        width="100%"
        controlClassName="access-control"
      />
      <TextArea
        label="Message"
        value={form.message}
        onChange={set("message")}
        isRequired
        rows={4}
        placeholder="A role, a project, an idea…"
        width="100%"
        controlClassName="access-control"
      />

      <span className="access-submit block pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          label="Send message"
          isLoading={isSending}
          isDisabled={!isComplete}
          width="100%"
        />
      </span>

      <span className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs uppercase tracking-hud text-ink-muted">
        <span className="flex items-center gap-2" aria-live="polite">
          <span
            className={isSending ? "size-1.5 animate-pulse rounded-full bg-status-ready motion-reduce:animate-none" : "size-1.5 rounded-full bg-status-ready"}
            aria-hidden="true"
          />
          {isSending ? "Transmitting…" : "Ready"}
        </span>
        <a
          href={`mailto:${PROFILE.email}`}
          className="normal-case tracking-normal text-ink-muted transition-colors duration-fast hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
        >
          {PROFILE.email}
        </a>
      </span>
    </form>
  );
}

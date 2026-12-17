"use client";

import React, { useState } from "react";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import { GlassPanel } from "@/components/kit/GlassPanel";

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

/** The contact form as a terminal window. Posts to /api/contactme. */
export function ContactTerminal() {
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
    <GlassPanel className="w-full max-w-xl overflow-hidden shadow-glow">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-pulse opacity-70" />
        <span className="h-3 w-3 rounded-full bg-signal opacity-70" />
        <span className="h-3 w-3 rounded-full bg-ink-muted opacity-40" />
        <span className="ml-3 font-mono text-xs text-ink-muted">~/contact</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6" noValidate>
        <p className="font-mono text-xs text-signal">
          <span aria-hidden="true">$ </span>send --to sumit
        </p>
        <TextInput label="Name" value={form.name} onChange={set("name")} isRequired autoComplete="name" width="100%" />
        <TextInput
          type="email"
          label="Email"
          value={form.email}
          onChange={set("email")}
          isRequired
          autoComplete="email"
          inputMode="email"
          width="100%"
        />
        <TextArea label="Message" value={form.message} onChange={set("message")} isRequired rows={5} width="100%" />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="font-mono text-xs text-ink-muted" aria-live="polite">
            {isSending ? "transmitting…" : "ready"}
          </p>
          <Button
            type="submit"
            variant="primary"
            label="Send message"
            isLoading={isSending}
            isDisabled={!isComplete}
          />
        </div>
      </form>
    </GlassPanel>
  );
}

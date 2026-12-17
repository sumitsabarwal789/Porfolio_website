import type { Metadata } from "next";
import { ContactTerminal } from "@/components/contact/ContactTerminal";

export const metadata: Metadata = {
  title: "Contact — Sumit Singh",
};

export default function Contact() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 hud-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
        aria-hidden="true"
      />
      <div className="section-container relative flex min-h-svh flex-col items-center justify-center gap-8 pt-32 pb-24">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="font-mono text-xs uppercase tracking-hud text-signal">{"// "}Contact</p>
          <h1 className="font-display text-5xl font-semibold tracking-tight text-ink md:text-6xl lg:text-7xl">
            Contact
          </h1>
          <p className="max-w-2xl text-lg text-ink-muted md:text-xl">
            Have a role or a project in mind? Send a message and I&apos;ll get back to you.
          </p>
        </header>
        <ContactTerminal />
      </div>
    </div>
  );
}

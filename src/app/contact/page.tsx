import type { Metadata } from "next";
import { ContactTerminal } from "@/components/contact/ContactTerminal";
import { ContactOrbit } from "@/components/contact/ContactOrbit";
import { PROFILE } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact — Sumit Singh",
};

/** The contact page: the heading, a line and the message form, centred, with small rocks orbiting the form. */
export default function Contact() {
  return (
    <ContactOrbit
      header={
        <header className="flex flex-col items-center gap-4 text-center">
          <p className="font-mono text-xs uppercase tracking-hud text-signal">{"// "}Contact</p>
          <h1 className="font-display text-5xl font-semibold tracking-tight text-ink md:text-6xl">
            Let&apos;s talk{" "}
            <span className="block font-serif font-normal italic text-ink-muted">
              about your next build<span className="text-signal">.</span>
            </span>
          </h1>
          <p className="max-w-lg text-lg text-ink-muted">
            Have a role or a project in mind? Send a message and I&apos;ll get back to you.
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs text-ink-muted">
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-ink underline decoration-line underline-offset-4 transition-colors duration-fast hover:text-signal hover:decoration-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"
            >
              {PROFILE.email}
            </a>
            <span>{PROFILE.location}</span>
          </p>
        </header>
      }
    >
      <ContactTerminal />
    </ContactOrbit>
  );
}

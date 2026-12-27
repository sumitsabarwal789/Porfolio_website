import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactBlobs } from "@/components/contact/ContactBlobs";
import { PROFILE } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact — Sumit Singh",
};

/**
 * The contact page, after the 21st.dev "Neural Access Login": a minimal
 * column on the left (a monospace label, a large bold title, a line and the
 * form) and liquid chrome blobs melting into each other on the right. On narrow
 * screens the blobs sit dimmed behind the top of the page.
 */
export default function Contact() {
  return (
    <div className="relative overflow-hidden">
      <ContactBlobs className="pointer-events-none absolute inset-y-0 right-0 h-full w-full opacity-15 lg:w-1/2 lg:opacity-100" />
      <div className="section-container relative grid min-h-svh items-center pt-32 pb-24 lg:grid-cols-2">
        <div className="flex w-full max-w-md flex-col gap-10">
          <header className="flex flex-col items-start gap-5">
            <p className="font-mono text-xs uppercase tracking-hud text-ink-muted">
              <span className="text-signal">{"// "}Contact</span> · {PROFILE.location}
            </p>
            <h1 className="font-display text-6xl font-bold uppercase leading-none tracking-tight text-ink md:text-7xl">
              <span className="chrome-text">
                Let&apos;s
                <br />
                talk.
              </span>
            </h1>
            <p className="text-lg text-ink-muted">
              About a role, a project or your next build. Send a message and I&apos;ll get back to you.
            </p>
          </header>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

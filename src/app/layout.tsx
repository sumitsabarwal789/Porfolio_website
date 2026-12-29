import type { Metadata } from "next";
import { Sora, JetBrains_Mono } from "next/font/google";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./globals.css";
import { Providers } from "./providers";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { colorModeScript } from "@/hooks/useColorMode";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // makes the link-preview image's address absolute
  metadataBase: new URL("https://my-porfolio-website-lilac-five.vercel.app"),
  title: "Sumit Singh — Software Engineer",
  description: "Full-stack TypeScript developer. See CiteVault, AuditLens, DocBook and PrintMyCase, and how they were built.",
  openGraph: { type: "website", siteName: "Sumit Singh" },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${jetbrainsMono.variable}`}
      data-theme="dark"
      // tells Next.js to drop globals.css's smooth scrolling while it changes route
      data-scroll-behavior="smooth"
      // the head script may switch data-theme to the saved mode before React loads
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorModeScript }} />
      </head>
      <body className="overflow-x-hidden bg-void font-display text-ink antialiased">
        <Providers>
          <Nav />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

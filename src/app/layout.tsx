import type { Metadata } from "next";
import { Sora, JetBrains_Mono, Newsreader } from "next/font/google";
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

// Editorial serif, used in italic for the home headline's second line.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sumit Singh — Software Engineer",
  description: "Sumit Singh — software engineer building full-stack web apps.",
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
      className={`${sora.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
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

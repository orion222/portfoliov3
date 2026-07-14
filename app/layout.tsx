import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/features/shared/chrome/theme-provider";
import { Nav } from "@/features/shared/chrome/Nav";
import { Footer } from "@/features/shared/chrome/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display face for headings (h1s + .prose h1/h2/h3/h4) — a distinct
// grotesk-style face from the body font, self-hosted via next/font so no
// runtime request ever hits fonts.googleapis.com/fonts.gstatic.com. Weight
// omitted: Space Grotesk supports a variable weight axis (300-700), which
// next/font uses by default when no fixed weight is requested.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

// Site name used for the title template/OG defaults below. Edit this (and
// the description) to rebrand — every page inherits it unless it sets its
// own `openGraph.title`/`description`.
const SITE_NAME = "Orion Chen";
const SITE_DESCRIPTION =
  "Portfolio and digital garden of Orion Chen — case studies of shipped projects, alongside notes on the things I am learning.";

export const metadata: Metadata = {
  // Resolves all relative OG/Twitter image URLs (e.g. the notes/projects
  // share images) against the deployed origin — without this, Next falls
  // back to http://localhost:3000, which social scrapers can't fetch. Uses
  // the same env var + placeholder fallback as app/feed.xml/route.ts.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com"),
  title: {
    default: SITE_NAME,
    // Applies to any page/layout that sets a plain string `title`, including
    // `app/(portfolio)/page.tsx` (e.g. "About" -> "About | Orion Chen"). A
    // page whose title text matches `default` must omit `title` entirely (or
    // use `title: { absolute: ... }`) to avoid rendering "Orion Chen | Orion
    // Chen" — see the comment in `app/(portfolio)/page.tsx`.
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Nav />
          <main className="flex flex-1 flex-col">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

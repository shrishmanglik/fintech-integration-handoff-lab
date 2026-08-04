import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fintech Integration Handoff Lab",
  description:
    "A deterministic, synthetic laboratory for source-bound fintech integration acceptance, recovery, and handoff.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body>
        <a
          className="sr-only z-50 rounded bg-cyan-200 p-3 text-slate-950 focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
          href="#main-content"
        >
          Skip to main content
        </a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobAuto | AI Job Scraping & Automation SaaS",
  description: "Automated multi-platform job intelligence, match scoring, and 1-click application tracking across LinkedIn, Indeed, ATS, and Foundit.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased min-h-screen bg-[#07090e]">{children}</body>
    </html>
  );
}

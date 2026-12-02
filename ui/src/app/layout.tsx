import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NextHire | Refresh Your Career",
  description: "NextHire AI Job Scraping & Career Automation. Refresh your job feed and find your perfect match.",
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
        <link 
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="antialiased min-h-screen bg-[#080713] text-white selection:bg-purple-800 selection:text-purple-100">
        {children}
      </body>
    </html>
  );
}

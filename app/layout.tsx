import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: daily CSS English practice`, template: `%s · ${SITE.name}` },
  metadataBase: new URL(SITE.url),
  description: "Free daily CSS exam practice for Pakistan: current affairs from the day's news, factbook points checked instantly, précis practice with marking, and grammar drills. Made for Essay and Précis & Comprehension.",
  keywords: ["CSS", "CSS exam", "FPSC", "CSS preparation", "précis and composition", "CSS essay", "current affairs", "factbook", "Pakistan affairs", "CSS 2027", "CSS 2028"],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name}: free daily CSS English practice`,
    description: "4 news stories for CSS every morning, factbook points checked instantly, précis and grammar practice. Free, on your phone.",
    url: SITE.url,
    locale: "en_PK",
  },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0f5c4a" },
    { media: "(prefers-color-scheme: dark)", color: "#111714" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Source+Sans+3:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400&display=swap"
        />
      </head>
      <body>
        <Nav />
        <main className="wrap">
          {children}
          <footer className="foot">
            {SITE.name} · {SITE.owner}. News summaries and points are written in our own words; read the full stories at the linked newspapers.
          </footer>
        </main>
        <Analytics />
      </body>
    </html>
  );
}

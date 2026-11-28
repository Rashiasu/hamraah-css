import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: daily CSS English practice`, template: `%s · ${SITE.name}` },
  description: "Daily current affairs, factbook challenge, précis and grammar practice for CSS aspirants in Pakistan.",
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
      </body>
    </html>
  );
}

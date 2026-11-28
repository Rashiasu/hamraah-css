import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: daily CSS English practice`, template: `%s · ${SITE.name}` },
  description: "Daily current affairs, factbook challenge, précis and grammar practice for CSS aspirants in Pakistan.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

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
        <nav className="nav" aria-label="Main">
          <div className="nav-in">
            <Link href="/" className="brand">
              {SITE.name.replace("CSS ", "CSS ")}<span>.</span>
            </Link>
            <Link href="/today" className="l">Today</Link>
            <Link href="/precis" className="l">Précis</Link>
            <Link href="/fixit" className="l">Fix-it</Link>
            <Link href="/factbook" className="l">My factbook</Link>
          </div>
        </nav>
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

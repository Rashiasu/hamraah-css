"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  today: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  precis: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  words: <><path d="M4 19V6a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2z" /><path d="M9 9h6M9 13h4" /></>,
  fixit: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  factbook: <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" />,
};

const LINKS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/today", label: "Today", icon: "today" },
  { href: "/words", label: "Words", icon: "words" },
  { href: "/precis", label: "Précis", icon: "precis" },
  { href: "/fixit", label: "Fix-it", icon: "fixit" },
  { href: "/factbook", label: "Factbook", icon: "factbook" },
];

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/today" && path.startsWith("/challenge")));
  return (
    <>
      <header className="nav">
        <div className="nav-in">
          <Link href="/" className="brand">{SITE.name}<span>.</span></Link>
          <nav className="nav-links" aria-label="Main">
            {LINKS.slice(1).map((l) => (
              <Link key={l.href} href={l.href} className={`l${active(l.href) ? " on" : ""}`} aria-current={active(l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav className="tabbar" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={active(l.href) ? "on" : ""} aria-current={active(l.href) ? "page" : undefined}>
            <Icon name={l.icon} />
            <span>{l.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}

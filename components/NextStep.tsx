import Link from "next/link";

const ORDER = [
  { href: "/today", label: "Read today’s brief" },
  { href: "/words", label: "10 words from the news" },
  { href: "/precis", label: "Précis: Word Budget" },
  { href: "/fixit", label: "Daily Fix-it" },
  { href: "/factbook", label: "Review my factbook" },
];

export default function NextStep({ after }: { after: string }) {
  const i = ORDER.findIndex((o) => o.href === after);
  const next = ORDER[i + 1];
  if (!next) return null;
  return (
    <div className="nextstep">
      <span className="muted small">Next step</span>
      <Link className="btn ghost block" href={next.href}>{next.label} ›</Link>
    </div>
  );
}

import Link from "next/link";
export default function NotFound() {
  return (
    <div className="card">
      <h1>Page not found</h1>
      <p className="muted">This page or story is not available. It may be from an older day.</p>
      <Link href="/today">Go to today’s brief</Link>
    </div>
  );
}

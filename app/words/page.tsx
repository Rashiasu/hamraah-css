import Link from "next/link";
import { formatDate, getLatestDay } from "@/lib/content";
import NextStep from "@/components/NextStep";
import Words from "./Words";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "10 words from today’s news",
  description: "10 useful English words from today’s CSS news stories, with simple meanings, Urdu, and exactly where to use them in your essay and answers.",
  alternates: { canonical: "/words" },
};

export default function WordsPage() {
  const day = getLatestDay();
  const vocab = day?.vocab ?? [];
  const headlines = Object.fromEntries((day?.brief ?? []).map((b) => [b.id, b.headline]));
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Words · {day ? formatDate(day.date) : ""}</div>
        <h1>10 words from today’s news</h1>
        <p className="muted">
          Precise words beat fancy ones. Examiners cut marks for showy English, so learn words you can actually use, and where they fit.
          Save the ones you want and they come back for a quick review after 1, 3 and 7 days.
        </p>
      </header>
      {vocab.length === 0 ? (
        <div className="card">
          <p>Today’s words are not ready yet. You can still review your saved words below.</p>
          <Link className="btn ghost block" href="/today">Read today’s brief ›</Link>
        </div>
      ) : null}
      <Words date={day?.date ?? ""} vocab={vocab} headlines={headlines} />
      <NextStep after="/words" />
    </>
  );
}

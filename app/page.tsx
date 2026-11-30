import { formatDate, getLatestDay } from "@/lib/content";
import { SITE } from "@/lib/site";
import TodayPlan from "@/components/TodayPlan";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const day = getLatestDay();
  if (!day) return <p>Today’s practice is not ready yet. Check back after 7 AM.</p>;
  const firstChallenge = day.brief.find((b) => b.modelPoints.length > 0);
  const steps = [
    { key: "brief" as const, href: "/today", title: "Read the brief", detail: `${day.brief.length} CSS stories`, mins: 8 },
    {
      key: "challenge" as const,
      href: firstChallenge ? `/challenge/${firstChallenge.id}?date=${day.date}` : "/today",
      title: "Factbook challenge",
      detail: "Write your points, get them checked",
      mins: 10,
    },
    ...(day.vocab?.length
      ? [{ key: "words" as const, href: "/words", title: "Words from the news", detail: `${day.vocab.length} words to use in essays`, mins: 6 }]
      : []),
    { key: "precis" as const, href: "/precis", title: "Précis: Word Budget", detail: `${day.precis.wordLimit} words or fewer`, mins: 12 },
    { key: "fixit" as const, href: "/fixit", title: "Daily Fix-it", detail: `${day.fixit.length} grammar questions`, mins: 5 },
  ];
  return (
    <>
      <section className="hero">
        <div className="eyebrow">{formatDate(day.date)}</div>
        <h1>{SITE.tagline}</h1>
        <p className="urdu on-ink">{SITE.urduTagline}</p>
        <p>{steps.length === 5 ? "Five" : "Four"} short steps, about {steps.reduce((s, x) => s + x.mins, 0)} minutes. Built for students preparing for English Essay and Précis &amp; Composition.</p>
      </section>
      <TodayPlan date={day.date} steps={steps} />
      <section className="card">
        <h2>How it works</h2>
        <ul className="how">
          <li><b>Read</b> the day’s news, already filtered for CSS.</li>
          <li><b>Write</b> your own points and précis. Writing is what improves your marks.</li>
          <li><b>Get checked</b> with reasons and Urdu hints, then <b>rewrite</b>.</li>
          <li><b>Save</b> the best points to your factbook for essays.</li>
        </ul>
      </section>
    </>
  );
}

import Link from "next/link";
import { formatDate, getLatestDay } from "@/lib/content";
import { SITE } from "@/lib/site";
import Streak from "@/components/Streak";

export const dynamic = "force-dynamic";

export default function Home() {
  const day = getLatestDay();
  const challengeCount = day?.brief.filter((b) => b.modelPoints.length > 0).length ?? 0;
  return (
    <>
      <section className="hero">
        <div className="eyebrow">{day ? formatDate(day.date) : "Coming soon"}</div>
        <h1>{SITE.tagline}</h1>
        <p className="urdu" style={{ color: "inherit", opacity: 0.9 }}>{SITE.urduTagline}</p>
        <p>
          Today’s CSS-relevant news, a factbook challenge, a précis drill and a grammar puzzle. About 40 minutes. Built for
          students who want to pass English Essay and Précis &amp; Composition.
        </p>
        <div className="row">
          <Link className="btn" href="/today">Start today’s practice</Link>
          {day && <Streak today={day.date} />}
        </div>
      </section>

      <section className="stack">
        <div className="eyebrow">Today’s plan</div>
        <div className="grid">
          <Link href="/today" className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="tag">8 min</span>
            <h3>Read the brief</h3>
            <p className="muted small">{day ? `${day.brief.length} stories picked for the CSS syllabus.` : "Stories picked for the CSS syllabus."}</p>
          </Link>
          <Link href="/today" className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="tag">10 min</span>
            <h3>Factbook challenge</h3>
            <p className="muted small">Write your own points from {challengeCount || "today’s"} stories and get them checked.</p>
          </Link>
          <Link href="/precis" className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="tag">12 min</span>
            <h3>Précis: Word Budget</h3>
            <p className="muted small">{day ? `“${day.precis.title}” in ${day.precis.wordLimit} words or fewer.` : "One passage, one word limit."}</p>
          </Link>
          <Link href="/fixit" className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="tag">5 min</span>
            <h3>Daily Fix-it</h3>
            <p className="muted small">{day ? `${day.fixit.length} quick questions` : "Quick questions"} on correction, pairs of words and idioms.</p>
          </Link>
        </div>
      </section>
    </>
  );
}
